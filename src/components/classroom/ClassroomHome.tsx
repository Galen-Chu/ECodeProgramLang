import { useMemo } from 'react';
import { ArrowRight } from 'lucide-react';
import { LINES } from '../../data';
import { LINE_HISTORY } from '../../data/lineage';
import { isLearned } from '../../hooks/useProgress';
import {
  LEVEL_META,
  type DifficultyLevel,
  type LineConfig,
  type ReadingPattern,
  type SymbolItem,
  type UserProgress,
} from '../../types/learning';
import { ACCENT_STYLES } from '../../utils/accent';
import type { ClassroomTab } from '../../utils/routes';
import { LineHistoryCard } from '../LineHistoryCard';
import { DailySymbolCard } from './DailySymbolCard';
import { LineRoadmap } from './LineRoadmap';

interface ClassroomHomeProps {
  line: LineConfig;
  symbols: SymbolItem[];
  patterns: ReadingPattern[];
  progress: UserProgress;
  doneCount: number;
  mistakeCount: number;
  onOpenLevel: (level: DifficultyLevel) => void;
  onSelectTab: (tab: ClassroomTab) => void;
  onSwitchLine: (lineId: string, tab?: ClassroomTab) => void;
  onSelectSymbol: (sym: SymbolItem) => void;
  onPractice: (id: string) => void;
}

function LevelMap({
  line,
  symbols,
  progress,
}: Pick<ClassroomHomeProps, 'line' | 'symbols' | 'progress'>) {
  const accent = ACCENT_STYLES[line.accent];
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
      <h3 className="text-base font-extrabold text-slate-900">
        本線分級學習地圖
      </h3>
      <p className="mt-1 text-xs text-slate-500">
        建議依序從入門 L1 建立直覺，再往進階 L2 與專業 L3 推進。
      </p>

      <div className="mt-4 space-y-3.5">
        {(['L1', 'L2', 'L3'] as DifficultyLevel[]).map((lvl) => {
          const lvlSyms = symbols.filter((s) => s.level === lvl);
          if (lvlSyms.length === 0) return null;
          const lvlDone = lvlSyms.filter((s) => isLearned(progress, s.id)).length;
          const pct = Math.round((lvlDone / lvlSyms.length) * 100);
          return (
            <div key={lvl} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-800">
                  {LEVEL_META[lvl].label}
                </span>
                <span className="font-semibold text-slate-500">
                  {lvlDone} / {lvlSyms.length} ({pct}%)
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full transition-all ${accent.bar}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function SiblingLines({ line, onSwitchLine }: Pick<ClassroomHomeProps, 'line' | 'onSwitchLine'>) {
  const siblingLines = LINES.filter((l) => l.platformId === line.platformId && l.id !== line.id);
  if (siblingLines.length === 0) return null;
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="mb-3 text-xs font-bold tracking-wide text-slate-500 uppercase">
        同月台快速轉乘
      </div>
      <div className="flex flex-wrap gap-2">
        {siblingLines.map((sib) => {
          const sibAccent = ACCENT_STYLES[sib.accent];
          return (
            <button
              key={sib.id}
              type="button"
              onClick={() => onSwitchLine(sib.id, 'symbols')}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 transition hover:bg-white hover:shadow-xs"
            >
              <span
                className={`rounded px-1.5 py-0.5 text-[10px] font-extrabold ${sibAccent.badge}`}
              >
                {sib.code}
              </span>
              <span>{sib.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function ClassroomHome({
  line,
  symbols,
  patterns,
  progress,
  doneCount,
  mistakeCount,
  onOpenLevel,
  onSelectTab,
  onSwitchLine,
  onSelectSymbol,
  onPractice,
}: ClassroomHomeProps) {
  const accent = ACCENT_STYLES[line.accent];
  const lineHistory = LINE_HISTORY[line.id];

  const dailySymbol = useMemo(() => {
    if (symbols.length === 0) return null;
    const dayIndex = new Date().getDate();
    return symbols[dayIndex % symbols.length];
  }, [symbols]);

  return (
    <div className="space-y-6">
      {/* Mascot Welcome Banner */}
      <section
        className={`rounded-3xl border p-6 sm:p-7 ${accent.softBg} ${accent.softBorder}`}
      >
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div className="flex items-start gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white text-3xl shadow-sm ring-1 ring-slate-200">
              {line.mascot.emoji}
            </div>
            <div>
              <div className={`text-xs font-extrabold ${accent.text}`}>
                領航員・{line.mascot.name}
              </div>
              <h2 className="mt-0.5 text-xl font-extrabold text-slate-900">
                歡迎搭乘 {line.code} {line.name}
              </h2>
              <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-700">
                「{line.mascot.greeting}」
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onSelectTab('symbols')}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold shadow-xs transition ${accent.solidBg}`}
            >
              打開符號總表
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onSelectTab('quiz')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-800 shadow-xs transition hover:bg-slate-50"
            >
              我會了，直接測驗
            </button>
          </div>
        </div>
      </section>

      <LineRoadmap
        line={line}
        symbols={symbols}
        patterns={patterns}
        progress={progress}
        doneCount={doneCount}
        mistakeCount={mistakeCount}
        onOpenLevel={onOpenLevel}
        onSelectTab={onSelectTab}
        onSwitchLine={onSwitchLine}
      />

      {lineHistory && <LineHistoryCard history={lineHistory} accent={line.accent} />}

      <div className="grid gap-5 lg:grid-cols-2">
        {dailySymbol && (
          <DailySymbolCard
            symbol={dailySymbol}
            accent={line.accent}
            onSelectSymbol={onSelectSymbol}
            onPractice={onPractice}
          />
        )}
        <LevelMap line={line} symbols={symbols} progress={progress} />
      </div>

      <SiblingLines line={line} onSwitchLine={onSwitchLine} />
    </div>
  );
}
