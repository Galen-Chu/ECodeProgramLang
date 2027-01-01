import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { LINE_MAP } from '../data';
import { COMPARISON_CONCEPTS, COMPARISON_LANGUAGES } from '../data/codeComparison';
import { ACCENT_STYLES } from '../utils/accent';

const DEFAULT_LANGUAGES = ['python', 'typescript', 'java', 'rust'];

interface CodeComparisonPanelProps {
  /** 沒有指定或不認識時用第一個主題 */
  topic?: string;
  onTopicChange: (topic: string) => void;
  onSelectLine: (lineId: string) => void;
}

export function CodeComparisonPanel({ topic, onTopicChange, onSelectLine }: CodeComparisonPanelProps) {
  const [shown, setShown] = useState<string[]>(DEFAULT_LANGUAGES);
  const concept = COMPARISON_CONCEPTS.find((c) => c.id === topic) ?? COMPARISON_CONCEPTS[0];
  const languages = COMPARISON_LANGUAGES.filter((l) => shown.includes(l.id));
  const allShown = shown.length === COMPARISON_LANGUAGES.length;

  const toggle = (id: string) =>
    setShown((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  return (
    <div className="space-y-5">
      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900">同一件事，各語言怎麼寫？</h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            選一個主題，再挑想比較的語言。每段程式碼都實際執行過。
          </p>
        </div>
        <div>
          <h3 className="text-xs font-extrabold text-slate-500">主題</h3>
          <div className="mt-2 flex flex-wrap gap-2">
            {COMPARISON_CONCEPTS.map((c) => (
              <button
                key={c.id}
                type="button"
                aria-pressed={c.id === concept.id}
                onClick={() => onTopicChange(c.id)}
                className={`rounded-xl px-3 py-2 text-xs font-bold transition ${
                  c.id === concept.id
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {c.title}
              </button>
            ))}
          </div>
        </div>
        <div>
          <h3 className="text-xs font-extrabold text-slate-500">語言</h3>
          <div className="mt-2 flex flex-wrap gap-2">
            {COMPARISON_LANGUAGES.map((l) => (
              <button
                key={l.id}
                type="button"
                aria-pressed={shown.includes(l.id)}
                onClick={() => toggle(l.id)}
                className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${
                  shown.includes(l.id)
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-800'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                {l.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setShown(allShown ? DEFAULT_LANGUAGES : COMPARISON_LANGUAGES.map((l) => l.id))}
              className="rounded-xl px-3 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-50"
            >
              {allShown ? '恢復預設' : '全部顯示'}
            </button>
          </div>
        </div>
      </section>

      <p className="rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm leading-relaxed text-slate-800">
        <strong className="font-extrabold">{concept.title}：</strong>
        {concept.note}
      </p>

      {languages.length === 0 && (
        <p className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-600">
          請至少選一種語言。
        </p>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        {languages.map((l) => {
          const accent = ACCENT_STYLES[LINE_MAP[l.lineId].accent];
          return (
            <article
              key={l.id}
              className="flex min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
            >
              <div className="mb-3 flex items-center justify-between gap-2">
                <h3 className="text-sm font-extrabold text-slate-900">
                  {l.label}
                  {l.since && (
                    <span className="ml-2 text-xs font-semibold text-slate-500">{l.since} 以上</span>
                  )}
                </h3>
                <button
                  type="button"
                  onClick={() => onSelectLine(l.lineId)}
                  className={`inline-flex shrink-0 items-center gap-1 text-xs font-bold ${accent.text}`}
                >
                  進入教室
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
              <pre tabIndex={0} className="font-code flex-1 overflow-x-auto rounded-xl bg-panel px-4 py-3 text-[13px] leading-relaxed text-slate-100 code-plain">
                <code>{concept.code[l.id]}</code>
              </pre>
            </article>
          );
        })}
      </div>
    </div>
  );
}
