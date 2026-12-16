import { describe, expect, it } from 'vitest';
import { chapters } from './chapters';

describe('Erklärungen pro Level', () => {
  for (const level of chapters.flatMap((c) => c.levels)) {
    it(`Level ${level.id} hat eine Erklärung mit Titel und Text`, () => {
      expect(level.concept, 'Erklärung fehlt').toBeDefined();
      expect(level.concept!.title.length).toBeGreaterThan(2);
      expect(level.concept!.text.length).toBeGreaterThan(40);
    });
  }
});
