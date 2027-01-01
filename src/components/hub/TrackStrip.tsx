import { useMemo } from 'react';
import { ArrowRight, Compass } from 'lucide-react';
import { LEARNING_TRACKS, getLineSymbolRefs } from '../../data';
import type { UserProgress } from '../../types/learning';
import { ACCENT_STYLES } from '../../utils/accent';

const FEATURED_TRACK_COUNT = 6;

interface TrackStripProps {
  progress: UserProgress;
  onOpenTracks: () => void;
}

export function TrackStrip({ progress, onOpenTracks }: TrackStripProps) {
  // 首頁只列幾條路徑，已經開始的排前面；完整清單在路徑頁
  const featuredTracks = useMemo(() => {
    const learned = new Set([...progress.masteredIds, ...progress.memorizedIds]);
    const isStarted = (lineIds: string[]) =>
      lineIds.some((id) => getLineSymbolRefs(id).some((s) => learned.has(s.id)));
    const started = LEARNING_TRACKS.filter((t) => isStarted(t.lineIds));
    return [...new Set([...started, ...LEARNING_TRACKS])].slice(0, FEATURED_TRACK_COUNT);
  }, [progress.masteredIds, progress.memorizedIds]);

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-sm font-extrabold tracking-wide text-slate-700 uppercase">
          <Compass className="h-4 w-4 text-emerald-600" />
          不知道從哪站開始？先走一條主題學習路徑
        </h2>
        <button
          type="button"
          onClick={onOpenTracks}
          className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:text-emerald-900"
        >
          查看全部 {LEARNING_TRACKS.length} 條路徑與進度
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {featuredTracks.map((track) => {
          const tAccent = ACCENT_STYLES[track.accent];
          return (
            <button
              key={track.id}
              type="button"
              onClick={onOpenTracks}
              className={`group flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-xs transition hover:-translate-y-0.5 hover:shadow-md ${tAccent.hoverBorder}`}
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-xl">
                {track.emoji}
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="truncate text-sm font-extrabold text-slate-900">
                    {track.title}
                  </span>
                </div>
                <p className="mt-0.5 line-clamp-2 text-xs text-slate-600">
                  {track.subtitle}
                </p>
                <div className="mt-1.5 text-[11px] font-bold text-slate-500">
                  共 {track.lineIds.length} 站・{track.estimatedHours}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
