export interface Level {
  id: string;
  chapter: number;
  title: string;
  /** Dialogzeilen des Inselbewohners vor der Aufgabe. */
  story: string[];
  /** Aufgabenstellung (kurz und konkret). */
  task: string;
  /** Startcode im Editor. */
  starter: string;
  /** Exakte Konsolenausgabe, die das Programm erzeugen muss (Zeilenenden am Ende werden ignoriert). */
  expectedOutput: string;
  /** Hinweise in aufsteigender Stärke. */
  hints: string[];
  /** Erklärung, die nach dem Lösen gezeigt wird. */
  explanation: string;
  /** Musterlösung; wird in den Tests geprüft, damit jedes Level lösbar bleibt. */
  solution: string;
}

/** Erklärung, die vor den Leveln eines Kapitels steht. */
export interface Lesson {
  title: string;
  paragraphs: string[];
  /** Vollständiges Java-Programm, das die Erklärung zeigt. */
  example: string;
}

export interface Chapter {
  number: number;
  title: string;
  subtitle: string;
  levels: Level[];
  lesson?: Lesson;
}
