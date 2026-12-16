import { useState } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { java } from '@codemirror/lang-java';
import { javaCompletions } from '../editor/javaCompletion';
import { checkLevel, type CheckResult } from '../levels/check';
import type { Lesson, Level } from '../levels/types';

interface Props {
  level: Level;
  /** Lektion des Kapitels. Wird beim ersten Level offen gezeigt, danach eingeklappt. */
  lesson?: Lesson;
  isFirstInChapter: boolean;
  hasNext: boolean;
  onBack: () => void;
  onSolved: () => void;
  onNext: () => void;
}

export function LevelView({ level, lesson, isFirstInChapter, hasNext, onBack, onSolved, onNext }: Props) {
  const [code, setCode] = useState(level.starter);
  const [result, setResult] = useState<CheckResult | null>(null);
  const [hintsShown, setHintsShown] = useState(0);

  const run = () => {
    const r = checkLevel(level, code);
    setResult(r);
    if (r.ok) onSolved();
  };

  const solved = result?.ok === true;
  const hintsLeft = level.hints.length - hintsShown;

  return (
    <article className="level">
      <nav className="breadcrumb">
        <button className="ghost" onClick={onBack}>← Zur Insel</button>
        <span>Kapitel {level.chapter} · Level {level.id}</span>
      </nav>

      <h1 className="level-title-big">{level.title}</h1>

      {lesson && (
        <details className="lesson" open={isFirstInChapter}>
          <summary>📖 Lektion: {lesson.title}</summary>
          {lesson.paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
          <div className="lesson-example">
            <span className="lesson-example-label">Beispiel</span>
            <pre>{lesson.example}</pre>
          </div>
        </details>
      )}

      <section className="dialog" aria-label="Geschichte">
        <span className="speaker" aria-hidden="true">🧑‍🌾</span>
        <div className="bubble">
          {level.story.map((line, i) => (
            <p key={i}>{line}</p>
          ))}
        </div>
      </section>

      {level.concept && (
        <section className="concept">
          <h2 className="concept-title">{level.concept.title}</h2>
          <p>{level.concept.text}</p>
          {level.concept.example && <pre className="concept-example">{level.concept.example}</pre>}
        </section>
      )}

      <section className="task">
        <span className="task-label">Aufgabe</span>
        <p>{level.task}</p>
      </section>

      <div className="editor-window">
        <div className="editor-chrome">
          <span className="dots" aria-hidden="true"><i /><i /><i /></span>
          <span className="filename">Main.java</span>
        </div>
        <CodeMirror
          value={code}
          height="260px"
          extensions={[java(), javaCompletions()]}
          onChange={(value) => setCode(value)}
          basicSetup={{ lineNumbers: true, highlightActiveLine: true, autocompletion: false }}
        />
      </div>

      <div className="actions">
        <button className="primary" onClick={run}>
          ▶ Ausführen &amp; prüfen
        </button>
        <button
          className="secondary"
          disabled={hintsLeft <= 0}
          onClick={() => setHintsShown((n) => n + 1)}
        >
          💡 Hinweis ({hintsShown}/{level.hints.length})
        </button>
        {solved && hasNext && (
          <button className="primary next" onClick={onNext}>
            Weiter →
          </button>
        )}
      </div>

      {hintsShown > 0 && (
        <div className="hints">
          {level.hints.slice(0, hintsShown).map((hint, i) => (
            <div key={i} className="hint">
              <span className="hint-no">Hinweis {i + 1}</span>
              {hint.split('\n').map((line, j) => (
                <code key={j} className="block">{line}</code>
              ))}
            </div>
          ))}
        </div>
      )}

      <div className={`console ${result ? (result.ok ? 'ok' : 'fail') : ''}`}>
        <div className="console-title">Konsole</div>
        {result ? (
          <pre>{result.output || '(keine Ausgabe)'}</pre>
        ) : (
          <pre className="idle">Führe dein Programm aus, um die Ausgabe zu sehen.</pre>
        )}
        {result && !result.ok && (
          <p className="error">
            {result.line ? `Zeile ${result.line}: ` : ''}
            {result.message}
          </p>
        )}
        {solved && (
          <div className="explanation">
            <strong>✓ Gelöst!</strong> {level.explanation}
          </div>
        )}
      </div>
    </article>
  );
}
