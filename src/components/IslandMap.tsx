import type { Chapter, Level } from '../levels/types';

interface Props {
  chapters: Chapter[];
  done: string[];
  onOpen: (level: Level) => void;
}

type Status = 'done' | 'open' | 'locked';

/**
 * Inselkarte. Es wird nur gezeigt, was bisher erreichbar ist: Ein Kapitel erscheint, sobald das
 * vorherige vollständig gelöst ist. So sieht man weder die Gesamtzahl der Kapitel noch den Umfang.
 */
export function IslandMap({ chapters, done, onOpen }: Props) {
  const all = chapters.flatMap((c) => c.levels);
  const allDone = all.every((l) => done.includes(l.id));

  const statusOf = (level: Level): Status => {
    if (done.includes(level.id)) return 'done';
    const index = all.findIndex((l) => l.id === level.id);
    const unlocked = index === 0 || done.includes(all[index - 1].id);
    return unlocked ? 'open' : 'locked';
  };

  const visible = chapters.filter((_, i) =>
    i === 0 || chapters[i - 1].levels.every((l) => done.includes(l.id)),
  );
  const nextUp = all.find((l) => !done.includes(l.id));

  return (
    <div className="island">
      <section className="intro">
        <h1>Willkommen auf der Insel</h1>
        <p>
          Du bist gestrandet. Die Inselbewohner brauchen Hilfe, und jede Aufgabe lässt sich nur mit
          Java lösen. Lies vor jedem Kapitel die Lektion, schreib den Code, führe ihn aus und folge
          der Geschichte. Die Insel erschließt sich Stück für Stück.
        </p>
        {allDone ? (
          <p className="all-done">🎉 Die Insel ist gerettet. Du kannst alle Level noch einmal durchgehen.</p>
        ) : (
          nextUp && (
            <button className="primary big" onClick={() => onOpen(nextUp)}>
              {done.length === 0 ? 'Los geht’s' : 'Weiter'} →
            </button>
          )
        )}
      </section>

      {visible.map((chapter) => (
        <section key={chapter.number} className="chapter">
          <header className="chapter-head">
            <span className="chapter-number">{chapter.number}</span>
            <div>
              <h2>{chapter.title}</h2>
              <p className="subtitle">{chapter.subtitle}</p>
            </div>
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
      ))}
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
