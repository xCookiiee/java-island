import { describe, expect, it } from 'vitest';
import { chapters } from './chapters';
import { checkLevel } from './check';

const levels = chapters.flatMap((c) => c.levels);

describe('Level-Inhalte', () => {
  it('Level-IDs sind eindeutig', () => {
    const ids = levels.map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  for (const level of levels) {
    it(`Level ${level.id} "${level.title}": Musterlösung besteht`, () => {
      const result = checkLevel(level, level.solution);
      expect(result, JSON.stringify(result)).toMatchObject({ ok: true });
    });

    it(`Level ${level.id}: Startcode besteht nicht (keine Lösung geschenkt)`, () => {
      expect(checkLevel(level, level.starter).ok).toBe(false);
    });

    it(`Level ${level.id}: hat Hinweise und Erklärung`, () => {
      expect(level.hints.length).toBeGreaterThanOrEqual(2);
      expect(level.explanation.length).toBeGreaterThan(20);
    });
  }
});
