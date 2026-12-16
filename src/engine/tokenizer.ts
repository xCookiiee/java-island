import { JavaError } from './errors';

export type TokenKind = 'ident' | 'int' | 'double' | 'string' | 'op' | 'eof';

export interface Token {
  kind: TokenKind;
  text: string;
  line: number;
}

// Längere Operatoren müssen vor kürzeren stehen (z. B. '==' vor '=').
const OPS = [
  '==', '!=', '<=', '>=', '&&', '||', '++', '--', '+=', '-=', '*=', '/=', '%=',
  '+', '-', '*', '/', '%', '=', '<', '>', '!', '(', ')', '{', '}', '[', ']', ';', ',', '.', ':',
];

const ESCAPES: Record<string, string> = { n: '\n', t: '\t', '"': '"', '\\': '\\' };

export function tokenize(src: string): Token[] {
  const tokens: Token[] = [];
  const n = src.length;
  let i = 0;
  let line = 1;

  while (i < n) {
    const c = src[i];

    if (c === '\n') {
      line++;
      i++;
      continue;
    }
    if (/\s/.test(c)) {
      i++;
      continue;
    }
    if (c === '/' && src[i + 1] === '/') {
      while (i < n && src[i] !== '\n') i++;
      continue;
    }
    if (c === '/' && src[i + 1] === '*') {
      i += 2;
      while (i < n && !(src[i] === '*' && src[i + 1] === '/')) {
        if (src[i] === '\n') line++;
        i++;
      }
      if (i >= n) {
        throw new JavaError('Der Kommentar /* ... */ wird nie geschlossen: das Zeichen */ fehlt.', line);
      }
      i += 2;
      continue;
    }
    if (/[A-Za-z_]/.test(c)) {
      let j = i;
      while (j < n && /[A-Za-z0-9_]/.test(src[j])) j++;
      tokens.push({ kind: 'ident', text: src.slice(i, j), line });
      i = j;
      continue;
    }
    if (/[0-9]/.test(c)) {
      let j = i;
      while (j < n && /[0-9]/.test(src[j])) j++;
      let kind: TokenKind = 'int';
      if (src[j] === '.' && /[0-9]/.test(src[j + 1] ?? '')) {
        kind = 'double';
        j++;
        while (j < n && /[0-9]/.test(src[j])) j++;
      }
      tokens.push({ kind, text: src.slice(i, j), line });
      i = j;
      continue;
    }
    if (c === '"') {
      let j = i + 1;
      let value = '';
      while (j < n && src[j] !== '"') {
        if (src[j] === '\n') {
          throw new JavaError('Ein Text wurde nicht geschlossen. Fehlt am Ende das Zeichen "?', line);
        }
        if (src[j] === '\\') {
          const esc = ESCAPES[src[j + 1]];
          if (esc === undefined) {
            throw new JavaError(`Die Escape-Sequenz \\${src[j + 1] ?? ''} kennt Java nicht.`, line);
          }
          value += esc;
          j += 2;
          continue;
        }
        value += src[j];
        j++;
      }
      if (j >= n) {
        throw new JavaError('Ein Text wurde nicht geschlossen. Fehlt am Ende das Zeichen "?', line);
      }
      tokens.push({ kind: 'string', text: value, line });
      i = j + 1;
      continue;
    }

    const op = OPS.find((o) => src.startsWith(o, i));
    if (op) {
      tokens.push({ kind: 'op', text: op, line });
      i += op.length;
      continue;
    }
    throw new JavaError(`Das Zeichen '${c}' kann ich hier nicht lesen.`, line);
  }

  tokens.push({ kind: 'eof', text: '', line });
  return tokens;
}
