import { Award, Sparkles } from 'lucide-react';
import { LINES, PLATFORMS, TOTAL_SYMBOLS } from '../../data';
import { getLevelInfo } from '../../hooks/useProgress';
import type { SymbolItem, UserProgress } from '../../types/learning';
import type { ClassroomTab } from '../../utils/routes';
import { GlobalSearch } from './GlobalSearch';

interface HubHeroProps {
  progress: UserProgress;
  onSelectSymbol: (sym: SymbolItem) => void;
  onSelectLine: (lineId: string, tab?: ClassroomTab) => void;
}

/** 站名說明、全站搜尋與學習概況 */
export function HubHero({ progress, onSelectSymbol, onSelectLine }: HubHeroProps) {
  const levelInfo = getLevelInfo(progress.xp);
  const totalMastered = new Set([...progress.masteredIds, ...progress.memorizedIds]).size;

  return (
    <section className="relative rounded-3xl bg-panel px-6 py-8 text-white shadow-lg sm:px-8">
      {/* 只裁切光暈；搜尋結果要能超出橫幅 */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl">
        <div className="absolute -top-16 -right-16 h-64 w-64 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="absolute -bottom-20 left-1/3 h-56 w-56 rounded-full bg-emerald-500/15 blur-3xl" />
      </div>

      <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-glow/10 px-3 py-1 text-xs font-semibold text-indigo-200 ring-1 ring-glow/15">
            <Sparkles className="h-3.5 w-3.5" />
            {PLATFORMS.length} 大月台・{LINES.length} 條路線・{TOTAL_SYMBOLS} 個核心符號（L1 入門 → L3 專業）
          </div>
          <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            像學外語一樣，從符號、讀法到句型讀懂形式語言
          </h2>
          <p className="text-sm leading-relaxed text-slate-300">
            點擊任一月台路線進入教室，練習符號總表、翻閱字卡、拆解複雜公式句型，並透過測驗與錯題怪獸強化記憶。
          </p>

          <GlobalSearch onSelectSymbol={onSelectSymbol} onSelectLine={onSelectLine} />
        </div>

        {/* Quick Progress Card */}
        <div className="grid shrink-0 grid-cols-3 gap-3 rounded-2xl bg-glow/10 p-4 ring-1 ring-glow/15 lg:w-72 lg:grid-cols-1">
          <div className="flex flex-col gap-1 lg:flex-row lg:items-center lg:justify-between">
            <span className="text-xs text-slate-300">目前稱號</span>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-300">
              <Award className="h-3.5 w-3.5" />
              Lv.{levelInfo.level} {levelInfo.title}
            </span>
          </div>
          <div className="flex flex-col gap-1 lg:flex-row lg:items-center lg:justify-between">
            <span className="text-xs text-slate-300">已掌握符號</span>
            <span className="text-sm font-extrabold text-emerald-300">
              {totalMastered} / {TOTAL_SYMBOLS}
            </span>
          </div>
          <div className="flex flex-col gap-1 lg:flex-row lg:items-center lg:justify-between">
            <span className="text-xs text-slate-300">錯題怪獸</span>
            <span className="text-sm font-extrabold text-rose-300">
              👾 {progress.mistakeIds.length} 題
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
