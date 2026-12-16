const KEY = 'java-island-progress';

/** IDs der abgeschlossenen Level, im localStorage gespeichert. */
export function loadDone(): string[] {
  try {
    const raw = localStorage.getItem(KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function saveDone(ids: string[]): void {
  localStorage.setItem(KEY, JSON.stringify(ids));
}
