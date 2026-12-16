import type { Lesson } from './types';

/** Lektionen je Kapitel. Jedes Beispiel ist ein vollständiges Programm und wird in den Tests ausgeführt. */
export const lessons: Record<number, Lesson> = {
  1: {
    title: 'So sieht Java aus',
    paragraphs: [
      'Ein Java-Programm ist eine Liste von Anweisungen. Der Computer arbeitet sie von oben nach unten ab, eine nach der anderen.',
      'Jede Anweisung endet mit einem Semikolon ;. Zeilen, die mit // beginnen, sind Kommentare. Java ignoriert sie, sie helfen nur dir und anderen beim Lesen.',
      'Eine Variable ist eine beschriftete Box für einen Wert. Du gibst ihr einen Typ, der festlegt, welche Werte hinein dürfen, einen Namen und einen Startwert: int alter = 12;. Für den Anfang reichen vier Typen: int für ganze Zahlen, double für Kommazahlen, boolean für true oder false und String für Text.',
    ],
    example: `// Ein Kommentar: Java überspringt diese Zeile
int alter = 12;
double groesse = 1.75;
boolean gutGelaunt = true;
String name = "Tino";
System.out.println(name + " ist " + alter + " Jahre alt.");`,
  },
  2: {
    title: 'Texte und Rechnen',
    paragraphs: [
      'Das Pluszeichen hat zwei Bedeutungen. Bei Zahlen addiert es. Sobald ein Teil ein Text ist, hängt es alles zu einem neuen Text zusammen.',
      'Teilt man zwei ganze Zahlen, schneidet Java die Nachkommastellen ab: 7 / 2 ergibt 3. Schreibt man eine Zahl als 7.0, rechnet Java genau und 7.0 / 2 ergibt 3.5. Das Prozentzeichen % gibt den Rest einer Division an.',
    ],
    example: `String name = "Robin";
int fische = 7;
int boote = 2;
System.out.println("Hallo " + name + "!");
System.out.println(fische / boote);
System.out.println(fische % boote);
System.out.println(fische / 2.0);`,
  },
  3: {
    title: 'Entscheidungen treffen',
    paragraphs: [
      'Mit if prüfst du eine Bedingung. Ergibt sie true, läuft der Block in den geschweiften Klammern. Mit else gibt es einen zweiten Weg, wenn die Bedingung false ist.',
      'Zum Vergleichen gibt es == (gleich), != (ungleich), < und > sowie <= und >=. Achtung: Ein einzelnes = speichert einen Wert, es vergleicht nicht. && bedeutet „und“, || bedeutet „oder“, und ! dreht true und false um.',
    ],
    example: `int temperatur = 24;
boolean regnet = false;
if (temperatur > 20 && !regnet) {
  System.out.println("Strandwetter!");
} else if (temperatur > 20) {
  System.out.println("Warm, aber nass.");
} else {
  System.out.println("Zu kalt zum Baden.");
}`,
  },
  4: {
    title: 'Dinge wiederholen',
    paragraphs: [
      'Schleifen wiederholen einen Block. while läuft, solange die Bedingung true ist. for eignet sich, wenn du eine Zählvariable brauchst. Sie hat drei Teile: Start, Bedingung und Schritt.',
      'Mit break verlässt du eine Schleife sofort. Achte darauf, dass die Bedingung irgendwann false wird. Sonst läuft die Schleife endlos, und das Spiel bricht ab.',
    ],
    example: `for (int i = 1; i <= 3; i++) {
  System.out.println("Runde " + i);
}
int wert = 1;
while (wert < 100) {
  wert = wert * 2;
}
System.out.println(wert);`,
  },
  5: {
    title: 'Reihen von Werten',
    paragraphs: [
      'Ein Array ist eine Reihe von Plätzen mit fester Größe. Gezählt wird ab 0: Der erste Wert steht auf Platz 0. Mit .length erfährst du, wie viele Plätze es gibt.',
      'Eine ArrayList kann wachsen. add fügt einen Wert hinzu, get liest einen Wert an einer Position und size gibt die Anzahl zurück. Mit for-each läufst du über alle Elemente, ohne einen Index zu zählen.',
    ],
    example: `int[] tiefen = {3, 7, 2};
System.out.println(tiefen[0]);
System.out.println(tiefen.length);

ArrayList<String> gaeste = new ArrayList<>();
gaeste.add("Ben");
gaeste.add("Lea");
for (String g : gaeste) {
  System.out.println("Hallo " + g);
}`,
  },
  6: {
    title: 'Methoden: Wiederverwendbare Befehle',
    paragraphs: [
      'Eine Methode bündelt Anweisungen unter einem Namen. Sie kann Werte entgegennehmen, die Parameter heißen, und mit return einen Wert zurückgeben. void bedeutet, dass sie nichts zurückgibt.',
      'Du schreibst die Methode einmal und rufst sie beliebig oft auf. Methoden stehen außerhalb des Hauptprogramms, und ihr Aufruf steht dort, wo du sie brauchst.',
    ],
    example: `int doppelt(int zahl) {
  return zahl * 2;
}
void begruesse(String name) {
  System.out.println("Hi, " + name);
}
begruesse("Tino");
System.out.println(doppelt(21));`,
  },
  7: {
    title: 'Bauplan und Objekt',
    paragraphs: [
      'Eine Klasse ist ein Bauplan. Ein Objekt ist ein konkretes Exemplar, das mit new aus dem Bauplan entsteht. Eigenschaften speichern Daten, Methoden tun etwas damit.',
      'Der Konstruktor hat denselben Namen wie die Klasse und läuft beim new. this bedeutet das Objekt selbst, also this.name ist die Eigenschaft name dieses einen Objekts.',
    ],
    example: `class Hund {
  String name;
  int alter;
  Hund(String name, int alter) {
    this.name = name;
    this.alter = alter;
  }
  void bellen() {
    System.out.println(name + " bellt!");
  }
}
Hund bello = new Hund("Bello", 3);
bello.bellen();
System.out.println(bello.alter);`,
  },
};
