import { JavaError } from './errors';
import type { ClassDecl, Expr, FieldDecl, MethodDecl, Param, Program, Stmt, TypeRef } from './ast';
import type { Token } from './tokenizer';

const ASSIGN_OPS = ['=', '+=', '-=', '*=', '/=', '%='];
// Von schwach nach stark bindend (Java-Reihenfolge).
const BINARY_LEVELS: string[][] = [
  ['||'],
  ['&&'],
  ['==', '!='],
  ['<', '>', '<=', '>='],
  ['+', '-'],
  ['*', '/', '%'],
];
const MODIFIERS = ['public', 'private', 'static', 'final'];
const KEYWORDS = [
  'if', 'else', 'while', 'for', 'return', 'new', 'class', 'null', 'true', 'false',
  'this', 'break', 'continue', 'void',
];
// Andere Java-Namen, die im Spiel dieselbe Bedeutung wie unser Typ haben.
const TYPE_ALIASES: Record<string, string> = { Integer: 'int', Double: 'double', Boolean: 'boolean', List: 'ArrayList' };
const canonical = (name: string): string => TYPE_ALIASES[name] ?? name;

export class Parser {
  private pos = 0;
  private readonly tokens: Token[];

  constructor(tokens: Token[]) {
    this.tokens = tokens;
  }

  parseProgram(): Program {
    const prog: Program = { classes: [], methods: [], body: [] };
    while (!this.atEnd()) {
      this.skipModifiers();
      if (this.isIdent('class')) prog.classes.push(this.parseClass());
      else if (this.isMethodStart(0)) prog.methods.push(this.parseMethod());
      else prog.body.push(this.parseStatement());
    }
    return prog;
  }

  // ---------- Hilfsfunktionen ----------

  private peek(offset = 0): Token {
    return this.tokens[Math.min(this.pos + offset, this.tokens.length - 1)];
  }

  private next(): Token {
    const t = this.peek();
    if (t.kind !== 'eof') this.pos++;
    return t;
  }

  private atEnd(): boolean {
    return this.peek().kind === 'eof';
  }

  private isOp(text: string, offset = 0): boolean {
    const t = this.peek(offset);
    return t.kind === 'op' && t.text === text;
  }

  private isIdent(text: string, offset = 0): boolean {
    const t = this.peek(offset);
    return t.kind === 'ident' && t.text === text;
  }

  private expectOp(text: string, message: string): Token {
    if (!this.isOp(text)) {
      const t = this.peek();
      // Fehlt ein Semikolon, meldet Java die Zeile der vorherigen Anweisung.
      const line = text === ';' && this.pos > 0 ? this.tokens[this.pos - 1].line : t.line;
      throw new JavaError(message, line);
    }
    return this.next();
  }

  private expectIdent(message: string): Token {
    const t = this.peek();
    if (t.kind !== 'ident' || KEYWORDS.includes(t.text)) throw new JavaError(message, t.line);
    return this.next();
  }

  private skipModifiers(): void {
    while (this.peek().kind === 'ident' && MODIFIERS.includes(this.peek().text)) this.next();
  }

  /** Anzahl Tokens eines Typs ab Position off (0, wenn dort kein Typ steht). */
  private typeLen(off: number): number {
    const t = this.peek(off);
    if (t.kind !== 'ident' || KEYWORDS.includes(t.text)) return 0;
    if (this.isOp('[', off + 1) && this.isOp(']', off + 2)) return 3;
    if (this.isOp('<', off + 1)) {
      if (this.isOp('>', off + 2)) return 3; // Diamant: ArrayList<>
      if (this.peek(off + 2).kind === 'ident' && this.isOp('>', off + 3)) return 4; // ArrayList<String>
      return 0;
    }
    return 1;
  }

  /** Beginnt ab off eine Variablendeklaration wie `int x = ...;` oder `Hund h;`? */
  private isDeclStart(off: number): boolean {
    const len = this.typeLen(off);
    if (len === 0) return false;
    const name = this.peek(off + len);
    if (name.kind !== 'ident' || KEYWORDS.includes(name.text)) return false;
    return this.isOp('=', off + len + 1) || this.isOp(';', off + len + 1);
  }

  /** Beginnt ab off eine Methode wie `int addiere(` oder `void sag(`? */
  private isMethodStart(off: number): boolean {
    const len = this.isIdent('void', off) ? 1 : this.typeLen(off);
    if (len === 0) return false;
    const name = this.peek(off + len);
    if (name.kind !== 'ident' || KEYWORDS.includes(name.text)) return false;
    return this.isOp('(', off + len + 1);
  }

  private parseType(): TypeRef {
    const t = this.peek();
    if (t.kind !== 'ident' || KEYWORDS.includes(t.text)) {
      throw new JavaError(`Hier wurde ein Typ wie int, String oder ein Klassenname erwartet, gefunden: '${t.text}'.`, t.line);
    }
    this.next();
    const arg = this.parseTypeArg();
    let isArray = false;
    if (this.isOp('[') && this.isOp(']', 1)) {
      this.next();
      this.next();
      isArray = true;
    }
    return { base: canonical(t.text), isArray, arg };
  }

  /** Optionales Typargument in spitzen Klammern: <String>, <Integer> oder den Diamanten <>. */
  private parseTypeArg(): string | undefined {
    if (!this.isOp('<')) return undefined;
    this.next();
    let arg: string | undefined;
    if (!this.isOp('>')) {
      const a = this.expectIdent('In den spitzen Klammern < > fehlt der Typ, z. B. ArrayList<String>.');
      if (['int', 'double', 'boolean'].includes(a.text)) {
        throw new JavaError(`Für Listen schreibt man ${a.text === 'int' ? 'Integer' : a.text === 'double' ? 'Double' : 'Boolean'} statt ${a.text}.`, a.line);
      }
      arg = canonical(a.text);
    }
    this.expectOp('>', "Die spitze Klammer '>' zum Schließen des Typs fehlt.");
    return arg;
  }

  // ---------- Klassen und Methoden ----------

  private parseClass(): ClassDecl {
    const line = this.next().line;
    const name = this.expectIdent("Nach 'class' fehlt der Name der Klasse, z. B. class Hund { ... }.").text;
    this.expectOp('{', `Nach dem Klassennamen ${name} fehlt die öffnende Klammer '{'.`);
    const cls: ClassDecl = { name, fields: [], ctors: [], methods: [], line };
    while (!this.isOp('}')) {
      if (this.atEnd()) throw new JavaError(`Die Klasse ${name} wurde nie mit '}' geschlossen.`, line);
      this.skipModifiers();
      if (this.isIdent(name) && this.isOp('(', 1)) cls.ctors.push(this.parseConstructor(name));
      else if (this.isMethodStart(0)) cls.methods.push(this.parseMethod());
      else cls.fields.push(this.parseField());
    }
    this.next();
    return cls;
  }

  private parseField(): FieldDecl {
    const line = this.peek().line;
    const type = this.parseType();
    const name = this.expectIdent(`Der Eigenschaft nach dem Typ '${type.base}' fehlt ihr Name.`).text;
    let init: Expr | undefined;
    if (this.isOp('=')) {
      this.next();
      init = type.isArray && this.isOp('{') ? this.parseArrayLiteral(type.base) : this.parseExpr();
    }
    this.expectOp(';', "Hier fehlt ein Semikolon ';' am Ende der Eigenschaft.");
    return { type, name, init, line };
  }

  private parseMethod(): MethodDecl {
    const line = this.peek().line;
    let ret: TypeRef | null = null;
    if (this.isIdent('void')) this.next();
    else ret = this.parseType();
    const name = this.expectIdent('Der Methode fehlt ihr Name.').text;
    const params = this.parseParams();
    const body = this.parseBlock();
    return { name, params, ret, body, line };
  }

  private parseConstructor(className: string): MethodDecl {
    const line = this.next().line;
    const params = this.parseParams();
    const body = this.parseBlock();
    return { name: className, params, ret: null, body, line };
  }

  private parseParams(): Param[] {
    this.expectOp('(', "Nach dem Methodennamen fehlt die öffnende Klammer '('.");
    const params: Param[] = [];
    while (!this.isOp(')')) {
      if (this.atEnd()) throw new JavaError("Die Parameterliste wurde nicht mit ')' beendet.", this.peek().line);
      const type = this.parseType();
      const name = this.expectIdent(`Dem Parameter vom Typ '${type.base}' fehlt sein Name.`).text;
      params.push({ type, name });
      if (this.isOp(',')) this.next();
      else if (!this.isOp(')')) throw new JavaError("Zwischen den Parametern fehlt ein Komma ','.", this.peek().line);
    }
    this.next();
    return params;
  }

  // ---------- Anweisungen ----------

  private parseStatement(): Stmt {
    const t = this.peek();
    const line = t.line;

    if (this.isOp('{')) {
      return { k: 'block', body: this.parseBlock(), line };
    }
    if (t.kind === 'ident') {
      switch (t.text) {
        case 'if':
          return this.parseIf();
        case 'while':
          return this.parseWhile();
        case 'for':
          return this.parseFor();
        case 'System':
          return this.parsePrint();
        case 'return': {
          this.next();
          const e = this.isOp(';') ? undefined : this.parseExpr();
          this.expectOp(';', "Hier fehlt ein Semikolon ';' nach return.");
          return { k: 'return', e, line };
        }
        case 'break':
          this.next();
          this.expectOp(';', "Hier fehlt ein Semikolon ';' nach break.");
          return { k: 'break', line };
        case 'continue':
          this.next();
          this.expectOp(';', "Hier fehlt ein Semikolon ';' nach continue.");
          return { k: 'continue', line };
      }
    }
    if (this.isDeclStart(0)) {
      const decl = this.parseDeclaration();
      this.expectOp(';', "Hier fehlt ein Semikolon ';' am Ende der Zeile.");
      return decl;
    }
    const stmt = this.parseSimpleStatement();
    this.expectOp(';', "Hier fehlt ein Semikolon ';' am Ende der Zeile.");
    return stmt;
  }

  /** Deklaration ohne Semikolon, z. B. `int[] zahlen = {1, 2};`. */
  private parseDeclaration(): Stmt {
    const line = this.peek().line;
    const type = this.parseType();
    const nameTok = this.expectIdent(`Nach dem Typ '${type.base}' fehlt der Name der Variable.`);
    let init: Expr | undefined;
    if (this.isOp('=')) {
      this.next();
      init = type.isArray && this.isOp('{') ? this.parseArrayLiteral(type.base) : this.parseExpr();
    }
    return { k: 'decl', type, name: nameTok.text, init, line };
  }

  /** Zuweisung, Erhöhung, Verringerung oder Methodenaufruf ohne Semikolon. */
  private parseSimpleStatement(): Stmt {
    const line = this.peek().line;
    const target = this.parseExpr();
    const notAStatement = 'Diese Zeile ist keine gültige Anweisung. Meintest du eine Zuweisung wie x = 5;?';

    if (target.k === 'call' || target.k === 'mcall') {
      return { k: 'expr', e: target, line };
    }
    if (target.k !== 'var' && target.k !== 'index' && target.k !== 'field') {
      throw new JavaError(notAStatement, line);
    }
    if (this.isOp('++') || this.isOp('--')) {
      const op = this.next().text as '++' | '--';
      return { k: 'incdec', target, op, line };
    }
    const opTok = this.peek();
    if (opTok.kind === 'op' && ASSIGN_OPS.includes(opTok.text)) {
      this.next();
      return { k: 'assign', target, op: opTok.text, e: this.parseExpr(), line };
    }
    throw new JavaError(notAStatement, line);
  }

  private parseBlock(): Stmt[] {
    const open = this.expectOp('{', "Hier wurde ein Block mit '{' erwartet.");
    const body: Stmt[] = [];
    while (!this.isOp('}')) {
      if (this.atEnd()) {
        throw new JavaError("Ein '{' wurde nie mit einer schließenden '}' beendet.", open.line);
      }
      body.push(this.parseStatement());
    }
    this.next();
    return body;
  }

  /** Körper von if/while/for: entweder ein Block oder eine einzelne Anweisung. */
  private parseBody(): Stmt[] {
    if (this.isOp('{')) return this.parseBlock();
    return [this.parseStatement()];
  }

  private parseIf(): Stmt {
    const line = this.next().line;
    const cond = this.parseParenCondition('if');
    const then = this.parseBody();
    let elseBody: Stmt[] | undefined;
    if (this.isIdent('else')) {
      this.next();
      elseBody = this.isIdent('if') ? [this.parseIf()] : this.parseBody();
    }
    return { k: 'if', cond, then, else: elseBody, line };
  }

  private parseWhile(): Stmt {
    const line = this.next().line;
    const cond = this.parseParenCondition('while');
    return { k: 'while', cond, body: this.parseBody(), line };
  }

  private parseFor(): Stmt {
    const line = this.next().line;
    this.expectOp('(', "Nach 'for' fehlt die öffnende Klammer '('.");
    // For-each: for (String name : liste) { ... }
    const len = this.typeLen(0);
    if (len > 0 && this.peek(len).kind === 'ident' && this.isOp(':', len + 1)) {
      const type = this.parseType();
      const name = this.expectIdent(`Nach dem Typ '${type.base}' fehlt der Name der Variable.`).text;
      this.expectOp(':', "In der for-each-Schleife fehlt der Doppelpunkt ':'.");
      const iter = this.parseExpr();
      this.expectOp(')', "Im for-each-Kopf fehlt die schließende Klammer ')'.");
      return { k: 'foreach', type, name, iter, body: this.parseBody(), line };
    }
    let init: Stmt | undefined;
    if (!this.isOp(';')) {
      init = this.isDeclStart(0) ? this.parseDeclaration() : this.parseSimpleStatement();
    }
    this.expectOp(';', "Im for-Kopf fehlt das Semikolon ';' nach dem Startwert.");
    const cond = this.isOp(';') ? undefined : this.parseExpr();
    this.expectOp(';', "Im for-Kopf fehlt das zweite Semikolon ';' vor dem Schritt.");
    const update = this.isOp(')') ? undefined : this.parseSimpleStatement();
    this.expectOp(')', "Im for-Kopf fehlt die schließende Klammer ')'.");
    return { k: 'for', init, cond, update, body: this.parseBody(), line };
  }

  private parseParenCondition(keyword: string): Expr {
    this.expectOp('(', `Nach '${keyword}' fehlt die öffnende Klammer '('.`);
    const cond = this.parseExpr();
    this.expectOp(')', `Die Bedingung nach '${keyword}' braucht eine schließende Klammer ')'.`);
    return cond;
  }

  private parsePrint(): Stmt {
    const line = this.next().line;
    this.expectOp('.', "Nach 'System' muss ein Punkt '.' folgen, z. B. System.out.println(...).");
    if (!this.isIdent('out')) throw new JavaError("Nach 'System.' kommt 'out'.", line);
    this.next();
    this.expectOp('.', "Nach 'System.out' muss ein Punkt '.' folgen.");
    const method = this.expectIdent("Nach 'System.out.' fehlt println oder print.");
    if (method.text !== 'println' && method.text !== 'print') {
      throw new JavaError(`'${method.text}' kenne ich nicht. Verwende System.out.println(...) oder System.out.print(...).`, method.line);
    }
    this.expectOp('(', "Nach println fehlt die öffnende Klammer '('.");
    const e = this.isOp(')') ? undefined : this.parseExpr();
    this.expectOp(')', "Die Klammer ')' zum Schließen von println fehlt.");
    this.expectOp(';', "Hier fehlt ein Semikolon ';' am Ende der Zeile.");
    return { k: 'print', e, newline: method.text === 'println', line };
  }

  // ---------- Ausdrücke ----------

  private parseArrayLiteral(elem?: string): Expr {
    const open = this.expectOp('{', "Hier wurde '{' für ein Array erwartet.");
    const items: Expr[] = [];
    while (!this.isOp('}')) {
      if (this.atEnd()) throw new JavaError("Ein Array-Literal wurde nicht mit '}' beendet.", open.line);
      items.push(this.parseExpr());
      if (this.isOp(',')) {
        this.next();
      } else if (!this.isOp('}')) {
        throw new JavaError("In einem Array-Literal fehlt ein Komma ',' oder die schließende '}'.", this.peek().line);
      }
    }
    this.next();
    return { k: 'arrLit', elem, items, line: open.line };
  }

  private parseArgs(): Expr[] {
    this.expectOp('(', "Nach dem Methodennamen fehlt die öffnende Klammer '('.");
    const args: Expr[] = [];
    while (!this.isOp(')')) {
      if (this.atEnd()) throw new JavaError("Die Werte in der Klammer wurden nicht mit ')' beendet.", this.peek().line);
      args.push(this.parseExpr());
      if (this.isOp(',')) this.next();
      else if (!this.isOp(')')) throw new JavaError("Zwischen den Werten fehlt ein Komma ','.", this.peek().line);
    }
    this.next();
    return args;
  }

  parseExpr(): Expr {
    return this.parseBinary(0);
  }

  private parseBinary(level: number): Expr {
    if (level === BINARY_LEVELS.length) return this.parseUnary();
    let left = this.parseBinary(level + 1);
    while (this.peek().kind === 'op' && BINARY_LEVELS[level].includes(this.peek().text)) {
      const opTok = this.next();
      const right = this.parseBinary(level + 1);
      left = { k: 'bin', op: opTok.text, l: left, r: right, line: opTok.line };
    }
    return left;
  }

  private parseUnary(): Expr {
    if (this.isOp('-') || this.isOp('!')) {
      const opTok = this.next();
      return { k: 'un', op: opTok.text as '-' | '!', e: this.parseUnary(), line: opTok.line };
    }
    return this.parsePostfix();
  }

  private parsePostfix(): Expr {
    let e = this.parsePrimary();
    for (;;) {
      if (this.isOp('[')) {
        const line = this.next().line;
        const idx = this.parseExpr();
        this.expectOp(']', "Bei einem Array-Zugriff fehlt die schließende Klammer ']'.");
        e = { k: 'index', arr: e, idx, line };
      } else if (this.isOp('.')) {
        const line = this.next().line;
        const name = this.expectIdent('Nach dem Punkt "." fehlt der Name einer Eigenschaft oder Methode.').text;
        if (this.isOp('(')) {
          e = { k: 'mcall', obj: e, name, args: this.parseArgs(), line };
        } else {
          e = { k: 'field', obj: e, name, line };
        }
      } else {
        return e;
      }
    }
  }

  private parsePrimary(): Expr {
    const t = this.peek();
    switch (t.kind) {
      case 'int':
        this.next();
        return { k: 'lit', value: { t: 'int', v: Number(t.text) }, line: t.line };
      case 'double':
        this.next();
        return { k: 'lit', value: { t: 'double', v: Number(t.text) }, line: t.line };
      case 'string':
        this.next();
        return { k: 'lit', value: { t: 'String', v: t.text }, line: t.line };
      case 'ident':
        if (t.text === 'true' || t.text === 'false') {
          this.next();
          return { k: 'lit', value: { t: 'boolean', v: t.text === 'true' }, line: t.line };
        }
        if (t.text === 'null') {
          this.next();
          return { k: 'lit', value: { t: 'null' }, line: t.line };
        }
        if (t.text === 'this') {
          this.next();
          return { k: 'this', line: t.line };
        }
        if (t.text === 'new') return this.parseNew();
        if (KEYWORDS.includes(t.text)) {
          throw new JavaError(`'${t.text}' kann an dieser Stelle nicht als Wert stehen.`, t.line);
        }
        this.next();
        if (this.isOp('(')) {
          return { k: 'call', name: t.text, args: this.parseArgs(), line: t.line };
        }
        return { k: 'var', name: t.text, line: t.line };
      case 'op':
        if (t.text === '(') {
          this.next();
          const inner = this.parseExpr();
          this.expectOp(')', "Die Klammer ')' fehlt.");
          return inner;
        }
    }
    if (t.kind === 'eof') {
      throw new JavaError('Hier fehlt ein Wert oder ein Ausdruck, das Programm endet zu früh.', t.line);
    }
    throw new JavaError(`Hier habe ich einen Wert erwartet, gefunden habe ich '${t.text}'.`, t.line);
  }

  private parseNew(): Expr {
    const newTok = this.next();
    const typeTok = this.peek();
    if (typeTok.kind !== 'ident' || KEYWORDS.includes(typeTok.text)) {
      throw new JavaError("Nach 'new' muss ein Typ oder ein Klassenname stehen, z. B. new int[5] oder new Hund().", typeTok.line);
    }
    this.next();
    const name = canonical(typeTok.text);
    const elem = this.parseTypeArg();
    if (this.isOp('[')) {
      this.next();
      if (this.isOp(']')) {
        this.next();
        return this.parseArrayLiteral(name);
      }
      const size = this.parseExpr();
      this.expectOp(']', "Bei new int[...] fehlt die schließende Klammer ']'.");
      return { k: 'newArr', elem: name, size, line: newTok.line };
    }
    return { k: 'new', cls: name, elem, args: this.parseArgs(), line: newTok.line };
  }
}
