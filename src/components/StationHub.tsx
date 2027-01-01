import { ArrowRight, Landmark } from 'lucide-react';
import { PLATFORMS } from '../data';
import { getLevelInfo } from '../hooks/useProgress';
import { LEVEL_META, type SymbolItem, type UserProgress } from '../types/learning';
import type { AtlasTab, ClassroomTab, LabTabId } from '../utils/routes';
import { BroadcastTicker } from './hub/BroadcastTicker';
import { DueReview } from './hub/DueReview';
import { HubHeader } from './hub/HubHeader';
import { HubHero } from './hub/HubHero';
import { LabStrip } from './hub/LabStrip';
import { PlatformNav } from './hub/PlatformNav';
import { PlatformSection } from './hub/PlatformSection';
import { TrackStrip } from './hub/TrackStrip';

interface StationHubProps {
  progress: UserProgress;
  onSelectLine: (lineId: string, tab?: ClassroomTab) => void;
  onOpenProgress: () => void;
  onOpenReview: () => void;
  onOpenLabs: (tab: LabTabId) => void;
  onOpenAtlas: (tab: AtlasTab) => void;
  onOpenTracks: () => void;
  onSelectGlobalSymbol: (sym: SymbolItem) => void;
}

export function StationHub({
  progress,
  onSelectLine,
  onOpenProgress,
  onOpenReview,
  onOpenLabs,
  onOpenAtlas,
  onOpenTracks,
  onSelectGlobalSymbol,
}: StationHubProps) {
  return (
    <div className="min-h-screen bg-slate-50 pb-16">
      <HubHeader
        streakDays={progress.streakDays}
        level={getLevelInfo(progress.xp).level}
        onOpenProgress={onOpenProgress}
        onOpenLabs={onOpenLabs}
        onOpenAtlas={onOpenAtlas}
        onOpenTracks={onOpenTracks}
      />

      <main className="mx-auto max-w-6xl space-y-8 px-4 pt-7 sm:px-6">
        <DueReview
          progress={progress}
          onOpenReview={onOpenReview}
          onSelectSymbol={onSelectGlobalSymbol}
        />
        <HubHero
          progress={progress}
          onSelectSymbol={onSelectGlobalSymbol}
          onSelectLine={onSelectLine}
        />
        <PlatformNav />
        <TrackStrip progress={progress} onOpenTracks={onOpenTracks} />
        <LabStrip onOpenLabs={onOpenLabs} />

        {/* Level Legend */}
        <section className="grid gap-3 sm:grid-cols-3">
          {(['L1', 'L2', 'L3'] as const).map((lvl) => (
            <div
              key={lvl}
              className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-xs"
            >
              <span
                className={`mt-0.5 shrink-0 rounded-lg border px-2 py-0.5 text-xs font-extrabold ${LEVEL_META[lvl].badgeClass}`}
              >
                {lvl}
              </span>
              <div>
                <div className="text-xs font-bold text-slate-900">
                  {LEVEL_META[lvl].label}
                </div>
                <div className="text-xs text-slate-500">{LEVEL_META[lvl].desc}</div>
              </div>
            </div>
          ))}
        </section>

        <div className="space-y-9">
          {PLATFORMS.map((platform) => (
            <PlatformSection
              key={platform.id}
              platform={platform}
              progress={progress}
              onSelectLine={onSelectLine}
              onOpenAtlas={onOpenAtlas}
            />
          ))}
        </div>

        {/* Language Evolution Atlas Callout */}
        <section className="flex flex-col justify-between gap-4 rounded-3xl border border-indigo-200 bg-gradient-to-r from-indigo-50 via-white to-sky-50 p-6 shadow-xs sm:flex-row sm:items-center">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-indigo-700">
              <Landmark className="h-4 w-4" />
              人類語言總圖譜：非形式語言 ↔ 形式語言演化史
            </div>
            <h3 className="text-lg font-extrabold text-slate-900">
              想了解本站 1～6 番線背後的語言演化觀？
            </h3>
            <p className="text-xs leading-relaxed text-slate-600">
              探索自然語言（語系×類型×文字）如何分化出哲學邏輯、數學、程式、標記、半形式記譜（五線譜／IPA／拉邦舞譜）與人工語言（世界語／邏輯語／道本語）。
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenAtlas('spectrum')}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-3 text-xs font-bold text-white shadow-sm transition hover:bg-indigo-700"
          >
            參觀語言演化總覽館
            <ArrowRight className="h-4 w-4" />
          </button>
        </section>
      </main>

      <BroadcastTicker />
    </div>
  );
}
