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

describe('ArrayList', () => {
  it('add, size und get', () => {
    expect(out('ArrayList<String> namen = new ArrayList<>(); namen.add("Tino"); namen.add("Robin"); System.out.println(namen.size() + " " + namen.get(1));'))
      .toBe('2 Robin\n');
  });

  it('println zeigt die Liste in eckigen Klammern', () => {
    expect(out('ArrayList<Integer> z = new ArrayList<Integer>(); z.add(3); z.add(7); System.out.println(z);')).toBe('[3, 7]\n');
  });

  it('List und Integer sind als Namen erlaubt', () => {
    expect(out('List<Integer> z = new ArrayList<>(); z.add(4); System.out.println(z.get(0) + 1);')).toBe('5\n');
  });

  it('set, remove, contains, isEmpty, clear', () => {
    const src = `
      ArrayList<String> l = new ArrayList<>();
      l.add("a"); l.add("b"); l.add("c");
      l.set(0, "x");
      l.remove(1);
      System.out.println(l);
      System.out.println(l.contains("c") + " " + l.contains("b") + " " + l.isEmpty());
      l.clear();
      System.out.println(l.size());`;
    expect(out(src)).toBe('[x, c]\ntrue false false\n0\n');
  });

  it('Liste in Schleife mit Index', () => {
    expect(out('ArrayList<Integer> z = new ArrayList<>(); z.add(2); z.add(5); int s = 0; for (int i = 0; i < z.size(); i++) { s += z.get(i); } System.out.println(s);'))
      .toBe('7\n');
  });

  it('for-each über Liste', () => {
    expect(out('ArrayList<String> t = new ArrayList<>(); t.add("Ei"); t.add("Hi"); for (String w : t) { System.out.print(w); } System.out.println();'))
      .toBe('EiHi\n');
  });

  it('for-each über Array', () => {
    expect(out('int[] z = {1, 2, 3}; int s = 0; for (int x : z) { s += x; } System.out.println(s);')).toBe('6\n');
  });

  it('break in for-each', () => {
    expect(out('ArrayList<Integer> z = new ArrayList<>(); z.add(1); z.add(9); z.add(2); for (int x : z) { if (x > 5) { break; } System.out.println(x); }'))
      .toBe('1\n');
  });

  it('falscher Elementtyp wird abgelehnt', () => {
    expect(err('ArrayList<String> t = new ArrayList<>(); t.add(5);').message).toContain('Inkompatible Typen');
  });

  it('falscher Typ bei der Variablen', () => {
    expect(err('ArrayList<String> t = new ArrayList<Integer>();').message).toContain('Inkompatible Typen');
  });

  it('Index außerhalb der Liste', () => {
    expect(err('ArrayList<Integer> z = new ArrayList<>(); System.out.println(z.get(0));').message)
      .toContain('außerhalb der Liste');
  });

  it('length gibt es bei Listen nicht', () => {
    expect(err('ArrayList<Integer> z = new ArrayList<>(); System.out.println(z.length);').message)
      .toContain('size()');
  });

  it('Liste als Methodenparameter', () => {
    expect(out('int summe(ArrayList<Integer> z) { int s = 0; for (int x : z) { s += x; } return s; } ArrayList<Integer> z = new ArrayList<>(); z.add(4); z.add(6); System.out.println(summe(z));'))
      .toBe('10\n');
  });

  it('Liste mit Startwerten wird abgelehnt', () => {
    expect(err('ArrayList<Integer> z = new ArrayList<>(3);').message).toContain('Startwerten');
  });

  it('int als Typargument wird abgelehnt', () => {
    expect(err('ArrayList<int> z = new ArrayList<>();').message).toContain('Integer');
  });
});
