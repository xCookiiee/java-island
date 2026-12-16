import { describe, expect, it } from 'vitest';
import { runJava } from '../engine';
import { chapters } from './chapters';

describe('Lektionen', () => {
  for (const chapter of chapters) {
    it(`Kapitel ${chapter.number} hat eine Lektion mit Beispiel, das läuft`, () => {
      expect(chapter.lesson, 'Lektion fehlt').toBeDefined();
      expect(chapter.lesson!.paragraphs.length).toBeGreaterThanOrEqual(2);
      const result = runJava(chapter.lesson!.example);
      expect(result.error, JSON.stringify(result.error)).toBeUndefined();
      expect(result.output.trim().length).toBeGreaterThan(0);
    });
  }
});
