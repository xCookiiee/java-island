import { useMemo, useState } from 'react';
import './App.css';
import { chapters } from './levels/chapters';
import type { Level } from './levels/types';
import { IslandMap } from './components/IslandMap';
import { LevelView } from './components/LevelView';
import { loadDone, saveDone } from './state/progress';

const allLevels = chapters.flatMap((c) => c.levels);

export default function App() {
  const [done, setDone] = useState<string[]>(() => loadDone());
  const [currentId, setCurrentId] = useState<string | null>(null);

  const current: Level | undefined = useMemo(
    () => allLevels.find((l) => l.id === currentId),
    [currentId],
  );

  const markSolved = (id: string) => {
    if (done.includes(id)) return;
    const next = [...done, id];
    setDone(next);
    saveDone(next);
  };

  const index = current ? allLevels.findIndex((l) => l.id === current.id) : -1;
  const nextLevel = index >= 0 ? allLevels[index + 1] : undefined;
  const percent = Math.round((done.length / allLevels.length) * 100);

  return (
    <div className="app">
      <header className="topbar">
        <button className="brand" onClick={() => setCurrentId(null)} aria-label="Zur Inselkarte">
          <span className="logo" aria-hidden="true">🏝️</span>
          <span>
            <strong>Java Island</strong>
            <small>Java lernen, Schritt für Schritt</small>
          </span>
        </button>
        <div className="progress" aria-label={`${done.length} von ${allLevels.length} Leveln gelöst`}>
          <div className="progress-bar">
            <span style={{ width: `${percent}%` }} />
          </div>
          <small>
            {done.length} / {allLevels.length} gelöst
          </small>
        </div>
      </header>

      <main>
        {current ? (
          <LevelView
            key={current.id}
            level={current}
            hasNext={!!nextLevel}
            onBack={() => setCurrentId(null)}
            onSolved={() => markSolved(current.id)}
            onNext={() => nextLevel && setCurrentId(nextLevel.id)}
          />
        ) : (
          <IslandMap chapters={chapters} done={done} onOpen={(l) => setCurrentId(l.id)} />
        )}
      </main>
    </div>
  );
}
