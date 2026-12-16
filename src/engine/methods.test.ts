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

describe('Methoden', () => {
  it('Methode mit Rückgabewert', () => {
    expect(out('int addiere(int a, int b) { return a + b; } System.out.println(addiere(2, 3));')).toBe('5\n');
  });

  it('Methode vor oder nach dem Aufruf deklariert', () => {
    expect(out('System.out.println(verdoppele(4)); int verdoppele(int x) { return x * 2; }')).toBe('8\n');
  });

  it('void-Methode mit println', () => {
    expect(out('void gruss() { System.out.println("Hallo"); } gruss(); gruss();')).toBe('Hallo\nHallo\n');
  });

  it('return bricht die Methode ab', () => {
    expect(out('void test(int x) { if (x > 0) { return; } System.out.println("negativ"); } test(1); test(-1);'))
      .toBe('negativ\n');
  });

  it('Methode nutzt nicht die globalen Variablen', () => {
    const e = err('int x = 5; int zeige() { return x; } System.out.println(zeige());');
    expect(e.message).toContain("'x' wurde nicht deklariert");
  });

  it('Rekursion (Fakultät)', () => {
    expect(out('int fak(int n) { if (n <= 1) { return 1; } return n * fak(n - 1); } System.out.println(fak(5));'))
      .toBe('120\n');
  });

  it('Rückgabe wird in den Rückgabetyp umgewandelt', () => {
    expect(out('double halb(int x) { return x / 2.0; } System.out.println(halb(3));')).toBe('1.5\n');
  });

  it('falsche Anzahl Argumente', () => {
    expect(err('int f(int a) { return a; } System.out.println(f(1, 2));').message).toContain('erwartet 1 Werte');
  });

  it('void-Ergebnis kann nicht verwendet werden', () => {
    expect(err('void nichts() { } int x = nichts();').message).toContain('keinen Wert');
  });

  it('fehlendes return', () => {
    expect(err('int f() { System.out.println(1); } int y = f();').message).toContain('muss mit return');
  });

  it('zu tiefe Rekursion wird abgebrochen', () => {
    expect(err('int f(int n) { return f(n + 1); } System.out.println(f(0));').message).toContain('Zu viele');
  });
});

describe('Klassen und Objekte', () => {
  const hund = `
class Hund {
  String name;
  int alter;
  Hund(String name, int alter) {
    this.name = name;
    this.alter = alter;
  }
  void bellen() {
    System.out.println(name + " bellt!");
  }
  int altInJahren(int jahre) {
    return alter + jahre;
  }
}`;

  it('Konstruktor, Eigenschaften und Methode', () => {
    expect(out(hund + ' Hund b = new Hund("Bello", 3); b.bellen(); System.out.println(b.alter);'))
      .toBe('Bello bellt!\n3\n');
  });

  it('Methode mit Rückgabewert auf einem Objekt', () => {
    expect(out(hund + ' Hund b = new Hund("Bello", 3); System.out.println(b.altInJahren(2));')).toBe('5\n');
  });

  it('Eigenschaft ändern', () => {
    expect(out(hund + ' Hund b = new Hund("Bello", 3); b.alter = b.alter + 1; System.out.println(b.alter);'))
      .toBe('4\n');
  });

  it('zwei Objekte sind unabhängig', () => {
    expect(out(hund + ' Hund a = new Hund("A", 1); Hund b = new Hund("B", 9); System.out.println(a.alter + b.alter);'))
      .toBe('10\n');
  });

  it('Felder mit Standardwerten', () => {
    expect(out('class Box { int n; String s; boolean ok; } Box b = new Box(); System.out.println(b.n + "|" + b.s + "|" + b.ok);'))
      .toBe('0||false\n');
  });

  it('Null-Objekt liefert verständlichen Fehler', () => {
    expect(err(hund + ' Hund b = null; b.bellen();').message).toContain('null');
  });

  it('Objekt in Array', () => {
    expect(out(hund + ' Hund[] h = new Hund[1]; h[0] = new Hund("Rex", 7); System.out.println(h[0].name);'))
      .toBe('Rex\n');
  });

  it('Objekt direkt ausgeben ist nicht erlaubt', () => {
    expect(err(hund + ' Hund b = new Hund("A", 1); System.out.println(b);').message).toContain('nicht direkt ausgeben');
  });

  it('Konstruktor mit falscher Argumentzahl', () => {
    expect(err(hund + ' Hund b = new Hund("A");').message).toContain('Konstruktor');
  });

  it('Feld-Initialisierung', () => {
    expect(out('class Zaehler { int start = 10; } Zaehler z = new Zaehler(); System.out.println(z.start);')).toBe('10\n');
  });

  it('Eigenschaft unbekannt', () => {
    expect(err(hund + ' Hund b = new Hund("A", 1); System.out.println(b.gewicht);').message).toContain("'gewicht'");
  });
});

describe('Text-Methoden', () => {
  it('length() auf String', () => {
    expect(out('String w = "Insel"; System.out.println(w.length());')).toBe('5\n');
  });
  it('toUpperCase()', () => {
    expect(out('System.out.println("java".toUpperCase());')).toBe('JAVA\n');
  });
});
