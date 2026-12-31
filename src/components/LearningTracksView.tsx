import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Compass,
  Play,
  Target,
  TrainFront,
  Users,
} from 'lucide-react';
import {
  LEARNING_TRACKS,
  LINES,
  LINE_MAP,
  getLineDepthBadge,
  getLineSymbolRefs,
} from '../data';
import type { UserProgress } from '../types/learning';
import { ACCENT_STYLES } from '../utils/accent';

interface LearningTracksViewProps {
  progress: UserProgress;
  onBackToHub: () => void;
  onSelectLine: (lineId: string) => void;
}

export function LearningTracksView({
  progress,
  onBackToHub,
  onSelectLine,
}: LearningTracksViewProps) {
  const isSymbolDone = (id: string) =>
    progress.masteredIds.includes(id) || progress.memorizedIds.includes(id);

  return (
    <div className="min-h-screen bg-slate-50 pb-16">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onBackToHub}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
            >
              <TrainFront className="h-3.5 w-3.5" />
              返回車站
            </button>
            <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2 py-1 text-xs font-extrabold text-white">
              <Compass className="h-3.5 w-3.5" />
              TRACKS
            </span>
            <h1 className="text-base font-extrabold text-slate-900 sm:text-lg">
              主題修課學習路徑地圖
            </h1>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 pt-6 sm:px-6">
        {/* Hero */}
        <section className="rounded-3xl bg-slate-900 p-6 text-white shadow-md sm:p-7">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-emerald-200">
            <Target className="h-3.5 w-3.5" />
            {LINES.length} 條路線不知道從哪裡開始？依目標挑選你的專屬修課路線！
          </div>
          <h2 className="mt-2.5 text-2xl font-extrabold">
            {LEARNING_TRACKS.length} 條跨月台精選學習路徑（自動追蹤進度與下一站）
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-300">
            每條路徑都依「先修地基 → 核心工具 → 進階實戰」串聯好跨月台順序，點進任一教室還能看到該線專屬的闖關步驟與前置建議。
          </p>
        </section>

        {/* Track Cards */}
        <div className="grid gap-5">
          {LEARNING_TRACKS.map((track) => {
            const accent = ACCENT_STYLES[track.accent];
            const stations = track.lineIds
              .map((id) => LINE_MAP[id])
              .filter(Boolean);

            let totalSyms = 0;
            let doneSyms = 0;
            let nextLineId = stations[0]?.id;

            const stationStats = stations.map((line) => {
              const syms = getLineSymbolRefs(line.id);
              const done = syms.filter((s) => isSymbolDone(s.id)).length;
              totalSyms += syms.length;
              doneSyms += done;
              const completed = syms.length > 0 && done === syms.length;
              return { line, total: syms.length, done, completed };
            });

            const firstUnfinished = stationStats.find((st) => !st.completed);
            if (firstUnfinished) nextLineId = firstUnfinished.line.id;

            const pct =
              totalSyms > 0 ? Math.round((doneSyms / totalSyms) * 100) : 0;

            return (
              <article
                key={track.id}
                className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6"
              >
                <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-2xl">{track.emoji}</span>
                      <h3 className="text-lg font-extrabold text-slate-900">
                        {track.title}
                      </h3>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold ${accent.softBg} ${accent.text}`}
                      >
                        {stations.length} 站・{pct}% 完成
                      </span>
                    </div>
                    <p className="text-sm font-medium text-slate-700">
                      {track.subtitle}
                    </p>
                    <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3.5 w-3.5 text-slate-400" />
                        適合：{track.audience}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-slate-400" />
                        {track.estimatedHours}
                      </span>
                    </div>
                  </div>

                  {nextLineId && (
                    <button
                      type="button"
                      onClick={() => onSelectLine(nextLineId)}
                      className={`inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold shadow-xs transition ${accent.solidBg}`}
                    >
                      <Play className="h-3.5 w-3.5" />
                      {doneSyms === 0 ? '從第 1 站開始' : '繼續建議下一站'}
                    </button>
                  )}
                </div>

                {/* Progress Bar */}
                <div className="mt-4 space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-bold text-slate-500">
                    <span>學習成果：{track.outcome}</span>
                    <span>
                      {doneSyms} / {totalSyms} 符號
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all ${accent.bar}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                {/* Station Stops Stepper */}
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  {stationStats.map((st, idx) => {
                    const isNext = st.line.id === nextLineId && !st.completed;
                    const depth = getLineDepthBadge(st.total);
                    return (
                      <div key={st.line.id} className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onSelectLine(st.line.id)}
                          className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-bold transition hover:-translate-y-0.5 hover:shadow-xs ${
                            st.completed
                              ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                              : isNext
                                ? `border-2 ${accent.softBorder} ${accent.softBg} ${accent.text} shadow-2xs`
                                : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-white'
                          }`}
                        >
                          {st.completed ? (
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                          ) : (
                            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-white text-[10px] font-extrabold text-slate-600 ring-1 ring-slate-300">
                              {idx + 1}
                            </span>
                          )}
                          <span className="font-code text-[11px] opacity-75">
                            {st.line.code}
                          </span>
                          <span>{st.line.name}</span>
                          <span className="text-[10px] opacity-70">
                            ({st.done}/{st.total})
                          </span>
                          <span
                            className={`hidden rounded border px-1 py-0.5 text-[9px] font-semibold sm:inline ${depth.badgeClass}`}
                          >
                            {depth.label}
                          </span>
                        </button>
                        {idx < stationStats.length - 1 && (
                          <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-300" />
                        )}
                      </div>
                    );
                  })}
                </div>
              </article>
            );
          })}
        </div>
      </main>
    </div>
  );
}
