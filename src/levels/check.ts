import { runJava } from '../engine';
import type { Level } from './types';

export type CheckResult =
  | { ok: true; output: string }
  | { ok: false; output: string; message: string; line?: number };

/** Führt den Code aus und vergleicht die Ausgabe mit der erwarteten Ausgabe des Levels. */
export function checkLevel(level: Level, code: string): CheckResult {
  const result = runJava(code);
  if (result.error) {
    return {
      ok: false,
      output: result.output,
      message: result.error.message,
      line: result.error.line || undefined,
    };
  }
  const got = result.output.replace(/\s+$/, '');
  const want = level.expectedOutput.replace(/\s+$/, '');
  if (got === want) return { ok: true, output: result.output };
  return {
    ok: false,
    output: result.output,
    message: `Das Programm läuft, aber die Ausgabe stimmt noch nicht. Erwartet: „${want}“, du hast: „${got}“.`,
  };
}
