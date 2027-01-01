import { Suspense, lazy, useMemo } from 'react';
import { ArrowRight, Repeat } from 'lucide-react';
import { knownSymbolIds, linesOfSymbols, useBackgroundCurriculum } from '../../data';
import { getDueReviewIds } from '../../hooks/useProgress';
import type { SymbolItem, UserProgress } from '../../types/learning';

// KaTeX 隨這個元件載入，首頁不必先下載
const SymbolDisplay = lazy(() => import('../SymbolDisplay').then((m) => ({ default: m.SymbolDisplay })));

interface DueReviewProps {
  progress: UserProgress;
  onOpenReview: () => void;
  onSelectSymbol: (sym: SymbolItem) => void;
}

/** 今日複習（間隔重複排程：答對間隔倍增、答錯歸零重練）；沒有到期的符號就不顯示 */
export function DueReview({ progress, onOpenReview, onSelectSymbol }: DueReviewProps) {
  const dueIds = useMemo(() => knownSymbolIds(getDueReviewIds(progress)), [progress]);
  const shownDueIds = dueIds.slice(0, 12);
  const { data: dueCurriculum } = useBackgroundCurriculum(linesOfSymbols(shownDueIds));
  const dueReviewSymbols = shownDueIds
    .map((id) => dueCurriculum?.symbolMap[id])
    .filter((s): s is SymbolItem => Boolean(s));

  if (dueIds.length === 0) return null;

  return (
    <section
      className="rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-50 to-white p-4 shadow-xs sm:p-5"
      aria-label="今日複習"
    >
      <div className="flex flex-wrap items-center gap-2">
        <Repeat className="h-5 w-5 text-amber-600" aria-hidden="true" />
        <h2 className="text-sm font-extrabold text-slate-900">
          今日複習：{dueIds.length} 個符號到期
        </h2>
        <span className="text-xs text-slate-500">
          測驗答對就拉長間隔，答錯今天再考一次；也可以先點符號溫習
        </span>
        <button
          type="button"
          onClick={onOpenReview}
          className="inline-flex items-center gap-1.5 rounded-xl bg-amber-700 px-4 py-2 text-xs font-bold text-white transition hover:bg-amber-800 sm:ml-auto"
        >
          開始複習
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {dueReviewSymbols.map((sym) => (
          <button
            key={sym.id}
            type="button"
            onClick={() => onSelectSymbol(sym)}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-xs transition hover:-translate-y-0.5 hover:border-amber-300 hover:shadow"
          >
            <Suspense fallback={null}>
              <SymbolDisplay
                value={sym.symbol}
                latex={sym.latex}
                svgKey={sym.svgKey}
                renderMode={sym.renderMode}
                size="sm"
              />
            </Suspense>
            <span className="max-w-36 truncate text-xs font-semibold text-slate-600">
              {sym.nameZh}
            </span>
          </button>
        ))}
        {dueIds.length > shownDueIds.length && (
          <span className="self-center text-xs font-semibold text-slate-600">
            另有 {dueIds.length - shownDueIds.length} 個
          </span>
        )}
      </div>
    </section>
  );
}
