import type { Chapter } from './types';
import { advancedChapters } from './chapters-advanced';
import { lessons } from './lessons';
import { concepts } from './concepts';

const basicChapters: Chapter[] = [
  {
    number: 1,
    title: 'Die Strandung',
    subtitle: 'Variablen und Typen',
    levels: [
      {
        id: '1-1',
        chapter: 1,
        title: 'Ein erstes Hallo',
        story: [
          'Du wachst am Strand auf. Ein Papagei kreischt: „Hier spricht die Insel! Sag etwas, damit man dich hört!“',
        ],
        task: 'Gib den Text Hallo Insel! mit System.out.println aus.',
        starter: '// Schreibe deinen Befehl unter diese Zeile\n',
        expectedOutput: 'Hallo Insel!',
        hints: [
          'Ein Text steht in doppelten Anführungszeichen: "so".',
          'Der Befehl heißt System.out.println(...) und endet mit einem Semikolon ;.',
          'System.out.println("Hallo Insel!");',
        ],
        explanation:
          'System.out.println gibt Text auf der Konsole aus und springt danach in eine neue Zeile. Texte stehen in "Anführungszeichen", jede Anweisung endet mit ;.',
        solution: 'System.out.println("Hallo Insel!");',
      },
      {
        id: '1-2',
        chapter: 1,
        title: 'Kokosnüsse zählen',
        story: [
          'Der Inselbewohner Tino hat einen Korb voller Kokosnüsse. „Ich habe sieben! Merk dir die Zahl, wir brauchen sie später.“',
        ],
        task: 'Lege eine Variable kokosnuesse vom Typ int an, die den Wert 7 hat, und gib sie aus.',
        starter: '// Lege die Variable an und gib sie aus\n',
        expectedOutput: '7',
        hints: [
          'Eine Variable braucht einen Typ, einen Namen und einen Wert: int name = wert;',
          'Der Typ für ganze Zahlen heißt int.',
          'int kokosnuesse = 7;\nSystem.out.println(kokosnuesse);',
        ],
        explanation:
          'Eine Variable ist eine Schublade mit Namen. int speichert ganze Zahlen. Mit dem Namen kannst du den gespeicherten Wert später wieder verwenden.',
        solution: 'int kokosnuesse = 7;\nSystem.out.println(kokosnuesse);',
      },
      {
        id: '1-3',
        chapter: 1,
        title: 'Muschel-Tausch',
        story: [
          'Tino hat fünf Muscheln gesammelt. Du findest sieben weitere am Riff. „Zusammen sind das bestimmt viele!“',
        ],
        task: 'Die Variable muscheln hat den Wert 5. Addiere 7 dazu, speichere das Ergebnis wieder in muscheln und gib es aus.',
        starter: 'int muscheln = 5;\n// Rechne weiter\n',
        expectedOutput: '12',
        hints: [
          'Eine Zuweisung speichert ein Ergebnis mit einem einzelnen Gleichheitszeichen: name = ...;',
          'Der Ausdruck muscheln + 7 ergibt das neue Ergebnis.',
          'muscheln = muscheln + 7;\nSystem.out.println(muscheln);',
        ],
        explanation:
          'Das Gleichheitszeichen bedeutet nicht „ist gleich“, sondern „speichere den Wert rechts in die Variable links“. Deshalb darf muscheln auch auf beiden Seiten stehen.',
        solution: 'int muscheln = 5;\nmuscheln = muscheln + 7;\nSystem.out.println(muscheln);',
      },
      {
        id: '1-4',
        chapter: 1,
        title: 'Der Wasserkrug',
        story: [
          'Am Brunnen steht ein Krug mit 1,5 Litern Wasser. „Ein Liter Regenwasser kommt noch dazu“, sagt Tino. Aber in Java schreibt man Kommazahlen mit einem Punkt.',
        ],
        task: 'Speichere 1.5 in einer Variable wasser vom Typ double, addiere 1 dazu und gib das Ergebnis aus.',
        starter: '// Typ für Kommazahlen: double\n',
        expectedOutput: '2.5',
        hints: [
          'Für Kommazahlen nimmt man den Typ double, nicht int.',
          'Kommazahlen schreibt man mit einem Punkt, z. B. 1.5.',
          'double wasser = 1.5;\nwasser = wasser + 1;\nSystem.out.println(wasser);',
        ],
        explanation:
          'int kann nur ganze Zahlen speichern. Für Kommazahlen brauchst du double. Java zeigt double-Werte mit Punkt an, z. B. 2.5.',
        solution: 'double wasser = 1.5;\nwasser = wasser + 1;\nSystem.out.println(wasser);',
      },
    ],
  },
  {
    number: 2,
    title: 'Der Palmenhain',
    subtitle: 'Texte und Rechnen',
    levels: [
      {
        id: '2-1',
        chapter: 2,
        title: 'Die Begrüßung',
        story: [
          'Im Palmenhain lebt Robin, ein Forscher. „Sag Hallo, wenn du mich kennenlernst!“, ruft er dir zu. Dein Programm soll seinen Namen benutzen.',
        ],
        task: 'Lege eine String-Variable name mit dem Wert "Robin" an und gib den Satz Hallo, Robin! aus. Füge dafür Text und Variable mit + zusammen.',
        starter: '// String ist ein Text-Typ\n',
        expectedOutput: 'Hallo, Robin!',
        hints: [
          'Text-Variablen haben den Typ String (mit großem S).',
          'Mit + kann man Texte aneinanderhängen: "Hallo, " + name + "!"',
          'String name = "Robin";\nSystem.out.println("Hallo, " + name + "!");',
        ],
        explanation:
          'Der Typ String speichert Text. Mit + werden Texte zusammengesetzt. Den Wert einer Variable schreibt man dabei ohne Anführungszeichen.',
        solution: 'String name = "Robin";\nSystem.out.println("Hallo, " + name + "!");',
      },
      {
        id: '2-2',
        chapter: 2,
        title: 'Gerechte Teilung',
        story: [
          'Robin hat sieben Kokosnüsse für zwei Leute. „Teil sie gerecht auf“, sagt er. „Wie viel bekommt jeder?“',
        ],
        task: 'Berechne 7 geteilt durch 2 so, dass 3.5 herauskommt, speichere es in einer double-Variable anteil und gib sie aus.',
        starter: '// Denk an den Unterschied zwischen int und double\n',
        expectedOutput: '3.5',
        hints: [
          'Teilt man zwei int-Zahlen, wird der Rest abgeschnitten: 7 / 2 ergibt 3.',
          'Schreib eine der Zahlen als Kommazahl, z. B. 7.0.',
          'double anteil = 7.0 / 2;\nSystem.out.println(anteil);',
        ],
        explanation:
          'Bei ganzen Zahlen schneidet Java die Nachkommastellen ab: 7 / 2 ist 3. Sobald eine Zahl eine Kommazahl (double) ist, rechnet Java genau: 7.0 / 2 ist 3.5.',
        solution: 'double anteil = 7.0 / 2;\nSystem.out.println(anteil);',
      },
      {
        id: '2-3',
        chapter: 2,
        title: 'Der Rest vom Fang',
        story: [
          'Die Fischer haben 17 Fische gefangen und fahren mit 5 Booten raus. Jedes Boot nimmt gleich viele Fische. „Wie viele bleiben übrig?“',
        ],
        task: 'Berechne mit dem Rest-Operator % den Rest von 17 geteilt durch 5 und gib den Satz Übrig: 2 aus. Setze den Rest dafür in eine Variable rest vom Typ int.',
        starter: '// % liefert den Rest einer Division\n',
        expectedOutput: 'Übrig: 2',
        hints: [
          'Der Rest-Operator heißt % (Prozent-Zeichen).',
          'int rest = 17 % 5;',
          'int rest = 17 % 5;\nSystem.out.println("Übrig: " + rest);',
        ],
        explanation:
          '% gibt den Rest einer ganzzahligen Division zurück. 17 = 3 · 5 + 2, also bleiben 2 Fische übrig.',
        solution: 'int rest = 17 % 5;\nSystem.out.println("Übrig: " + rest);',
      },
      {
        id: '2-4',
        chapter: 2,
        title: 'Ist schon Nachmittag?',
        story: [
          'Die Sonne steht hoch. „Wenn es 12 Uhr oder später ist, gehen wir zum Fischen“, sagt Tino. „Kannst du prüfen, ob es nachmittags ist?“',
        ],
        task: 'Die Variable stunde ist 14. Speichere in einer boolean-Variable nachmittag, ob stunde größer oder gleich 12 ist, und gib sie aus.',
        starter: 'int stunde = 14;\n// Vergleiche mit >= und speichere das Ergebnis\n',
        expectedOutput: 'true',
        hints: [
          'Vergleiche mit >= (größer oder gleich). Das Ergebnis ist true oder false.',
          'Der Typ für true/false heißt boolean.',
          'boolean nachmittag = stunde >= 12;\nSystem.out.println(nachmittag);',
        ],
        explanation:
          'Vergleiche wie >, <, >= oder == liefern immer einen boolean-Wert: true oder false. Achtung: == prüft auf Gleichheit, = speichert einen Wert.',
        solution: 'int stunde = 14;\nboolean nachmittag = stunde >= 12;\nSystem.out.println(nachmittag);',
      },
    ],
  },
];

/** Alle Kapitel in Spielreihenfolge. */
export const chapters: Chapter[] = [...basicChapters, ...advancedChapters].map((c) => ({
  ...c,
  lesson: lessons[c.number],
  levels: c.levels.map((l) => ({ ...l, concept: concepts[l.id] })),
}));
