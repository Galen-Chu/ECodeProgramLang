import { BookOpen, FlaskConical, Gamepad2, Grid2x2, Home, Layers, TrainFront } from 'lucide-react';
import type { LineConfig } from '../../types/learning';
import { ACCENT_STYLES } from '../../utils/accent';
import type { ClassroomTab } from '../../utils/routes';
import { LAB_LABEL, PLATFORM_LABS } from './platformLab';

interface ClassroomHeaderProps {
  line: LineConfig;
  tab: ClassroomTab;
  symbolCount: number;
  patternCount: number;
  doneCount: number;
  mistakeCount: number;
  onSelectTab: (tab: ClassroomTab) => void;
  onBackToHub: () => void;
}

export function ClassroomHeader({
  line,
  tab,
  symbolCount,
  patternCount,
  doneCount,
  mistakeCount,
  onSelectTab,
  onBackToHub,
}: ClassroomHeaderProps) {
  const accent = ACCENT_STYLES[line.accent];
  const labs = PLATFORM_LABS[line.platformId];
  const tabs: { id: ClassroomTab; label: string; icon: typeof Home; badge?: number }[] = [
    { id: 'home', label: '首頁導覽', icon: Home },
    { id: 'symbols', label: '符號總表', icon: Grid2x2, badge: symbolCount },
    { id: 'flashcards', label: '字卡練習', icon: Layers },
    { id: 'patterns', label: '句型拆解', icon: BookOpen, badge: patternCount },
    {
      id: 'quiz',
      label: '測驗與錯題',
      icon: Gamepad2,
      badge: mistakeCount > 0 ? mistakeCount : undefined,
    },
    { id: 'lab', label: labs.length > 1 ? '互動實驗室' : LAB_LABEL[labs[0]], icon: FlaskConical },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onBackToHub}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-slate-100"
            >
              <TrainFront className="h-3.5 w-3.5" />
              返回車站
            </button>
            <span
              className={`rounded-lg px-2 py-1 text-xs font-extrabold ${accent.badge}`}
            >
              {line.code}
            </span>
            {line.yearBadge && (
              <span className="hidden rounded-lg bg-slate-100 px-2 py-1 text-xs font-bold text-slate-600 sm:inline-block">
                {line.yearBadge}
              </span>
            )}
            <h1 className="text-base font-extrabold text-slate-900 sm:text-lg">
              {line.name}
            </h1>
          </div>

          <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
            <span>
              路線進度：{doneCount}/{symbolCount}
            </span>
            {mistakeCount > 0 && (
              <span className="rounded-full bg-rose-100 px-2 py-0.5 text-rose-700">
                👾 {mistakeCount}
              </span>
            )}
          </div>
        </div>

        {/* Navigation Pills */}
        <nav className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                aria-current={active ? 'page' : undefined}
              onClick={() => onSelectTab(t.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                  active
                    ? accent.pillActive
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{t.label}</span>
                {t.badge !== undefined && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                      active
                        ? 'bg-white text-slate-700'
                        : t.id === 'quiz'
                          ? 'bg-rose-600 text-white'
                          : 'bg-white text-slate-500'
                    }`}
                  >
                    {t.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
