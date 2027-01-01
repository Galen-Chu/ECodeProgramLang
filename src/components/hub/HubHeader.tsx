import { useEffect, useState } from 'react';
import { BarChart3, Columns2, Compass, Flame, FlaskConical, Landmark, TrainFront } from 'lucide-react';
import type { AtlasTab, LabTabId } from '../../utils/routes';
import { ThemeToggle } from '../ThemeToggle';

const now = () => new Date().toLocaleTimeString('zh-TW', { hour12: false });

/** 獨立成元件，每秒只重畫時鐘，不重畫整個首頁 */
function StationClock() {
  const [clock, setClock] = useState(now);
  useEffect(() => {
    const timer = window.setInterval(() => setClock(now()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  return clock;
}

interface HubHeaderProps {
  streakDays: number;
  level: number;
  onOpenProgress: () => void;
  onOpenLabs: (tab: LabTabId) => void;
  onOpenAtlas: (tab: AtlasTab) => void;
  onOpenTracks: () => void;
}

export function HubHeader({
  streakDays,
  level,
  onOpenProgress,
  onOpenLabs,
  onOpenAtlas,
  onOpenTracks,
}: HubHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white shadow-sm">
            <TrainFront className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded bg-slate-900 px-1.5 py-0.5 text-[11px] font-extrabold text-white">
                SL00
              </span>
              <h1 className="text-lg font-extrabold tracking-tight text-slate-900">
                SymboLine 符號車站
              </h1>
            </div>
            <p className="text-xs text-slate-500">
              哲學邏輯・數學語言・程式語言分級互動學習網
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <span className="font-code hidden rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-600 sm:inline-block">
            🕒 <StationClock />
          </span>
          <div className="flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs font-bold text-amber-800">
            <Flame className="h-3.5 w-3.5 text-amber-500" />
            {streakDays} 天
          </div>
          <ThemeToggle />
          <button
            type="button"
            onClick={onOpenTracks}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800 shadow-xs transition hover:bg-emerald-100"
          >
            <Compass className="h-4 w-4" />
            學習路徑
          </button>
          <button
            type="button"
            onClick={() => onOpenAtlas('spectrum')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 shadow-xs transition hover:bg-slate-50"
          >
            <Landmark className="h-4 w-4 text-indigo-600" />
            語言演化館
          </button>
          <button
            type="button"
            onClick={() => onOpenAtlas('compare')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 shadow-xs transition hover:bg-slate-50"
          >
            <Columns2 className="h-4 w-4 text-indigo-600" />
            跨語言對照
          </button>
          <button
            type="button"
            onClick={() => onOpenLabs('truth-table')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-800 shadow-xs transition hover:bg-indigo-100"
          >
            <FlaskConical className="h-4 w-4" />
            互動實驗室
          </button>
          <button
            type="button"
            onClick={onOpenProgress}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-slate-800"
          >
            <BarChart3 className="h-4 w-4" />
            我的進度 (Lv.{level})
          </button>
        </div>
      </div>
    </header>
  );
}
