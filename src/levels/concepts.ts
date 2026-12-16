import type { Concept } from './types';

/** Kurze Erklärung zu jedem Level, direkt vor der Aufgabe. Schlüssel ist die Level-ID. */
export const concepts: Record<string, Concept> = {
  '1-1': {
    title: '🦜 Der Papagei-Trick',
    text: 'System.out.println("…") lässt den Computer einen Text laut auf die Konsole sagen. Der Text steht in Anführungszeichen, und das Semikolon am Ende beendet den Befehl.',
    example: 'System.out.println("Hallo!");',
  },
  '1-2': {
    title: '📦 Die Kokosnuss-Kiste',
    text: 'Eine Variable ist eine beschriftete Kiste. int ist der Typ (ganze Zahlen), kokosnuesse ist der Name auf dem Etikett, und = 7 legt den Wert hinein.',
    example: 'int kokosnuesse = 7;',
  },
  '1-3': {
    title: '🔄 Umtauschen statt Zählen',
    text: 'Das Gleichheitszeichen bedeutet „speichere“, nicht „ist gleich“. Java rechnet zuerst die rechte Seite aus und legt das Ergebnis in die Kiste links.',
    example: 'muscheln = muscheln + 7;',
  },
  '1-4': {
    title: '💧 Der Krug mit Nachkommastellen',
    text: 'Für Zahlen mit Komma nimmst du double, und Nachkommastellen schreibt man mit einem Punkt. Ein int könnte 1.5 nicht speichern.',
    example: 'double wasser = 1.5;',
  },
  '2-1': {
    title: '🪧 Das Namensschild',
    text: 'Text speichert man im Typ String. Mit + klebst du Texte aneinander. Eine Variable setzt du dabei ohne Anführungszeichen ein.',
    example: 'System.out.println("Hallo, " + name + "!");',
  },
  '2-2': {
    title: '✂️ Teilen mit Haken',
    text: 'Teilt man zwei ganze Zahlen, fällt der Rest weg: 7 / 2 ergibt 3. Schreibst du eine der Zahlen als 7.0, rechnet Java genau und das Ergebnis ist 3.5.',
    example: 'double anteil = 7.0 / 2;',
  },
  '2-3': {
    title: '🧮 Der Rest-Trick',
    text: 'Das Prozentzeichen % gibt an, was bei einer ganzzahligen Division übrig bleibt. 17 % 5 ergibt 2, weil drei Boote je fünf Fische nehmen.',
    example: 'int rest = 17 % 5;',
  },
  '2-4': {
    title: '❓ Ja oder Nein?',
    text: 'Vergleiche wie >= stellen eine Ja-Nein-Frage und liefern true oder false. Eine boolean-Variable speichert genau diese Antwort. Achtung: == fragt nach Gleichheit, = speichert.',
    example: 'boolean nachmittag = stunde >= 12;',
  },
  '3-1': {
    title: '🛤️ Die Weggabelung',
    text: 'if prüft eine Bedingung. Ist sie true, läuft der Block in den geschweiften Klammern. Sonst geht es über else den anderen Weg. Nur einer der beiden Wege wird gegangen.',
    example: 'if (wolken > 5) { ... } else { ... }',
  },
  '3-2': {
    title: '🪜 Mehrere Wege',
    text: 'Mit else if prüfst du nacheinander weitere Bedingungen. Die erste, die true ist, gewinnt, und alle folgenden werden übersprungen.',
    example: 'if (wasser > 10) { ... } else if (wasser > 3) { ... } else { ... }',
  },
  '3-3': {
    title: '🗝️ Zwei Schlüssel',
    text: '&& bedeutet „und“: Beide Bedingungen müssen true sein. || bedeutet „oder“: Eine reicht. Das Ausrufezeichen ! dreht true in false und umgekehrt.',
    example: 'if (hatSchluessel && hatLicht) { ... }',
  },
  '4-1': {
    title: '🔁 Der Eimer-Kreislauf',
    text: 'while wiederholt den Block, solange die Bedingung true ist. Der Zähler muss sich dabei ändern, sonst läuft die Schleife endlos. Deshalb steht i++ am Ende.',
    example: 'while (i <= 3) { ...; i++; }',
  },
  '4-2': {
    title: '👣 Zweierschritte',
    text: 'Eine for-Schleife steckt alles in eine Zeile: Start, Bedingung und Schritt. i += 2 erhöht die Zahl bei jedem Durchlauf um zwei.',
    example: 'for (int i = 2; i <= 10; i += 2) { ... }',
  },
  '4-3': {
    title: '🛑 Die Notbremse',
    text: 'Mit while (true) läuft eine Schleife ohne Ende. break beendet sie sofort, sobald die Bedingung im Inneren erfüllt ist.',
    example: 'while (true) { ...; if (summe > 20) { break; } }',
  },
  '5-1': {
    title: '🐚 Die Muschelkette',
    text: 'Ein Array ist eine Reihe von Plätzen mit fester Größe. Gezählt wird ab 0, also ist tiefen[0] der erste Wert und tiefen[1] der zweite.',
    example: 'int[] tiefen = {3, 7, 2};',
  },
  '5-2': {
    title: '🔢 Alle Muscheln zählen',
    text: 'zahlen.length verrät dir die Anzahl der Plätze. Eine Schleife mit i < zahlen.length besucht jeden Platz genau einmal.',
    example: 'for (int i = 0; i < zahlen.length; i++) { ... }',
  },
  '5-3': {
    title: '🧺 Leere Körbe',
    text: 'new int[3] legt drei leere Plätze an, die alle mit 0 starten. Jeden Platz kannst du mit kisten[i] = ... neu setzen.',
    example: 'int[] kisten = new int[3];',
  },
  '5-4': {
    title: '📃 Die wachsende Liste',
    text: 'Eine ArrayList wächst mit. add fügt hinzu, size() zählt die Einträge und get(0) liest den ersten. Im spitzen Klammerpaar steht der Typ der Einträge.',
    example: 'ArrayList<String> finder = new ArrayList<>();',
  },
  '5-5': {
    title: '🚶 Der Gast-Rundgang',
    text: 'for-each geht nacheinander durch jeden Eintrag einer Liste oder eines Arrays. Du brauchst keinen Zähler, nur eine Variable für den aktuellen Eintrag.',
    example: 'for (String g : gaeste) { ... }',
  },
  '6-1': {
    title: '✨ Ein Zauberspruch',
    text: 'Eine Methode speichert eine Folge von Anweisungen unter einem Namen. void bedeutet, dass sie nichts zurückgibt. Aufgerufen wird sie mit ihrem Namen und einem Semikolon.',
    example: 'void begruesse() { ... }  begruesse();',
  },
  '6-2': {
    title: '🪄 Der Rechen-Zauber',
    text: 'Ein Parameter ist ein Wert, den du der Methode mitgibst. Mit return gibt sie ein Ergebnis zurück. Der Rückgabetyp steht vor dem Namen.',
    example: 'int quadrat(int x) { return x * x; }',
  },
  '6-3': {
    title: '🧂 Mehrere Zutaten',
    text: 'Mehrere Parameter trennst du mit Komma. Beim Aufruf kommen die Werte in genau derselben Reihenfolge wie im Methodenkopf.',
    example: 'int summe(int a, int b, int c) { return a + b + c; }',
  },
  '7-1': {
    title: '📐 Der Bauplan',
    text: 'Eine Klasse ist ein Bauplan, sie beschreibt Eigenschaften. new Muschel() baut daraus ein echtes Objekt, und m.wert greift auf die Eigenschaft dieses einen Objekts zu.',
    example: 'class Muschel { int wert; }',
  },
  '7-2': {
    title: '🏗️ Der Konstruktor',
    text: 'Der Konstruktor hat denselben Namen wie die Klasse und läuft beim new. this.farbe meint die Eigenschaft des Objekts, farbe ohne this meint den Parameter.',
    example: 'Kokosnuss(String farbe) { this.farbe = farbe; }',
  },
  '7-3': {
    title: '⛵ Das Boot kann selbst',
    text: 'Methoden in einer Klasse arbeiten auf die Eigenschaften genau dieses Objekts. b.fangen(3) verändert nur das Boot b, andere Boote bleiben unberührt.',
    example: 'void fangen(int anzahl) { fische = fische + anzahl; }',
  },
};
