import { describe, expect, it } from 'vitest';
import { runJava } from './interpreter';

const out = (src: string) => {
  const r = runJava(src);
  if (r.error) throw new Error(`Unerwarteter Fehler: ${r.error.message} (Zeile ${r.error.line})`);
  return r.output;
};
const err = (src: string) => {
  const r = runJava(src);
  expect(r.error, 'Es sollte ein Fehler kommen').toBeDefined();
  return r.error!;
};

describe('Ausgabe und Variablen', () => {
  it('gibt Text aus', () => {
    expect(out('System.out.println("Hallo Insel!");')).toBe('Hallo Insel!\n');
  });

  it('println und print unterscheiden sich im Zeilenumbruch', () => {
    expect(out('System.out.print("a"); System.out.print("b");')).toBe('ab');
  });

  it('rechnet mit int und speichert Ergebnisse', () => {
    expect(out('int m = 5; m = m + 7; System.out.println(m);')).toBe('12\n');
  });

  it('ganzzahlige Division schneidet ab', () => {
    expect(out('int a = 7; int b = 2; System.out.println(a / b);')).toBe('3\n');
  });

  it('double-Division behält Nachkommastellen', () => {
    expect(out('double e = 7.0 / 2; System.out.println(e);')).toBe('3.5\n');
  });

  it('gibt ganze double-Werte mit .0 aus', () => {
    expect(out('double d = 4; System.out.println(d);')).toBe('4.0\n');
  });

  it('Modulo liefert den Rest', () => {
    expect(out('System.out.println(17 % 5);')).toBe('2\n');
  });

  it('verkettet Text mit Zahlen und Variablen', () => {
    expect(out('String name = "Robin"; int n = 3; System.out.println("Hallo " + name + ", du hast " + n + " Kisten");'))
      .toBe('Hallo Robin, du hast 3 Kisten\n');
  });

  it('zusammengesetzte Zuweisungen und ++', () => {
    expect(out('int x = 1; x += 4; x *= 2; x++; System.out.println(x);')).toBe('11\n');
  });

  it('boolean-Werte und Vergleiche', () => {
    expect(out('int a = 3; boolean b = a > 2 && !(a == 4); System.out.println(b);')).toBe('true\n');
  });

  it('int wird bei double-Zuweisung automatisch umgewandelt', () => {
    expect(out('double d = 0; d = d + 1; System.out.println(d);')).toBe('1.0\n');
  });
});

describe('Kontrollfluss', () => {
  it('if / else', () => {
    expect(out('int x = 5; if (x > 10) { System.out.println("groß"); } else { System.out.println("klein"); }'))
      .toBe('klein\n');
  });

  it('else if', () => {
    expect(out('int x = 0; if (x > 0) { System.out.println(1); } else if (x == 0) { System.out.println(0); } else { System.out.println(-1); }'))
      .toBe('0\n');
  });

  it('while mit break', () => {
    expect(out('int i = 0; while (true) { i++; if (i == 3) { break; } } System.out.println(i);')).toBe('3\n');
  });

  it('for-Schleife mit continue', () => {
    expect(out('for (int i = 0; i < 5; i++) { if (i == 2) { continue; } System.out.print(i); }')).toBe('0134');
  });

  it('Schleifenvariable ist nach der Schleife nicht mehr sichtbar', () => {
    const e = err('for (int i = 0; i < 2; i++) { } System.out.println(i);');
    expect(e.message).toContain("'i' wurde nicht deklariert");
  });
});

describe('Arrays', () => {
  it('Array-Literal, Index und length', () => {
    expect(out('int[] z = {4, 8, 15}; System.out.println(z[1] + z.length);')).toBe('11\n');
  });

  it('new int[n] füllt mit 0', () => {
    expect(out('int[] a = new int[2]; a[1] = 9; System.out.println(a[0] + a[1]);')).toBe('9\n');
  });

  it('Array in Schleife durchlaufen', () => {
    expect(out('int[] z = {1, 2, 3}; int s = 0; for (int i = 0; i < z.length; i++) { s += z[i]; } System.out.println(s);'))
      .toBe('6\n');
  });

  it('meldet Index außerhalb', () => {
    expect(err('int[] z = {1}; System.out.println(z[3]);').message).toContain('außerhalb');
  });
});

describe('Fehlermeldungen', () => {
  it('fehlendes Semikolon zeigt die Zeile davor', () => {
    const e = err('int x = 5\nSystem.out.println(x);');
    expect(e.message).toContain("Semikolon ';'");
    expect(e.line).toBe(1);
  });

  it('nicht deklarierte Variable', () => {
    expect(err('System.out.println(y);').message).toContain("'y' wurde nicht deklariert");
  });

  it('Variable doppelt deklariert', () => {
    expect(err('int a = 1; int a = 2;').message).toContain('schon');
  });

  it('double passt nicht in int', () => {
    expect(err('int x = 2.5;').message).toContain('Verlust von Genauigkeit');
  });

  it('Division durch 0', () => {
    expect(err('int a = 1; System.out.println(a / 0);').message).toContain('Division durch 0');
  });

  it('Variable ohne Wert gelesen', () => {
    expect(err('int a; System.out.println(a);').message).toContain('noch kein Wert');
  });

  it('Endlosschleife wird abgebrochen', () => {
    expect(err('while (true) { }').message).toContain('ungewöhnlich lange');
  });

  it('ganzes Array lässt sich nicht ausgeben', () => {
    expect(err('int[] a = {1}; System.out.println(a);').message).toContain('Array');
  });

  it('nicht geschlossener Block', () => {
    expect(err('if (true) { System.out.println(1);').message).toContain("'{'");
  });
});
