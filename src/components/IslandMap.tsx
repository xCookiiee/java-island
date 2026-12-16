import type { Chapter, Level } from '../levels/types';

interface Props {
  chapters: Chapter[];
  done: string[];
  onOpen: (level: Level) => void;
}

type Status = 'done' | 'open' | 'locked';

/** Kapitel-Übersicht der Insel. Ein Level wird frei, sobald das vorherige gelöst ist. */
export function IslandMap({ chapters, done, onOpen }: Props) {
  const all = chapters.flatMap((c) => c.levels);

  const statusOf = (level: Level): Status => {
    if (done.includes(level.id)) return 'done';
    const index = all.findIndex((l) => l.id === level.id);
    const unlocked = index === 0 || done.includes(all[index - 1].id);
    return unlocked ? 'open' : 'locked';
  };

  const nextUp = all.find((l) => !done.includes(l.id));

  return (
    <div className="island">
      <section className="intro">
        <h1>Willkommen auf der Insel</h1>
        <p>
          Du bist gestrandet. Die Inselbewohner brauchen Hilfe, und jede Aufgabe lässt sich nur mit
          Java lösen. Schreibe den Code, führe ihn aus und folge der Geschichte.
        </p>
        {nextUp ? (
          <button className="primary big" onClick={() => onOpen(nextUp)}>
            Weiter mit {nextUp.id} · {nextUp.title} →
          </button>
        ) : (
          <p className="all-done">🎉 Du hast alle Level gelöst. Die Insel ist gerettet!</p>
        )}
      </section>

      {chapters.map((chapter) => {
        const solved = chapter.levels.filter((l) => done.includes(l.id)).length;
        return (
          <section key={chapter.number} className="chapter">
            <header className="chapter-head">
              <span className="chapter-number">{chapter.number}</span>
              <div>
                <h2>{chapter.title}</h2>
                <p className="subtitle">{chapter.subtitle}</p>
              </div>
              <span className="chapter-count">
                {solved}/{chapter.levels.length}
              </span>
            </header>
            <ul className="level-list">
              {chapter.levels.map((level) => {
                const status = statusOf(level);
                return (
                  <li key={level.id}>
                    <button
                      className={`level-button ${status === 'done' ? 'solved' : ''}`}
                      disabled={status === 'locked'}
                      onClick={() => onOpen(level)}
                    >
                      <span className="level-id">{level.id}</span>
                      <span className="level-title">{level.title}</span>
                      <span className={`status status-${status}`} aria-label={statusLabel(status)}>
                        {status === 'done' ? '✓' : status === 'open' ? '▶' : '🔒'}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

function statusLabel(status: Status): string {
  switch (status) {
    case 'done': return 'gelöst';
    case 'open': return 'offen';
    case 'locked': return 'gesperrt';
  }
}
