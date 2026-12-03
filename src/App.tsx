import { useMemo, useState } from 'react';
import { StaffSvg } from './components/StaffSvg';
import { layoutStaff } from './theory/layout';
import { formatPitch, parseNoteInput } from './theory/pitch';
import type { Clef, Note } from './theory/types';
import './App.css';

const INITIAL_INPUT = 'C4 B3 A5 C6 D6 E6 G6';

const EXAMPLES: { label: string; clef: Clef; input: string }[] = [
  { label: '高音加线', clef: 'treble', input: 'C4 B3 A5 C6 D6 E6 G6' },
  { label: '高音谱表内', clef: 'treble', input: 'E4 F4 G4 A4 B4 C5 D5 E5 F5' },
  { label: '低音加线', clef: 'bass', input: 'G2 E2 C2 B1 C4 E4 D6' },
  { label: '升降号', clef: 'treble', input: 'C#4 Bb3 F#5 Eb4' },
];

export function App() {
  const [clef, setClef] = useState<Clef>('treble');
  const [draft, setDraft] = useState(INITIAL_INPUT);
  const [notes, setNotes] = useState<Note[]>(() => parseNoteInput(INITIAL_INPUT).notes);
  const [error, setError] = useState<string | null>(null);

  const layout = useMemo(() => layoutStaff(clef, notes), [clef, notes]);

  function commit(source = draft) {
    const parsed = parseNoteInput(source);
    if (parsed.errors.length > 0) {
      setError(`无法识别：${parsed.errors.join('、')}`);
      return;
    }
    setError(null);
    setNotes(parsed.notes);
  }

  function applyExample(example: (typeof EXAMPLES)[number]) {
    setClef(example.clef);
    setDraft(example.input);
    setError(null);
    setNotes(parseNoteInput(example.input).notes);
  }

  return (
    <div className="page">
      <header className="masthead">
        <p className="mark">五线谱</p>
        <h1>谱位</h1>
        <p className="lede">
          输入音高与谱号，按自然音阶计算音符落在哪一条线或哪一个间，并补全超出谱表后经过的每一条加线。
        </p>
      </header>

      <main className="workspace">
        <form
          className="panel"
          onSubmit={(event) => {
            event.preventDefault();
            commit();
          }}
        >
          <fieldset className="field">
            <legend>谱号</legend>
            <div className="segment" role="group" aria-label="谱号">
              <button
                type="button"
                aria-pressed={clef === 'treble'}
                onClick={() => setClef('treble')}
              >
                高音谱号
              </button>
              <button
                type="button"
                aria-pressed={clef === 'bass'}
                onClick={() => setClef('bass')}
              >
                低音谱号
              </button>
            </div>
          </fieldset>

          <label className="field" htmlFor="note-input">
            <span>音符</span>
            <textarea
              id="note-input"
              value={draft}
              spellCheck={false}
              rows={5}
              placeholder="例如 C4、B3、A5，或 C#4 Bb3"
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
                  event.preventDefault();
                  commit();
                }
              }}
            />
          </label>

          <p className="hint">
            多个音符可用空格、逗号或换行分隔。升降号不改变垂直位置。落在间上的音符仍会画出它与谱表之间的全部加线。
          </p>

          <div className="examples">
            {EXAMPLES.map((example) => (
              <button
                key={example.label}
                type="button"
                className="chip"
                onClick={() => applyExample(example)}
              >
                {example.label}
              </button>
            ))}
          </div>

          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}

          <button className="draw" type="submit">
            绘制
          </button>
        </form>

        <section className="score" aria-live="polite">
          <div className="score-head">
            <h2>{clef === 'treble' ? '高音谱表' : '低音谱表'}</h2>
            <p>
              {notes.length} 个音符 · 画布 {layout.width} × {Math.round(layout.height)}
            </p>
          </div>
          <div className="paper">
            <StaffSvg clef={clef} notes={notes} />
          </div>

          <div className="readout">
            <h3>定位结果</h3>
            {layout.notes.length === 0 ? (
              <p className="empty">谱表已准备好。输入音符后点击绘制。</p>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>音符</th>
                      <th>位置</th>
                      <th>音阶步</th>
                      <th>加线</th>
                      <th>加线步数</th>
                    </tr>
                  </thead>
                  <tbody>
                    {layout.notes.map((item, index) => (
                      <tr key={`${item.note.pitch}-${index}`}>
                        <td>{formatPitch(item.note)}</td>
                        <td>{item.positionLabel}</td>
                        <td>{item.step}</td>
                        <td>{item.ledgerSteps.length}</td>
                        <td>{item.ledgerSteps.length > 0 ? item.ledgerSteps.join('、') : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
