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
  const currentChapter = current ? chapters.find((c) => c.number === current.chapter) : undefined;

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
      </header>

      <main>
        {current && currentChapter ? (
          <LevelView
            key={current.id}
            level={current}
            lesson={currentChapter.lesson}
            isFirstInChapter={currentChapter.levels[0].id === current.id}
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
