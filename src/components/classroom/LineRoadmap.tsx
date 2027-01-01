import { CheckCircle2, Compass, Target } from 'lucide-react';
import { LINE_MAP, LINE_PREREQUISITES, getLineDepthBadge } from '../../data';
import { isLearned } from '../../hooks/useProgress';
import type {
  DifficultyLevel,
  LineConfig,
  ReadingPattern,
  SymbolItem,
  UserProgress,
} from '../../types/learning';
import { ACCENT_STYLES } from '../../utils/accent';
import type { ClassroomTab } from '../../utils/routes';

interface LineRoadmapProps {
  line: LineConfig;
  symbols: SymbolItem[];
  patterns: ReadingPattern[];
  progress: UserProgress;
  doneCount: number;
  mistakeCount: number;
  onOpenLevel: (level: DifficultyLevel) => void;
  onSelectTab: (tab: ClassroomTab) => void;
  onSwitchLine: (lineId: string) => void;
}

interface RoadmapStep {
  title: string;
  statusText: string;
  done: boolean;
  action: () => void;
  cta: string;
}

/** 依序完成的步驟；這條線沒有的級別或句型不列出 */
export function LineRoadmap({
  line,
  symbols,
  patterns,
  progress,
  doneCount,
  mistakeCount,
  onOpenLevel,
  onSelectTab,
  onSwitchLine,
}: LineRoadmapProps) {
  const accent = ACCENT_STYLES[line.accent];
  const depthBadge = getLineDepthBadge(symbols.length);
  const prereqLines = (LINE_PREREQUISITES[line.id] ?? [])
    .map((id) => LINE_MAP[id])
    .filter(Boolean);

  const levelStep = (level: DifficultyLevel, title: string): RoadmapStep[] => {
    const own = symbols.filter((s) => s.level === level);
    if (own.length === 0) return [];
    const done = own.filter((s) => isLearned(progress, s.id)).length;
    return [
      {
        title,
        statusText: `${done}/${own.length}`,
        done: done === own.length,
        action: () => onOpenLevel(level),
        cta: `前往 ${level}`,
      },
    ];
  };
  const readCount = patterns.filter((p) => progress.readPatternIds.includes(p.id)).length;
  const patternStep: RoadmapStep = {
    title: '完成整句句型拆解實戰',
    statusText: `${readCount}/${patterns.length}`,
    done: readCount === patterns.length,
    action: () => onSelectTab('patterns'),
    cta: '看拆解',
  };
  const roadmapSteps: RoadmapStep[] = [
    ...levelStep('L1', '掌握 L1 入門基礎符號'),
    ...levelStep('L2', '進階 L2 核心符號'),
    ...(patterns.length > 0 ? [patternStep] : []),
    ...levelStep('L3', '挑戰 L3 專業進階符號'),
    {
      title: '字卡複習並通過路線測驗',
      statusText:
        mistakeCount > 0 ? `待消滅 ${mistakeCount} 錯題` : `${doneCount}/${symbols.length}`,
      done: symbols.length > 0 && doneCount === symbols.length && mistakeCount === 0,
      action: () => onSelectTab('quiz'),
      cta: '去測驗',
    },
  ];

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
        <div className="flex items-center gap-2">
          <Target className={`h-5 w-5 ${accent.text}`} />
          <h3 className="text-base font-extrabold text-slate-900">
            本線闖關學習路徑（依序完成即達精熟）
          </h3>
          <span
            className={`rounded-md border px-2 py-0.5 text-[11px] font-bold ${depthBadge.badgeClass}`}
          >
            {depthBadge.label}（{symbols.length} 符號・{patterns.length} 拆解）
          </span>
        </div>

        {prereqLines.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="inline-flex items-center gap-1 font-bold text-slate-500">
              <Compass className="h-3.5 w-3.5" />
              建議先修：
            </span>
            {prereqLines.map((pre) => (
              <button
                key={pre.id}
                type="button"
                onClick={() => onSwitchLine(pre.id)}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-bold text-slate-700 transition hover:border-slate-400 hover:bg-white"
              >
                {pre.code} {pre.name.split(' ')[0]}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
        {roadmapSteps.map((step, idx) => (
          <button
            key={step.title}
            type="button"
            onClick={step.action}
            className={`flex flex-col justify-between rounded-xl border p-3.5 text-left transition hover:-translate-y-0.5 hover:shadow-xs ${
              step.done
                ? 'border-emerald-300 bg-emerald-50/60'
                : 'border-slate-200 bg-slate-50/70 hover:border-slate-400 hover:bg-white'
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-1">
                <span className="text-[11px] font-extrabold text-slate-500">
                  STEP {idx + 1}
                </span>
                {step.done ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                ) : (
                  <span className="rounded bg-white px-1.5 py-0.5 text-[10px] font-bold text-slate-600 ring-1 ring-slate-200">
                    {step.statusText}
                  </span>
                )}
              </div>
              <div className="mt-1.5 text-xs font-extrabold text-slate-900">
                {step.title}
              </div>
            </div>
            <div className={`mt-2.5 text-[11px] font-bold ${accent.text}`}>
              {step.done ? '已完成・可複習 →' : `${step.cta} →`}
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
