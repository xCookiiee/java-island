/** Fehler, den der Spieler verstehen soll: deutsche Meldung plus Zeilennummer. */
export class JavaError extends Error {
  line: number;

  constructor(message: string, line: number) {
    super(message);
    this.name = 'JavaError';
    this.line = line;
  }
}
