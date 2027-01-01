import { useState } from 'react';
import { BookOpenCheck, CheckCircle2, Lightbulb, PencilLine } from 'lucide-react';
import {
  LEVEL_META,
  type DifficultyLevel,
  type LineConfig,
  type ReadingPattern,
  type UserProgress,
} from '../types/learning';
import { ACCENT_STYLES } from '../utils/accent';
import { PatternPractice } from './PatternPractice';
import { SymbolDisplay } from './SymbolDisplay';

interface ReadingGuideViewProps {
  line: LineConfig;
  patterns: ReadingPattern[];
  progress: UserProgress;
  onToggleRead: (patternId: string) => void;
}

export function ReadingGuideView({
  line,
  patterns,
  progress,
  onToggleRead,
}: ReadingGuideViewProps) {
  const [levelFilter, setLevelFilter] = useState<'ALL' | DifficultyLevel>('ALL');
  const [practicing, setPracticing] = useState(false);
  const accent = ACCENT_STYLES[line.accent];

  const filtered =
    levelFilter === 'ALL'
      ? patterns
      : patterns.filter((p) => p.level === levelFilter);

  if (practicing) {
    return (
      <PatternPractice
        line={line}
        patterns={patterns}
        progress={progress}
        onToggleRead={onToggleRead}
        onClose={() => setPracticing(false)}
      />
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div>
          <h3 className="text-base font-extrabold text-slate-900">
            公式與語法「整句閱讀拆解」
          </h3>
          <p className="text-xs text-slate-500">
            像讀自然語言文法一樣，把一長串形式符號逐塊拆成白話文。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(['ALL', 'L1', 'L2', 'L3'] as const).map((lvl) => {
            const count =
              lvl === 'ALL'
                ? patterns.length
                : patterns.filter((p) => p.level === lvl).length;
            if (lvl !== 'ALL' && count === 0) return null;
            return (
              <button
                key={lvl}
                type="button"
                aria-pressed={levelFilter === lvl}
                onClick={() => setLevelFilter(lvl)}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                  levelFilter === lvl
                    ? accent.pillActive
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {lvl === 'ALL' ? '全部' : LEVEL_META[lvl].shortLabel} ({count})
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setPracticing(true)}
          className={`inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-bold sm:w-auto ${accent.solidBg}`}
        >
          <PencilLine className="h-4 w-4" />
          句型練習
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-12 text-center text-sm text-slate-500">
          此級別尚無句型拆解範例。
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((pat) => {
            const isRead = progress.readPatternIds.includes(pat.id);
            return (
              <article
                key={pat.id}
                className={`rounded-2xl border bg-white p-5 shadow-xs transition sm:p-6 ${
                  isRead ? 'border-emerald-300 bg-emerald-50/15' : 'border-slate-200'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="mb-1.5 flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-md border px-2 py-0.5 text-xs font-bold ${LEVEL_META[pat.level].badgeClass}`}
                      >
                        {LEVEL_META[pat.level].label}
                      </span>
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
                        {pat.category}
                      </span>
                    </div>
                    <h4 className="text-lg font-extrabold text-slate-900">
                      {pat.title}
                    </h4>
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleRead(pat.id)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                      isRead
                        ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                        : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {isRead ? (
                      <>
                        <CheckCircle2 className="h-4 w-4" />
                        已讀通 (+15 XP)
                      </>
                    ) : (
                      <>
                        <BookOpenCheck className="h-4 w-4" />
                        標記讀過
                      </>
                    )}
                  </button>
                </div>

                {/* Main Expression */}
                <div
                  className={`mt-4 ${
                    pat.renderMode === 'katex'
                      ? 'rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 text-center'
                      : ''
                  }`}
                >
                  <SymbolDisplay
                    value={pat.expr}
                    latex={pat.renderMode === 'katex' ? pat.expr : undefined}
                    renderMode={pat.renderMode}
                    size="block"
                  />
                </div>

                {/* Natural Chinese Translation */}
                <div className="mt-4 rounded-xl bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-800 ring-1 ring-slate-200/80">
                  🗣️ 白話整句讀法：{pat.readingZh}
                </div>

                {/* Token-by-token breakdown */}
                <div className="mt-4">
                  <div className="mb-2 text-xs font-bold tracking-wide text-slate-500 uppercase">
                    逐塊結構拆解
                  </div>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {pat.tokens.map((tok, i) => (
                      <div
                        key={i}
                        className="flex flex-col gap-1 rounded-xl border border-slate-200 bg-white p-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded-md bg-slate-100 px-2 py-1 text-slate-900">
                            <SymbolDisplay
                              value={tok.part}
                              latex={tok.renderMode === 'katex' ? tok.part : undefined}
                              renderMode={tok.renderMode ?? pat.renderMode}
                              size="sm"
                            />
                          </span>
                          <span
                            className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${accent.softBg} ${accent.text}`}
                          >
                            {tok.role}
                          </span>
                        </div>
                        <p className="text-xs leading-relaxed text-slate-600">
                          {tok.meaning}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Tip */}
                <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs text-amber-900">
                  <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                  <span>{pat.tip}</span>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
