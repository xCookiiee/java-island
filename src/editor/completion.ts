// Vorschläge für den Editor. Die Analyse arbeitet mit Mustern im Text und nicht mit dem Parser,
// damit auch halb geschriebener Code Vorschläge bekommt.

export type SuggestionKind = 'variable' | 'function' | 'method' | 'property' | 'class' | 'keyword' | 'snippet';

export interface Suggestion {
  label: string;
  kind: SuggestionKind;
  detail?: string;
  /** Text, der beim Übernehmen eingefügt wird (Standard: label). */
  apply?: string;
}

export interface SuggestionResult {
  from: number;
  to: number;
  options: Suggestion[];
}

interface JavaInfo {
  vars: Map<string, string>;
  methods: Set<string>;
  classes: Set<string>;
}

// Typ, optional mit [] und Typargument. Gruppe 1: Basistyp, Gruppe 2: Array-Klammern.
const TYPE_PATTERN =
  String.raw`((?:(?:ArrayList|List)\s*<\s*\w+\s*>)|(?:int|double|boolean|String|[A-Z]\w*))(\s*\[\s*\])?`;
// Deklaration wie `int x =`, `Hund h;`, Parameter `int a,` oder for-each `String g :`.
// Gruppe 3: Name der Variable.
const VAR_RE = String.raw`(?<![\w.])${TYPE_PATTERN}\s+([a-z_]\w*)\s*(?=[=;,):])`;
// Methode wie `int addiere(` oder `void gruss(`. Gruppe 1: Name.
const METHOD_RE = String.raw`(?<![\w.])(?:void|int|double|boolean|String|[A-Z]\w*)(?:\s*\[\s*\])?\s+([a-z_]\w*)\s*\(`;

const KEYWORDS = [
  'int', 'double', 'boolean', 'String', 'if', 'else', 'while', 'for', 'return', 'new',
  'true', 'false', 'null', 'break', 'continue', 'this', 'class', 'void',
];

const SNIPPETS: Suggestion[] = [
  { label: 'for', kind: 'snippet', detail: 'Schleife', apply: 'for (int i = 0; i < ; i++) {\n\t\n}' },
  { label: 'for-each', kind: 'snippet', detail: 'Schleife über Liste', apply: 'for ( : ) {\n\t\n}' },
  { label: 'while', kind: 'snippet', detail: 'Schleife', apply: 'while () {\n\t\n}' },
  { label: 'if', kind: 'snippet', detail: 'Verzweigung', apply: 'if () {\n\t\n}' },
  { label: 'System.out.println', kind: 'snippet', detail: 'Ausgabe', apply: 'System.out.println()' },
];

const LIST_MEMBERS: Suggestion[] = [
  { label: 'add', kind: 'method', detail: 'Element hinzufügen', apply: 'add()' },
  { label: 'get', kind: 'method', detail: 'Element an Position', apply: 'get()' },
  { label: 'set', kind: 'method', detail: 'Element ersetzen', apply: 'set()' },
  { label: 'remove', kind: 'method', detail: 'Element an Position entfernen', apply: 'remove()' },
  { label: 'size', kind: 'method', detail: 'Anzahl der Elemente', apply: 'size()' },
  { label: 'isEmpty', kind: 'method', detail: 'ist die Liste leer?', apply: 'isEmpty()' },
  { label: 'contains', kind: 'method', detail: 'enthält Wert?', apply: 'contains()' },
  { label: 'clear', kind: 'method', detail: 'alle Elemente entfernen', apply: 'clear()' },
];

const STRING_MEMBERS: Suggestion[] = [
  { label: 'length', kind: 'method', detail: 'Anzahl der Zeichen', apply: 'length()' },
  { label: 'toUpperCase', kind: 'method', detail: 'in Großbuchstaben', apply: 'toUpperCase()' },
  { label: 'toLowerCase', kind: 'method', detail: 'in Kleinbuchstaben', apply: 'toLowerCase()' },
];

function typeString(base: string, brackets: string | undefined): string {
  const name = base.replace(/\s+/g, '');
  return brackets ? `${name}[]` : name;
}

export function analyze(src: string): JavaInfo {
  const vars = new Map<string, string>();
  for (const m of src.matchAll(new RegExp(VAR_RE, 'g'))) {
    vars.set(m[3], typeString(m[1], m[2]));
  }
  const methods = new Set([...src.matchAll(new RegExp(METHOD_RE, 'g'))].map((m) => m[1]));
  const classes = new Set([...src.matchAll(/\bclass\s+([A-Z]\w*)/g)].map((m) => m[1]));
  return { vars, methods, classes };
}

/** Inhalt der Klasse `name` zwischen den geschweiften Klammern. */
function classBody(src: string, name: string): string {
  const m = new RegExp(String.raw`\bclass\s+${name}\b[^{]*\{`).exec(src);
  if (!m) return '';
  const start = m.index + m[0].length;
  let depth = 1;
  let i = start;
  while (i < src.length && depth > 0) {
    if (src[i] === '{') depth++;
    else if (src[i] === '}') depth--;
    i++;
  }
  return src.slice(start, i - 1);
}

function membersOf(type: string, src: string, info: JavaInfo): Suggestion[] {
  if (type.endsWith('[]')) {
    return [{ label: 'length', kind: 'property', detail: 'Anzahl der Elemente' }];
  }
  if (type === 'String') return STRING_MEMBERS;
  if (type.startsWith('ArrayList') || type.startsWith('List')) return LIST_MEMBERS;
  if (info.classes.has(type)) {
    const body = classBody(src, type);
    const fields: Suggestion[] = [...body.matchAll(new RegExp(VAR_RE, 'g'))].map((m) => ({
      label: m[3],
      kind: 'property' as const,
      detail: typeString(m[1], m[2]),
    }));
    const methods: Suggestion[] = [...body.matchAll(new RegExp(METHOD_RE, 'g'))].map((m) => ({
      label: m[1],
      kind: 'method' as const,
      detail: 'Methode',
      apply: `${m[1]}()`,
    }));
    return [...fields, ...methods];
  }
  return [];
}

/** Liegt der Cursor in einem Text in Anführungszeichen oder in einem Kommentar? */
function inStringOrComment(before: string): boolean {
  const line = before.slice(before.lastIndexOf('\n') + 1);
  if (line.includes('//')) return true;
  const quotes = (line.match(/"/g) ?? []).length;
  return quotes % 2 === 1;
}

/**
 * Berechnet Vorschläge an der Cursor-Position `cursor`.
 * `explicit` ist true, wenn der Nutzer die Vorschläge selbst angefordert hat (Strg+Leertaste).
 */
export function suggest(src: string, cursor: number, explicit: boolean): SuggestionResult | null {
  const before = src.slice(0, cursor);
  if (inStringOrComment(before)) return null;

  const info = analyze(src);

  // Nach einem Punkt: Eigenschaften und Methoden der Variable
  const member = /([A-Za-z_]\w*)\.(\w*)$/.exec(before);
  if (member) {
    const type = info.vars.get(member[1]);
    if (!type) return null;
    return { from: cursor - member[2].length, to: cursor, options: membersOf(type, src, info) };
  }

  // Sonst: Wort am Cursor
  const word = /\w*$/.exec(before)?.[0] ?? '';
  if (/^\d/.test(word)) return null;
  if (word === '' && !explicit) return null;

  const options = new Map<string, Suggestion>();
  const add = (s: Suggestion) => {
    if (!options.has(s.label)) options.set(s.label, s);
  };
  for (const [name, type] of info.vars) add({ label: name, kind: 'variable', detail: type });
  for (const name of info.methods) add({ label: name, kind: 'function', detail: 'Methode', apply: `${name}()` });
  for (const name of info.classes) add({ label: name, kind: 'class', detail: 'Klasse' });
  for (const k of KEYWORDS) add({ label: k, kind: 'keyword' });
  for (const s of SNIPPETS) add(s);

  return { from: cursor - word.length, to: cursor, options: [...options.values()] };
}
