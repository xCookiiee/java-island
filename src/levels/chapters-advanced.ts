import type { Chapter } from './types';

export const advancedChapters: Chapter[] = [
  {
    number: 3,
    title: 'Die Wegkreuzung',
    subtitle: 'Entscheidungen mit if und else',
    levels: [
      {
        id: '3-1',
        chapter: 3,
        title: 'Regen oder Sonne',
        story: [
          'Am Wegweiser stehen zwei Pfade. „Wenn mehr als fünf Wolken am Himmel sind, nimm den Regenweg“, sagt Tino. „Sonst den Sonnenweg.“',
        ],
        task: 'Die Variable wolken hat den Wert 3. Gib "Regen" aus, wenn wolken größer als 5 ist, sonst "Sonne".',
        starter: 'int wolken = 3;\n// Entscheide mit if und else\n',
        expectedOutput: 'Sonne',
        hints: [
          'Eine Entscheidung schreibt man so: if (Bedingung) { ... } else { ... }',
          'Die Bedingung heißt wolken > 5.',
          'if (wolken > 5) {\n  System.out.println("Regen");\n} else {\n  System.out.println("Sonne");\n}',
        ],
        explanation:
          'if prüft eine Bedingung. Ist sie true, läuft der Block nach if, sonst der Block nach else. Die Bedingung muss immer true oder false ergeben.',
        solution: 'int wolken = 3;\nif (wolken > 5) {\n  System.out.println("Regen");\n} else {\n  System.out.println("Sonne");\n}',
      },
      {
        id: '3-2',
        chapter: 3,
        title: 'Der Wasserstand',
        story: [
          'Der Fluss ist mal hoch, mal flach. „Bei mehr als zehn Zentimetern wird es gefährlich“, warnt Tino. „Ab vier Zentimetern ist er mittel, darunter ist er niedrig.“',
        ],
        task: 'Die Variable wasser hat den Wert 4. Gib "Hochwasser" aus, wenn wasser größer als 10 ist. Sonst gib "Mittel" aus, wenn wasser größer als 3 ist. Sonst gib "Niedrig" aus.',
        starter: 'int wasser = 4;\n// Mehrere Fälle: else if\n',
        expectedOutput: 'Mittel',
        hints: [
          'Mit else if prüfst du weitere Bedingungen nacheinander.',
          'Die Reihenfolge zählt: zuerst die größte Zahl prüfen.',
          'if (wasser > 10) {\n  System.out.println("Hochwasser");\n} else if (wasser > 3) {\n  System.out.println("Mittel");\n} else {\n  System.out.println("Niedrig");\n}',
        ],
        explanation:
          'Bei else if wird von oben nach unten geprüft. Sobald eine Bedingung true ist, läuft nur dieser Block, die übrigen werden übersprungen.',
        solution: 'int wasser = 4;\nif (wasser > 10) {\n  System.out.println("Hochwasser");\n} else if (wasser > 3) {\n  System.out.println("Mittel");\n} else {\n  System.out.println("Niedrig");\n}',
      },
      {
        id: '3-3',
        chapter: 3,
        title: 'Die Höhlentür',
        story: [
          'Vor einer Höhle hängt eine Tür. „Sie geht nur auf, wenn du den Schlüssel hast UND es hell genug ist“, erklärt Tino. „Sonst bleibt sie zu.“',
        ],
        task: 'Die boolean-Variablen hatSchluessel (true) und hatLicht (false) sind gegeben. Gib "Tür offen" aus, wenn beide true sind (&&). Sonst gib "Tür zu" aus.',
        starter: 'boolean hatSchluessel = true;\nboolean hatLicht = false;\n// && bedeutet: beide Bedingungen müssen true sein\n',
        expectedOutput: 'Tür zu',
        hints: [
          'Der Operator für „und“ heißt && (zwei Zeichen).',
          'Die Bedingung lautet hatSchluessel && hatLicht.',
          'if (hatSchluessel && hatLicht) {\n  System.out.println("Tür offen");\n} else {\n  System.out.println("Tür zu");\n}',
        ],
        explanation:
          '&& ist wahr, wenn beide Seiten wahr sind. || reicht schon, wenn eine Seite wahr ist. ! dreht einen Wert um, !hatLicht ist also true, wenn es dunkel ist.',
        solution: 'boolean hatSchluessel = true;\nboolean hatLicht = false;\nif (hatSchluessel && hatLicht) {\n  System.out.println("Tür offen");\n} else {\n  System.out.println("Tür zu");\n}',
      },
    ],
  },
  {
    number: 4,
    title: 'Der Brunnen',
    subtitle: 'Schleifen mit while und for',
    levels: [
      {
        id: '4-1',
        chapter: 4,
        title: 'Eimer für Eimer',
        story: [
          'Am Brunnen wartet eine Schlange. Tino zählt die Eimer: „Eins, zwei, drei! Immer wieder das Gleiche – dafür gibt es Schleifen.“',
        ],
        task: 'Zähle mit einer while-Schleife von 1 bis 3 und gib jede Zahl in einer eigenen Zeile aus. Die Variable i startet bei 1.',
        starter: 'int i = 1;\n// while wiederholt den Block, solange die Bedingung true ist\n',
        expectedOutput: '1\n2\n3',
        hints: [
          'while (Bedingung) { ... } wiederholt den Block, solange die Bedingung true ist.',
          'Vergiss nicht, i am Ende des Blocks zu erhöhen, sonst läuft die Schleife ewig.',
          'while (i <= 3) {\n  System.out.println(i);\n  i++;\n}',
        ],
        explanation:
          'Eine while-Schleife braucht eine Bedingung, die irgendwann false wird. i++ erhöht die Zahl um eins. Wenn die Schleife nie endet, bricht das Spiel nach vielen Schritten ab.',
        solution: 'int i = 1;\nwhile (i <= 3) {\n  System.out.println(i);\n  i++;\n}',
      },
      {
        id: '4-2',
        chapter: 4,
        title: 'Zweierschritte',
        story: [
          'Tino hüpft über Steine im Bach. „Ich springe immer zwei Schritte weiter! Zähle mit mir von 2 bis 10.“',
        ],
        task: 'Gib mit einer for-Schleife die Zahlen 2, 4, 6, 8 und 10 untereinander aus. Die Schleife zählt in 2er-Schritten.',
        starter: '// for (Start; Bedingung; Schritt) { ... }\n',
        expectedOutput: '2\n4\n6\n8\n10',
        hints: [
          'Eine for-Schleife hat drei Teile: Start, Bedingung und Schritt.',
          'Der Schritt ist i = i + 2 oder i += 2.',
          'for (int i = 2; i <= 10; i += 2) {\n  System.out.println(i);\n}',
        ],
        explanation:
          'In einer for-Schleife steht alles Wichtige in einer Zeile: Startwert, Bedingung und Schritt. i += 2 ist eine Kurzform für i = i + 2.',
        solution: 'for (int i = 2; i <= 10; i += 2) {\n  System.out.println(i);\n}',
      },
      {
        id: '4-3',
        chapter: 4,
        title: 'Bis der Eimer voll ist',
        story: [
          'Der Eimer muss mit Wasser gefüllt werden. Jeder Schöpfer bringt einen Liter mehr: 1, dann 2, dann 3 … „Sobald die Summe über 20 liegt, hör auf!“',
        ],
        task: 'Addiere die Zahlen 1, 2, 3, … in der Variable summe, bis summe größer als 20 ist. Brich dann mit break ab und gib summe aus. Erwartet: 21.',
        starter: 'int summe = 0;\nint i = 1;\n// while (true) und break verwenden\n',
        expectedOutput: '21',
        hints: [
          'while (true) läuft endlos, bis du sie mit break verlässt.',
          'In der Schleife: summe += i; dann prüfen, ob summe > 20 ist.',
          'while (true) {\n  summe += i;\n  if (summe > 20) {\n    break;\n  }\n  i++;\n}\nSystem.out.println(summe);',
        ],
        explanation:
          'break beendet die Schleife sofort. Mit while (true) und einem passenden break kannst du Schleifen bauen, deren Ende erst während des Durchlaufs feststeht.',
        solution: 'int summe = 0;\nint i = 1;\nwhile (true) {\n  summe += i;\n  if (summe > 20) {\n    break;\n  }\n  i++;\n}\nSystem.out.println(summe);',
      },
    ],
  },
  {
    number: 5,
    title: 'Die Muschelbank',
    subtitle: 'Arrays',
    levels: [
      {
        id: '5-1',
        chapter: 5,
        title: 'Die Tiefen',
        story: [
          'Am Riff sind die Wassertiefen auf einer Liste notiert: {3, 7, 2}. „Zählen wir ab Null!“, sagt Tino. „Die erste Tiefe hat Platz 0.“',
        ],
        task: 'Das Array tiefen ist gegeben. Gib den Wert an Position 1 aus (also die zweite Tiefe).',
        starter: 'int[] tiefen = {3, 7, 2};\n// Der Zugriff auf Position 1 geht mit tiefen[1]\n',
        expectedOutput: '7',
        hints: [
          'Mit Name[Position] greifst du auf ein Element zu.',
          'Die Zählung beginnt bei 0: Position 1 ist das zweite Element.',
          'System.out.println(tiefen[1]);',
        ],
        explanation:
          'Arrays zählen ab 0. Mit tiefen[1] liest du das zweite Element. Ein Index außerhalb des Arrays führt zu einem Fehler.',
        solution: 'int[] tiefen = {3, 7, 2};\nSystem.out.println(tiefen[1]);',
      },
      {
        id: '5-2',
        chapter: 5,
        title: 'Alles zusammen',
        story: [
          'Vier Muschelkörbe stehen bereit: {4, 8, 15, 16}. „Wie viele Muscheln sind das insgesamt?“, fragt Tino.',
        ],
        task: 'Addiere alle Werte des Arrays zahlen mit einer for-Schleife und gib die Summe aus. Erwartet: 43. Nutze zahlen.length für die Schleifengrenze.',
        starter: 'int[] zahlen = {4, 8, 15, 16};\nint summe = 0;\n// Schleife über alle Elemente\n',
        expectedOutput: '43',
        hints: [
          'Eine for-Schleife mit i von 0 bis kleiner als zahlen.length durchläuft alle Elemente.',
          'In der Schleife: summe += zahlen[i];',
          'for (int i = 0; i < zahlen.length; i++) {\n  summe += zahlen[i];\n}\nSystem.out.println(summe);',
        ],
        explanation:
          'zahlen.length ist die Anzahl der Elemente. Mit i < zahlen.length läuft die Schleife genau über alle Positionen 0 bis Länge − 1.',
        solution: 'int[] zahlen = {4, 8, 15, 16};\nint summe = 0;\nfor (int i = 0; i < zahlen.length; i++) {\n  summe += zahlen[i];\n}\nSystem.out.println(summe);',
      },
      {
        id: '5-3',
        chapter: 5,
        title: 'Neue Körbe',
        story: [
          'Tino hat drei leere Körbe gebaut. „Fülle sie: im ersten 0 Muscheln, im zweiten 10, im dritten 20.“',
        ],
        task: 'Lege mit new int[3] ein Array kisten an. Fülle es so, dass kisten[i] den Wert i * 10 hat, und gib jeden Wert in einer eigenen Zeile aus.',
        starter: 'int[] kisten = new int[3];\n// Erst füllen, dann ausgeben\n',
        expectedOutput: '0\n10\n20',
        hints: [
          'Eine for-Schleife mit i von 0 bis 2 kann jede Kiste füllen.',
          'Zuweisung an ein Element: kisten[i] = i * 10;',
          'for (int i = 0; i < kisten.length; i++) {\n  kisten[i] = i * 10;\n}\nfor (int i = 0; i < kisten.length; i++) {\n  System.out.println(kisten[i]);\n}',
        ],
        explanation:
          'new int[3] legt ein Array mit drei Plätzen an, die alle mit 0 starten. Jedes Element lässt sich wie eine Variable neu setzen.',
        solution: 'int[] kisten = new int[3];\nfor (int i = 0; i < kisten.length; i++) {\n  kisten[i] = i * 10;\n}\nfor (int i = 0; i < kisten.length; i++) {\n  System.out.println(kisten[i]);\n}',
      },
      {
        id: '5-4',
        chapter: 5,
        title: 'Eine Liste der Finder',
        story: [
          'Die Finder wollen sich eintragen. Mit Arrays müsste man die Größe vorher wissen. „Nimm lieber eine ArrayList“, sagt Tino. „Die wächst, wenn du etwas hinzufügst.“',
        ],
        task: 'Lege eine ArrayList<String> finder an und füge "Mara" und "Jo" mit add hinzu. Gib dann die Anzahl mit size() und den ersten Namen mit get(0) aus: zuerst die Anzahl, dann den Namen, jeweils in einer Zeile.',
        starter: '// ArrayList<String> finder = new ArrayList<>();\n',
        expectedOutput: '2\nMara',
        hints: [
          'Eine Liste legst du mit ArrayList<String> name = new ArrayList<>(); an.',
          'Werte hinzufügen: finder.add("Mara");',
          'ArrayList<String> finder = new ArrayList<>();\nfinder.add("Mara");\nfinder.add("Jo");\nSystem.out.println(finder.size());\nSystem.out.println(finder.get(0));',
        ],
        explanation:
          'ArrayList ist eine Liste, die beim Hinzufügen automatisch wächst. Die Methoden heißen add, get (Position ab 0), set, remove, size, contains und clear. Im Typ steht in den spitzen Klammern, welche Werte erlaubt sind.',
        solution: 'ArrayList<String> finder = new ArrayList<>();\nfinder.add("Mara");\nfinder.add("Jo");\nSystem.out.println(finder.size());\nSystem.out.println(finder.get(0));',
      },
      {
        id: '5-5',
        chapter: 5,
        title: 'Alle begrüßen',
        story: [
          'Auf der Liste stehen die Namen der Gäste. „Geh einfach alle durch und sag jedem Hallo“, sagt Tino. Dafür gibt es die for-each-Schleife.',
        ],
        task: 'Die Liste gaeste ist gegeben. Gib mit einer for-each-Schleife (for (String g : gaeste)) für jeden Gast "Hallo " + Name aus, jeweils in einer eigenen Zeile.',
        starter: 'ArrayList<String> gaeste = new ArrayList<>();\ngaeste.add("Ben");\ngaeste.add("Lea");\n// for-each-Schleife über gaeste\n',
        expectedOutput: 'Hallo Ben\nHallo Lea',
        hints: [
          'Eine for-each-Schleife hat die Form for (Typ variable : liste) { ... }.',
          'Der Typ der Variable ist String, weil die Liste Texte enthält.',
          'for (String g : gaeste) {\n  System.out.println("Hallo " + g);\n}',
        ],
        explanation:
          'Die for-each-Schleife läuft nacheinander über alle Elemente einer Liste oder eines Arrays. Du musst keinen Index zählen. Die Variable gilt nur innerhalb der Schleife.',
        solution: 'ArrayList<String> gaeste = new ArrayList<>();\ngaeste.add("Ben");\ngaeste.add("Lea");\nfor (String g : gaeste) {\n  System.out.println("Hallo " + g);\n}',
      },
    ],
  },
  {
    number: 6,
    title: 'Das Dorf-Ritual',
    subtitle: 'Methoden',
    levels: [
      {
        id: '6-1',
        chapter: 6,
        title: 'Der Begrüßungsruf',
        story: [
          'Im Dorf gibt es einen festen Begrüßungsruf. „Den rufen wir jedes Mal, wenn ein Gast ankommt“, erklärt Tino. „Schreib ihn in eine eigene Methode!“',
        ],
        task: 'Schreibe eine void-Methode begruesse(), die "Willkommen auf der Insel!" ausgibt. Rufe sie danach einmal auf.',
        starter: '// Methode: void name() { ... }\n// Danach den Aufruf begruesse(); schreiben\n',
        expectedOutput: 'Willkommen auf der Insel!',
        hints: [
          'Eine Methode steht außerhalb des Hauptprogramms und hat den Aufbau void name() { ... }.',
          'Der Aufruf ist einfach begruesse(); mit Semikolon.',
          'void begruesse() {\n  System.out.println("Willkommen auf der Insel!");\n}\nbegruesse();',
        ],
        explanation:
          'Eine Methode bündelt Anweisungen unter einem Namen. void bedeutet, dass sie keinen Wert zurückgibt. Mit dem Namen rufst du sie beliebig oft auf.',
        solution: 'void begruesse() {\n  System.out.println("Willkommen auf der Insel!");\n}\nbegruesse();',
      },
      {
        id: '6-2',
        chapter: 6,
        title: 'Das Quadrat',
        story: [
          'Tino braucht die Fläche quadratischer Sandkästen. „Gib mir eine Methode, die eine Seitenlänge nimmt und das Quadrat berechnet!“',
        ],
        task: 'Schreibe eine Methode int quadrat(int x), die x * x zurückgibt. Gib damit quadrat(7) aus. Erwartet: 49.',
        starter: '// Methode mit Parameter und Rückgabewert:\n// int name(int x) { return ...; }\n',
        expectedOutput: '49',
        hints: [
          'Der Rückgabetyp steht vor dem Namen, hier int.',
          'Mit return gibst du den Wert zurück.',
          'int quadrat(int x) {\n  return x * x;\n}\nSystem.out.println(quadrat(7));',
        ],
        explanation:
          'Parameter sind Eingaben der Methode. return gibt das Ergebnis zurück, und die Methode endet sofort. Der Aufruf quadrat(7) hat dann den Wert 49.',
        solution: 'int quadrat(int x) {\n  return x * x;\n}\nSystem.out.println(quadrat(7));',
      },
      {
        id: '6-3',
        chapter: 6,
        title: 'Drei Fischer',
        story: [
          'Drei Fischer bringen je einen Korb mit. „Zähle alles zusammen, aber bitte mit einer eigenen Methode“, sagt Tino.',
        ],
        task: 'Schreibe eine Methode int summe(int a, int b, int c), die die drei Zahlen addiert. Gib summe(2, 3, 4) aus. Erwartet: 9.',
        starter: '// Mehrere Parameter, durch Komma getrennt\n',
        expectedOutput: '9',
        hints: [
          'Parameter werden im Methodenkopf durch Komma getrennt: int a, int b, int c.',
          'Gib die Summe mit return zurück: return a + b + c;',
          'int summe(int a, int b, int c) {\n  return a + b + c;\n}\nSystem.out.println(summe(2, 3, 4));',
        ],
        explanation:
          'Eine Methode kann beliebig viele Parameter haben. Beim Aufruf werden die Werte in derselben Reihenfolge übergeben wie im Methodenkopf.',
        solution: 'int summe(int a, int b, int c) {\n  return a + b + c;\n}\nSystem.out.println(summe(2, 3, 4));',
      },
    ],
  },
  {
    number: 7,
    title: 'Die Werkstatt',
    subtitle: 'Klassen und Objekte',
    levels: [
      {
        id: '7-1',
        chapter: 7,
        title: 'Die Muschel-Dose',
        story: [
          'In der Werkstatt baut Tino Dosen für seine Muscheln. „Eine Klasse ist der Bauplan, ein Objekt ist die fertige Dose“, sagt er.',
        ],
        task: 'Lege eine Klasse Muschel mit einer Eigenschaft int wert an. Erzeuge ein Objekt m daraus, setze m.wert auf 5 und gib es aus.',
        starter: '// class Name { ... } legt den Bauplan an\n',
        expectedOutput: '5',
        hints: [
          'Die Klasse steht außerhalb des Hauptprogramms: class Muschel { int wert; }',
          'Ein Objekt erzeugst du mit new: Muschel m = new Muschel();',
          'class Muschel {\n  int wert;\n}\nMuschel m = new Muschel();\nm.wert = 5;\nSystem.out.println(m.wert);',
        ],
        explanation:
          'Eine Klasse beschreibt Eigenschaften, Objekte sind konkrete Exemplare davon. Mit Punkt greifst du auf die Eigenschaften eines Objekts zu: m.wert.',
        solution: 'class Muschel {\n  int wert;\n}\nMuschel m = new Muschel();\nm.wert = 5;\nSystem.out.println(m.wert);',
      },
      {
        id: '7-2',
        chapter: 7,
        title: 'Der Konstruktor',
        story: [
          'Jede Kokosnuss braucht eine Farbe, sobald sie gebaut wird. „Dafür gibt es den Konstruktor“, sagt Tino. „Er läuft direkt beim new.“',
        ],
        task: 'Lege eine Klasse Kokosnuss mit der Eigenschaft String farbe an und einen Konstruktor Kokosnuss(String farbe), der die Farbe setzt. Erzeuge new Kokosnuss("braun") und gib ihre farbe aus.',
        starter: '// Der Konstruktor hat denselben Namen wie die Klasse\n',
        expectedOutput: 'braun',
        hints: [
          'Der Konstruktor heißt genauso wie die Klasse und hat keinen Rückgabetyp: Kokosnuss(String farbe) { ... }',
          'Im Konstruktor setzt du this.farbe = farbe;',
          'class Kokosnuss {\n  String farbe;\n  Kokosnuss(String farbe) {\n    this.farbe = farbe;\n  }\n}\nKokosnuss k = new Kokosnuss("braun");\nSystem.out.println(k.farbe);',
        ],
        explanation:
          'Der Konstruktor wird beim Erzeugen mit new aufgerufen und bereitet das Objekt vor. this.farbe meint die Eigenschaft des Objekts, farbe ohne this meint den Parameter.',
        solution: 'class Kokosnuss {\n  String farbe;\n  Kokosnuss(String farbe) {\n    this.farbe = farbe;\n  }\n}\nKokosnuss k = new Kokosnuss("braun");\nSystem.out.println(k.farbe);',
      },
      {
        id: '7-3',
        chapter: 7,
        title: 'Das Fischerboot',
        story: [
          'Dein eigenes Boot fängt Fische. „Gib ihm eine Methode fangen“, sagt Tino, „dann zählt es selbst mit.“',
        ],
        task: 'Lege eine Klasse Boot mit der Eigenschaft int fische (Start 0) und der Methode void fangen(int anzahl) an, die fische um anzahl erhöht. Erzeuge ein Boot, rufe fangen(3) und fangen(4) auf und gib fische aus. Erwartet: 7.',
        starter: '// Eigenschaft und Methode in die Klasse schreiben\n',
        expectedOutput: '7',
        hints: [
          'Eine Methode in einer Klasse schreibt man genauso wie eine normale Methode, nur innerhalb der geschweiften Klammern der Klasse.',
          'In fangen(int anzahl) genügt fische = fische + anzahl;',
          'class Boot {\n  int fische = 0;\n  void fangen(int anzahl) {\n    fische = fische + anzahl;\n  }\n}\nBoot b = new Boot();\nb.fangen(3);\nb.fangen(4);\nSystem.out.println(b.fische);',
        ],
        explanation:
          'Methoden einer Klasse arbeiten auf den Eigenschaften ihres Objekts. Jedes Boot hat seine eigene Zahl fische. Aufruf mit b.fangen(3) ruft die Methode auf genau diesem Objekt auf.',
        solution: 'class Boot {\n  int fische = 0;\n  void fangen(int anzahl) {\n    fische = fische + anzahl;\n  }\n}\nBoot b = new Boot();\nb.fangen(3);\nb.fangen(4);\nSystem.out.println(b.fische);',
      },
    ],
  },
];
