import { useState } from 'react';
import { Columns2 } from 'lucide-react';
import { COMPARISON_CONCEPTS, COMPARISON_LANGUAGES } from '../data/codeComparison';
import { routeToHash } from '../utils/routes';

/** 符號詳情視窗裡的「其他語言怎麼寫」；內容來自跨語言對照表 */
export function OtherLanguages({ topic, lineId }: { topic: string; lineId: string }) {
  const languages = COMPARISON_LANGUAGES.filter((l) => l.lineId !== lineId);
  const [languageId, setLanguageId] = useState(languages[0].id);
  const concept = COMPARISON_CONCEPTS.find((c) => c.id === topic);
  if (!concept) return null;

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4">
      <h3 className="flex items-center gap-1.5 text-xs font-bold text-slate-600">
        <Columns2 className="h-4 w-4 text-slate-500" />
        其他語言怎麼寫：{concept.title}
      </h3>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {languages.map((l) => (
          <button
            key={l.id}
            type="button"
            aria-pressed={l.id === languageId}
            onClick={() => setLanguageId(l.id)}
            className={`rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${
              l.id === languageId
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {l.label}
          </button>
        ))}
      </div>
      <pre
        tabIndex={0}
        className="font-code code-plain mt-3 overflow-x-auto rounded-xl bg-panel px-4 py-3 text-[13px] leading-relaxed text-slate-100"
      >
        <code>{concept.code[languageId]}</code>
      </pre>
      <a
        href={routeToHash({ view: { type: 'atlas', tab: 'compare', topic }, symbolId: null })}
        className="mt-3 inline-block text-xs font-bold text-indigo-700 hover:underline"
      >
        在跨語言對照表並排比較 →
      </a>
    </section>
  );
}
