import { JavaError } from './errors';
import { Parser } from './parser';
import { tokenize } from './tokenizer';
import {
  isPrimitive,
  type ClassDecl,
  type Expr,
  type Field,
  type MethodDecl,
  type Program,
  type Stmt,
  type TypeRef,
  type Value,
} from './ast';

/** Obergrenze für ausgeführte Schritte, damit Endlosschleifen den Browser nicht einfrieren. */
const MAX_STEPS = 200_000;
/** Obergrenze für verschachtelte Methodenaufrufe (z. B. zu tiefe Rekursion). */
const MAX_DEPTH = 200;

class BreakSignal {}
class ContinueSignal {}
class ReturnSignal {
  value: Value | undefined;
  constructor(value: Value | undefined) {
    this.value = value;
  }
}

type Obj = Extract<Value, { t: 'obj' }>;

interface Frame {
  /** Lokale Bereiche; im Hauptprogramm der globale Bereich, in Methoden nur deren Parameter. */
  scopes: Map<string, Field>[];
  /** Das Objekt, auf das `this` zeigt (null außerhalb von Objekt-Methoden). */
  self: Obj | null;
  /** true innerhalb einer Methode oder eines Konstruktors. */
  method: boolean;
  /** Rückgabetyp der aktuellen Methode; null bedeutet void. */
  ret: TypeRef | null;
  name: string;
}

export interface RunResult {
  output: string;
  error?: { message: string; line: number };
}

/** Führt Java-Quelltext aus und liefert die Konsolenausgabe oder einen verständlichen Fehler. */
export function runJava(source: string): RunResult {
  const interp = new Interpreter();
  try {
    const program = new Parser(tokenize(source)).parseProgram();
    interp.load(program);
    interp.execStatements(program.body, false);
    return { output: interp.output };
  } catch (e) {
    if (e instanceof JavaError) {
      return { output: interp.output, error: { message: e.message, line: e.line } };
    }
    return {
      output: interp.output,
      error: { message: 'Hier ist etwas Unerwartetes passiert. Prüfe deinen Code noch einmal.', line: 0 },
    };
  }
}

export class Interpreter {
  output = '';
  private steps = 0;
  private depth = 0;
  private classes = new Map<string, ClassDecl>();
  private methods = new Map<string, MethodDecl>();
  private frame: Frame = { scopes: [new Map()], self: null, method: false, ret: null, name: '' };

  private get scopes(): Map<string, Field>[] {
    return this.frame.scopes;
  }

  /** Registriert Klassen und Methoden, damit sie unabhängig von ihrer Reihenfolge verwendet werden können. */
  load(prog: Program): void {
    for (const c of prog.classes) {
      if (this.classes.has(c.name)) throw new JavaError(`Die Klasse '${c.name}' gibt es schon.`, c.line);
      this.classes.set(c.name, c);
    }
    for (const m of prog.methods) {
      if (this.methods.has(m.name)) {
        throw new JavaError(`Die Methode '${m.name}' gibt es schon. Gleichnamige Methoden sind hier nicht erlaubt.`, m.line);
      }
      this.methods.set(m.name, m);
    }
  }

  // ---------- Anweisungen ----------

  execStatements(stmts: Stmt[], newScope: boolean): void {
    if (newScope) this.scopes.push(new Map());
    try {
      for (const s of stmts) this.exec(s);
    } finally {
      if (newScope) this.scopes.pop();
    }
  }

  /** Zählt jeden Schritt; auch leere Schleifenkörper müssen zählen. */
  private tick(line: number): void {
    this.steps++;
    if (this.steps > MAX_STEPS) {
      throw new JavaError(
        'Dein Programm läuft ungewöhnlich lange. Vermutlich hat eine Schleife keine Abbruchbedingung.',
        line,
      );
    }
  }

  private exec(s: Stmt): void {
    this.tick(s.line);
    switch (s.k) {
      case 'decl': {
        const scope = this.scopes[this.scopes.length - 1];
        if (scope.has(s.name)) {
          throw new JavaError(`Die Variable '${s.name}' gibt es in diesem Bereich schon.`, s.line);
        }
        let value: Value | undefined;
        if (s.init) {
          value = s.type.isArray && s.init.k === 'arrLit'
            ? this.evalArrayInit(s.init, s.type.base, s.line)
            : this.coerce(s.type, this.eval(s.init), s.line);
        }
        scope.set(s.name, { type: s.type, value });
        return;
      }
      case 'assign': {
        if (s.target.k === 'index') {
          const { items, elem, pos } = this.indexTarget(s.target);
          const elemType: TypeRef = { base: elem, isArray: false };
          const rhs = this.eval(s.e);
          items[pos] = s.op === '='
            ? this.coerce(elemType, rhs, s.line)
            : this.compound(elemType, s.op, items[pos], rhs, s.line);
          return;
        }
        const field = this.slotTarget(s.target, s.line);
        const rhs = this.eval(s.e);
        field.value = s.op === '='
          ? this.coerce(field.type, rhs, s.line)
          : this.compound(field.type, s.op, this.readField(field, this.targetName(s.target), s.line), rhs, s.line);
        return;
      }
      case 'incdec': {
        const one: Expr = { k: 'lit', value: { t: 'int', v: 1 }, line: s.line };
        this.exec({ k: 'assign', target: s.target, op: s.op === '++' ? '+=' : '-=', e: one, line: s.line });
        return;
      }
      case 'expr':
        this.invoke(s.e);
        return;
      case 'return': {
        if (!this.frame.method) {
          throw new JavaError("'return' steht außerhalb einer Methode.", s.line);
        }
        const ret = this.frame.ret;
        if (ret === null) {
          if (s.e) {
            throw new JavaError(`Die void-Methode '${this.frame.name}' gibt keinen Wert zurück. Entferne den Wert hinter return.`, s.line);
          }
          throw new ReturnSignal(undefined);
        }
        if (!s.e) {
          throw new JavaError(`Die Methode '${this.frame.name}' muss mit return einen Wert vom Typ ${ret.base} zurückgeben.`, s.line);
        }
        throw new ReturnSignal(this.coerce(ret, this.eval(s.e), s.line));
      }
      case 'if': {
        const cond = this.evalBoolean(s.cond, 'if');
        if (cond) this.execStatements(s.then, true);
        else if (s.else) this.execStatements(s.else, true);
        return;
      }
      case 'while': {
        while (this.evalBoolean(s.cond, 'while')) {
          this.tick(s.line);
          if (this.runLoopBody(s.body)) break;
        }
        return;
      }
      case 'for': {
        this.scopes.push(new Map());
        try {
          if (s.init) this.exec(s.init);
          while (!s.cond || this.evalBoolean(s.cond, 'for')) {
            this.tick(s.line);
            if (this.runLoopBody(s.body)) break;
            if (s.update) this.exec(s.update);
          }
        } finally {
          this.scopes.pop();
        }
        return;
      }
      case 'foreach': {
        const source = this.eval(s.iter);
        if (source.t !== 'array' && source.t !== 'list') {
          throw new JavaError('In einer for-each-Schleife mit : kann man nur über Arrays und Listen laufen.', s.line);
        }
        // Kopie, damit Änderungen an der Liste während der Schleife nicht stören.
        for (const item of [...source.items]) {
          this.tick(s.line);
          const loopScope = new Map<string, Field>();
          loopScope.set(s.name, { type: s.type, value: this.coerce(s.type, item, s.line) });
          this.scopes.push(loopScope);
          try {
            if (this.runLoopBody(s.body)) break;
          } finally {
            this.scopes.pop();
          }
        }
        return;
      }
      case 'block':
        this.execStatements(s.body, true);
        return;
      case 'print': {
        if (s.e) {
          this.output += this.stringify(this.eval(s.e), s.line);
        }
        if (s.newline) this.output += '\n';
        return;
      }
      case 'break':
        throw new BreakSignal();
      case 'continue':
        throw new ContinueSignal();
    }
  }

  /** Führt den Schleifenkörper aus. Gibt true zurück, wenn die Schleife per break verlassen wird. */
  private runLoopBody(body: Stmt[]): boolean {
    try {
      this.execStatements(body, true);
    } catch (e) {
      if (e instanceof BreakSignal) return true;
      if (e instanceof ContinueSignal) return false;
      throw e;
    }
    return false;
  }

  // ---------- Ausdrücke ----------

  private eval(e: Expr): Value {
    switch (e.k) {
      case 'lit':
        return e.value;
      case 'var': {
        const slot = this.lookup(e.name, e.line);
        return this.readField(slot, e.name, e.line);
      }
      case 'this': {
        if (!this.frame.self) throw new JavaError("'this' gibt es nur innerhalb einer Methode einer Klasse.", e.line);
        return this.frame.self;
      }
      case 'un': {
        const v = this.eval(e.e);
        if (e.op === '!') {
          if (v.t !== 'boolean') throw new JavaError("Der Operator '!' braucht einen boolean-Wert (true oder false).", e.line);
          return { t: 'boolean', v: !v.v };
        }
        if (v.t === 'int') return { t: 'int', v: (-v.v) | 0 };
        if (v.t === 'double') return { t: 'double', v: -v.v };
        throw new JavaError("Der Operator '-' funktioniert nur mit Zahlen.", e.line);
      }
      case 'bin':
        return this.binary(e.op, this.eval(e.l), this.eval(e.r), e.line);
      case 'index': {
        const { items, pos } = this.indexTarget(e);
        return items[pos];
      }
      case 'field': {
        const obj = this.eval(e.obj);
        if (obj.t === 'array') {
          if (e.name === 'length') return { t: 'int', v: obj.items.length };
          throw new JavaError("Arrays haben nur die Eigenschaft 'length', z. B. zahlen.length.", e.line);
        }
        if (obj.t === 'obj') {
          const f = obj.fields.get(e.name);
          if (!f) throw new JavaError(`Die Klasse ${obj.cls} hat keine Eigenschaft '${e.name}'.`, e.line);
          return this.readField(f, e.name, e.line);
        }
        if (obj.t === 'null') throw this.nullError(e.name, e.line);
        if (obj.t === 'list' && e.name === 'length') {
          throw new JavaError("Listen haben kein length, sondern die Methode size(), z. B. liste.size().", e.line);
        }
        throw new JavaError(`'${e.name}' gibt es bei diesem Wert nicht.`, e.line);
      }
      case 'call':
      case 'mcall': {
        const v = this.invoke(e);
        if (v === undefined) {
          throw new JavaError(
            `Die Methode '${e.name}' liefert keinen Wert (void). Ein void-Ergebnis kann man nicht weiterverwenden.`,
            e.line,
          );
        }
        return v;
      }
      case 'new': {
        if (e.cls === 'ArrayList') {
          if (e.args.length > 0) {
            throw new JavaError('Eine Liste mit Startwerten gibt es hier nicht. Lege sie leer an und füge die Werte mit add(...) hinzu.', e.line);
          }
          return { t: 'list', elem: e.elem, items: [] };
        }
        return this.instantiate(e.cls, e.args.map((a) => this.eval(a)), e.line);
      }
      case 'newArr': {
        const size = this.eval(e.size);
        if (size.t !== 'int') throw new JavaError('Die Größe eines Arrays muss eine ganze Zahl (int) sein.', e.line);
        if (size.v < 0) throw new JavaError(`Die Größe eines Arrays darf nicht negativ sein (du hast ${size.v}).`, e.line);
        const fill = defaultValue({ base: e.elem, isArray: false });
        return { t: 'array', elem: e.elem, items: Array.from({ length: size.v }, () => fill) };
      }
      case 'arrLit':
        return this.evalArrayInit(e, e.elem ?? 'int', e.line);
    }
  }

  /** Führt einen Methodenaufruf aus. Gibt undefined zurück, wenn die Methode void ist. */
  private invoke(e: Expr): Value | undefined {
    if (e.k === 'call') {
      const args = e.args.map((a) => this.eval(a));
      const self = this.frame.self;
      if (self) {
        const m = this.findMethod(self.cls, e.name, args.length, e.line);
        if (m) return this.call(m, args, self, e.line);
      }
      const global = this.methods.get(e.name);
      if (global) {
        if (global.params.length !== args.length) {
          throw new JavaError(`Die Methode '${e.name}' erwartet ${global.params.length} Werte, du hast ${args.length} übergeben.`, e.line);
        }
        return this.call(global, args, null, e.line);
      }
      throw new JavaError(`Die Methode '${e.name}' gibt es nicht. Hast du dich vertippt?`, e.line);
    }
    if (e.k === 'mcall') {
      const obj = this.eval(e.obj);
      const args = e.args.map((a) => this.eval(a));
      if (obj.t === 'obj') {
        const m = this.findMethod(obj.cls, e.name, args.length, e.line);
        if (m) return this.call(m, args, obj, e.line);
      }
      if (obj.t === 'list') return this.listCall(obj, e.name, args, e.line);
      if (obj.t === 'String') {
        if (e.name === 'length' && args.length === 0) return { t: 'int', v: obj.v.length };
        if (e.name === 'toUpperCase' && args.length === 0) return { t: 'String', v: obj.v.toUpperCase() };
        if (e.name === 'toLowerCase' && args.length === 0) return { t: 'String', v: obj.v.toLowerCase() };
        throw new JavaError(`Text kennt die Methode '${e.name}' hier nicht. Bekannt sind length(), toUpperCase() und toLowerCase().`, e.line);
      }
      if (obj.t === 'null') throw this.nullError(e.name, e.line);
      throw new JavaError(`'${e.name}()' gibt es bei diesem Wert nicht.`, e.line);
    }
    throw new JavaError('Hier wurde ein Methodenaufruf erwartet.', e.line);
  }

  private findMethod(clsName: string, name: string, argc: number, line: number): MethodDecl | undefined {
    const candidates = this.classes.get(clsName)?.methods.filter((m) => m.name === name) ?? [];
    if (candidates.length === 0) return undefined;
    const m = candidates.find((c) => c.params.length === argc);
    if (!m) {
      throw new JavaError(`Die Methode '${name}' erwartet ${candidates[0].params.length} Werte, du hast ${argc} übergeben.`, line);
    }
    return m;
  }

  private call(m: MethodDecl, args: Value[], self: Obj | null, line: number): Value | undefined {
    if (args.length !== m.params.length) {
      throw new JavaError(`Die Methode '${m.name}' erwartet ${m.params.length} Werte, du hast ${args.length} übergeben.`, line);
    }
    if (this.depth >= MAX_DEPTH) {
      throw new JavaError('Zu viele verschachtelte Methodenaufrufe. Vermutlich fehlt bei einer rekursiven Methode der Abbruch.', line);
    }
    const params = new Map<string, Field>();
    m.params.forEach((p, i) => params.set(p.name, { type: p.type, value: this.coerce(p.type, args[i], line) }));

    const saved = this.frame;
    this.frame = { scopes: [params], self, method: true, ret: m.ret, name: m.name };
    this.depth++;
    try {
      this.execStatements(m.body, false);
    } catch (e) {
      if (e instanceof ReturnSignal) return e.value;
      throw e;
    } finally {
      this.frame = saved;
      this.depth--;
    }
    if (m.ret !== null) {
      throw new JavaError(`Die Methode '${m.name}' muss mit return einen Wert vom Typ ${m.ret.base} zurückgeben.`, m.line);
    }
    return undefined;
  }

  private instantiate(clsName: string, args: Value[], line: number): Value {
    const cls = this.classes.get(clsName);
    if (!cls) throw new JavaError(`Die Klasse '${clsName}' gibt es nicht. Hast du sie oben definiert?`, line);

    const obj: Obj = { t: 'obj', cls: clsName, fields: new Map() };
    for (const f of cls.fields) {
      obj.fields.set(f.name, { type: f.type, value: defaultValue(f.type) });
    }
    for (const f of cls.fields) {
      if (!f.init) continue;
      const init = f.init;
      const value = this.withSelf(obj, () => (
        f.type.isArray && init.k === 'arrLit'
          ? this.evalArrayInit(init, f.type.base, f.line)
          : this.coerce(f.type, this.eval(init), f.line)
      ));
      obj.fields.get(f.name)!.value = value;
    }

    if (cls.ctors.length === 0) {
      if (args.length > 0) {
        throw new JavaError(`Die Klasse ${clsName} hat keinen Konstruktor, der ${args.length} Werte annimmt.`, line);
      }
      return obj;
    }
    const ctor = cls.ctors.find((c) => c.params.length === args.length);
    if (!ctor) {
      throw new JavaError(`Kein Konstruktor von ${clsName} passt zu ${args.length} Werten.`, line);
    }
    this.call(ctor, args, obj, line);
    return obj;
  }

  /** Führt fn in einem Rahmen aus, in dem `this` auf self zeigt (für Feld-Initialisierung). */
  private withSelf<T>(self: Obj, fn: () => T): T {
    const saved = this.frame;
    this.frame = { scopes: [new Map()], self, method: false, ret: null, name: '' };
    try {
      return fn();
    } finally {
      this.frame = saved;
    }
  }

  private evalBoolean(e: Expr, keyword: string): boolean {
    const v = this.eval(e);
    if (v.t !== 'boolean') {
      throw new JavaError(
        `Die Bedingung in '${keyword}' muss true oder false ergeben, hier kommt ${typeName(v)} heraus.`,
        e.line,
      );
    }
    return v.v;
  }

  /** Array-Literal mit Elementtyp; einzelne Werte werden passend umgewandelt. */
  private evalArrayInit(e: Expr, elem: string, line: number): Value {
    if (e.k !== 'arrLit') {
      throw new JavaError('Ein Array braucht Werte in geschweiften Klammern, z. B. {1, 2, 3}.', line);
    }
    const elemType: TypeRef = { base: elem, isArray: false };
    const items = e.items.map((item) => this.coerce(elemType, this.eval(item), line));
    return { t: 'array', elem, items };
  }

  private indexTarget(e: { arr: Expr; idx: Expr; line: number }): { items: Value[]; elem: string; pos: number } {
    const arr = this.eval(e.arr);
    if (arr.t !== 'array') throw new JavaError('Mit [ ] kann man nur auf Arrays zugreifen.', e.line);
    const idx = this.eval(e.idx);
    if (idx.t !== 'int') throw new JavaError('Der Index in [ ] muss eine ganze Zahl (int) sein.', e.line);
    if (idx.v < 0 || idx.v >= arr.items.length) {
      throw new JavaError(
        `Der Index ${idx.v} liegt außerhalb des Arrays. Gültig sind 0 bis ${arr.items.length - 1}.`,
        e.line,
      );
    }
    return { items: arr.items, elem: arr.elem, pos: idx.v };
  }

  /** Ermittelt die Variable oder Eigenschaft links neben einem = (ohne Array-Zugriff). */
  private slotTarget(target: Expr, line: number): Field {
    if (target.k === 'var') return this.lookup(target.name, target.line);
    if (target.k === 'field') {
      const obj = this.eval(target.obj);
      if (obj.t === 'obj') {
        const f = obj.fields.get(target.name);
        if (!f) throw new JavaError(`Die Klasse ${obj.cls} hat keine Eigenschaft '${target.name}'.`, target.line);
        return f;
      }
      if (obj.t === 'null') throw this.nullError(target.name, target.line);
      throw new JavaError(`Die Eigenschaft '${target.name}' kann man hier nicht setzen.`, target.line);
    }
    throw new JavaError('Hier kann man keinen Wert speichern.', line);
  }

  private targetName(target: Expr): string {
    return target.k === 'var' || target.k === 'field' ? target.name : '';
  }

  private binary(op: string, a: Value, b: Value, line: number): Value {
    if (op === '+' && (a.t === 'String' || b.t === 'String')) {
      return { t: 'String', v: this.plainText(a, line) + this.plainText(b, line) };
    }
    if (op === '&&' || op === '||') {
      if (a.t !== 'boolean' || b.t !== 'boolean') {
        throw new JavaError(`Der Operator '${op}' braucht auf beiden Seiten true oder false.`, line);
      }
      return { t: 'boolean', v: op === '&&' ? a.v && b.v : a.v || b.v };
    }
    if (op === '==' || op === '!=') {
      const equal = this.equals(a, b, op, line);
      return { t: 'boolean', v: op === '==' ? equal : !equal };
    }
    if (!isNumeric(a) || !isNumeric(b)) {
      throw new JavaError(`Der Operator '${op}' funktioniert nur mit Zahlen, hier hast du ${typeName(a)} und ${typeName(b)}.`, line);
    }
    const bothInt = a.t === 'int' && b.t === 'int';
    const x = a.v;
    const y = b.v;
    switch (op) {
      case '<': return { t: 'boolean', v: x < y };
      case '>': return { t: 'boolean', v: x > y };
      case '<=': return { t: 'boolean', v: x <= y };
      case '>=': return { t: 'boolean', v: x >= y };
      case '+': return bothInt ? { t: 'int', v: (x + y) | 0 } : { t: 'double', v: x + y };
      case '-': return bothInt ? { t: 'int', v: (x - y) | 0 } : { t: 'double', v: x - y };
      case '*': return bothInt ? { t: 'int', v: Math.imul(x, y) } : { t: 'double', v: x * y };
      case '/':
      case '%': {
        if (bothInt && y === 0) throw new JavaError('Division durch 0 ist nicht erlaubt.', line);
        if (bothInt) {
          const q = op === '/' ? Math.trunc(x / y) : x % y;
          return { t: 'int', v: q | 0 };
        }
        return { t: 'double', v: op === '/' ? x / y : x % y };
      }
    }
    throw new JavaError(`Den Operator '${op}' kenne ich nicht.`, line);
  }

  private equals(a: Value, b: Value, op: string, line: number): boolean {
    if (isNumeric(a) && isNumeric(b)) return a.v === b.v;
    if (a.t === 'null' || b.t === 'null') return a.t === b.t;
    if (a.t === 'obj' && b.t === 'obj') return a === b;
    if (a.t === 'array' && b.t === 'array') return a === b;
    if (a.t === 'list' && b.t === 'list') return a === b;
    if (a.t === 'boolean' && b.t === 'boolean') return a.v === b.v;
    if (a.t === 'String' && b.t === 'String') return a.v === b.v;
    throw new JavaError(`Diese beiden Werte kann man nicht mit '${op}' vergleichen (${typeName(a)} und ${typeName(b)}).`, line);
  }

  // ---------- Typen und Variablen ----------

  private lookup(name: string, line: number): Field {
    for (let i = this.scopes.length - 1; i >= 0; i--) {
      const slot = this.scopes[i].get(name);
      if (slot) return slot;
    }
    const own = this.frame.self?.fields.get(name);
    if (own) return own;
    throw new JavaError(`Die Variable '${name}' wurde nicht deklariert. Hast du den Typ davor vergessen, z. B. int ${name} = 0;?`, line);
  }

  private readField(f: Field, name: string, line: number): Value {
    if (f.value === undefined) {
      throw new JavaError(`Der Variablen '${name}' wurde noch kein Wert zugewiesen.`, line);
    }
    return f.value;
  }

  private nullError(name: string, line: number): JavaError {
    return new JavaError(
      `Du greifst auf '${name}' zu, aber der Wert ist null. Hast du das Objekt mit new erzeugt?`,
      line,
    );
  }

  /** Prüft, ob ein Wert in eine Variable vom Typ `type` passt, und wandelt int nach double um. */
  private coerce(type: TypeRef, v: Value, line: number): Value {
    const want = type.isArray ? `${type.base}[]` : type.base;
    const mismatch = new JavaError(`Inkompatible Typen: ${typeName(v)} kann nicht in ${want} gespeichert werden.`, line);
    if (v.t === 'null') {
      if (type.isArray || !isPrimitive(type.base)) return v;
      throw mismatch;
    }
    if (type.isArray) {
      if (v.t === 'array' && v.elem === type.base) return v;
      throw mismatch;
    }
    if (type.base === 'ArrayList') {
      if (v.t !== 'list') throw mismatch;
      if (type.arg && v.elem === undefined) v.elem = type.arg; // new ArrayList<>() übernimmt den Typ der Variable
      if (type.arg && v.elem !== type.arg) throw mismatch;
      return v;
    }
    if (!isPrimitive(type.base)) {
      if (v.t === 'obj' && v.cls === type.base) return v;
      throw mismatch;
    }
    switch (type.base) {
      case 'int':
        if (v.t === 'int') return v;
        if (v.t === 'double') {
          throw new JavaError('Möglicher Verlust von Genauigkeit: ein double passt nicht in einen int. Nutze double oder rechne mit int weiter.', line);
        }
        break;
      case 'double':
        if (v.t === 'double') return v;
        if (v.t === 'int') return { t: 'double', v: v.v };
        break;
      case 'boolean':
        if (v.t === 'boolean') return v;
        break;
      case 'String':
        if (v.t === 'String') return v;
        break;
    }
    throw mismatch;
  }

  /** Zusammengesetzte Zuweisung wie `x += 2`; Java schneidet dabei auf den Variablentyp ab. */
  private compound(type: TypeRef, op: string, current: Value, rhs: Value, line: number): Value {
    const result = this.binary(op.slice(0, -1), current, rhs, line);
    if (type.base === 'int' && result.t === 'double') return { t: 'int', v: Math.trunc(result.v) | 0 };
    return this.coerce(type, result, line);
  }

  /** Methoden einer Liste: add, get, set, remove, size, isEmpty, contains, clear. */
  private listCall(list: Extract<Value, { t: 'list' }>, name: string, args: Value[], line: number): Value | undefined {
    const expectArgs = (n: number) => {
      if (args.length !== n) {
        throw new JavaError(`${name}() braucht ${n} Werte, du hast ${args.length} übergeben.`, line);
      }
    };
    const indexOf = (v: Value): number => {
      if (v.t !== 'int') throw new JavaError('Der Index einer Liste muss eine ganze Zahl (int) sein.', line);
      if (v.v < 0 || v.v >= list.items.length) {
        throw new JavaError(
          `Der Index ${v.v} liegt außerhalb der Liste. Die Liste hat ${list.items.length} Einträge, gültig sind 0 bis ${list.items.length - 1}.`,
          line,
        );
      }
      return v.v;
    };
    const elemOf = (v: Value): Value => (list.elem ? this.coerce({ base: list.elem, isArray: false }, v, line) : v);

    switch (name) {
      case 'add':
        expectArgs(1);
        list.items.push(elemOf(args[0]));
        return undefined;
      case 'get':
        expectArgs(1);
        return list.items[indexOf(args[0])];
      case 'set':
        expectArgs(2);
        list.items[indexOf(args[0])] = elemOf(args[1]);
        return undefined;
      case 'remove':
        expectArgs(1);
        list.items.splice(indexOf(args[0]), 1);
        return undefined;
      case 'size':
        expectArgs(0);
        return { t: 'int', v: list.items.length };
      case 'isEmpty':
        expectArgs(0);
        return { t: 'boolean', v: list.items.length === 0 };
      case 'contains':
        expectArgs(1);
        return { t: 'boolean', v: list.items.some((item) => sameValue(item, args[0])) };
      case 'clear':
        expectArgs(0);
        list.items.length = 0;
        return undefined;
    }
    throw new JavaError(
      `Eine Liste kennt die Methode '${name}' nicht. Bekannt sind add, get, set, remove, size, isEmpty, contains und clear.`,
      line,
    );
  }

  private stringify(v: Value, line: number): string {
    if (v.t === 'array') {
      throw new JavaError('Ein ganzes Array lässt sich so nicht ausgeben. Gib einzelne Werte mit arr[0] aus oder nutze eine Schleife.', line);
    }
    if (v.t === 'obj') {
      throw new JavaError(`Ein Objekt der Klasse ${v.cls} lässt sich nicht direkt ausgeben. Gib eine Eigenschaft aus, z. B. objekt.name.`, line);
    }
    return this.plainText(v, line);
  }

  private plainText(v: Value, line: number): string {
    switch (v.t) {
      case 'int': return String(v.v);
      case 'double': return Number.isInteger(v.v) ? v.v.toFixed(1) : String(v.v);
      case 'boolean': return v.v ? 'true' : 'false';
      case 'String': return v.v;
      case 'null': return 'null';
      case 'list':
        return '[' + v.items.map((item) => this.plainText(item, line)).join(', ') + ']';
      case 'array':
      case 'obj':
        throw new JavaError('Dieser Wert kann nicht als Text verwendet werden.', line);
    }
  }
}

function isNumeric(v: Value): v is { t: 'int' | 'double'; v: number } {
  return v.t === 'int' || v.t === 'double';
}

/** Gleichheit für contains(): Zahlen und Texte nach Inhalt, Objekte nach Identität. */
function sameValue(a: Value, b: Value): boolean {
  if (isNumeric(a) && isNumeric(b)) return a.v === b.v;
  if (a.t === 'null' || b.t === 'null') return a.t === b.t;
  if (a.t === 'boolean' && b.t === 'boolean') return a.v === b.v;
  if (a.t === 'String' && b.t === 'String') return a.v === b.v;
  return a === b;
}

/** Startwert für Felder und neue Array-Elemente: 0, false, "" oder null für Objekte und Arrays. */
function defaultValue(type: TypeRef): Value {
  if (type.isArray || !isPrimitive(type.base)) return { t: 'null' };
  switch (type.base) {
    case 'int': return { t: 'int', v: 0 };
    case 'double': return { t: 'double', v: 0 };
    case 'boolean': return { t: 'boolean', v: false };
    default: return { t: 'String', v: '' };
  }
}

function typeName(v: Value): string {
  switch (v.t) {
    case 'array': return `${v.elem}[]`;
    case 'obj': return v.cls;
    case 'list': return v.elem ? `ArrayList<${v.elem}>` : 'ArrayList';
    case 'null': return 'null';
    default: return v.t;
  }
}
