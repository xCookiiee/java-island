import { describe, expect, it } from 'vitest';
import { suggest } from './completion';

/** Setzt den Cursor ans Ende des Textes (oder an die Stelle von `|`) und liefert die Labels. */
function labelsAt(text: string, explicit = true): string[] {
  const cursor = text.includes('|') ? text.indexOf('|') : text.length;
  const src = text.replace('|', '');
  return (suggest(src, cursor, explicit)?.options ?? []).map((o) => o.label);
}

describe('Variablen und Methoden', () => {
  it('schlägt deklarierte Variablen vor', () => {
    const labels = labelsAt('int kokosnuesse = 7;\nSystem.out.println(kok|');
    expect(labels).toContain('kokosnuesse');
  });

  it('erkennt Parameter als Variablen', () => {
    expect(labelsAt('int addiere(int alpha, int beta) { return al|')).toContain('alpha');
  });

  it('schlägt Methoden vor', () => {
    expect(labelsAt('int addiere(int a, int b) { return a + b; }\nadd|')).toContain('addiere');
  });

  it('schlägt Klassen und Schlüsselwörter vor', () => {
    const labels = labelsAt('class Hund { }\nH|');
    expect(labels).toContain('Hund');
    expect(labelsAt('f|')).toContain('for');
  });

  it('bietet Snippets an', () => {
    expect(labelsAt('fo|')).toEqual(expect.arrayContaining(['for', 'for-each']));
  });

  it('erkennt for-each-Variablen', () => {
    const src = 'ArrayList<String> g = new ArrayList<>();\nfor (String name : g) { na }';
    const cursor = src.indexOf('na }') + 2;
    const labels = (suggest(src, cursor, true)?.options ?? []).map((o) => o.label);
    expect(labels).toContain('name');
  });
});

describe('Eigenschaften nach einem Punkt', () => {
  it('Liste: Methoden', () => {
    const labels = labelsAt('ArrayList<String> namen = new ArrayList<>();\nnamen.|');
    expect(labels).toEqual(expect.arrayContaining(['add', 'get', 'size', 'clear']));
    expect(labels).not.toContain('length');
  });

  it('Text: length und Großschreibung', () => {
    const labels = labelsAt('String w = "Insel";\nw.|');
    expect(labels).toEqual(expect.arrayContaining(['length', 'toUpperCase']));
  });

  it('Array: length', () => {
    expect(labelsAt('int[] z = {1, 2};\nz.|')).toEqual(['length']);
  });

  it('eigene Klasse: Eigenschaften und Methoden', () => {
    const src = `class Hund {
  String name;
  int alter;
  void bellen() { }
}
Hund h = new Hund();
h.|`;
    const labels = labelsAt(src);
    expect(labels).toEqual(expect.arrayContaining(['name', 'alter', 'bellen']));
  });

  it('nach Teilwort filtert der Editor selbst, die Quelle liefert alles', () => {
    const src = 'ArrayList<String> namen = new ArrayList<>();\nnamen.si';
    const r = suggest(src, src.length, false);
    expect(r?.from).toBe(src.length - 2);
    expect(r?.options.map((o) => o.label)).toContain('size');
  });

  it('unbekannte Variable: keine Vorschläge', () => {
    expect(labelsAt('xyz.|')).toEqual([]);
  });
});

describe('Wann keine Vorschläge kommen', () => {
  it('im Text eines Strings', () => {
    expect(labelsAt('int kokos = 1;\nSystem.out.println("ko|')).toEqual([]);
  });

  it('im Kommentar', () => {
    expect(labelsAt('int kokos = 1;\n// ko|')).toEqual([]);
  });

  it('bei leerem Wort ohne explizite Anforderung', () => {
    expect(suggest('int kokos = 1;\n', 15, false)).toBeNull();
  });

  it('bei Zahlen', () => {
    expect(labelsAt('int x = 12|')).toEqual([]);
  });
});
