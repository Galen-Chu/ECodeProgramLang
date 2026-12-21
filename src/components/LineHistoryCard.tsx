import { Compass, GitBranch, History, Sparkles } from 'lucide-react';
import type { AccentTheme, LineHistory } from '../types/learning';
import { ACCENT_STYLES } from '../utils/accent';

interface LineHistoryCardProps {
  history: LineHistory;
  accent: AccentTheme;
}

export function LineHistoryCard({ history, accent }: LineHistoryCardProps) {
  const styles = ACCENT_STYLES[accent];

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3.5">
        <div className="flex items-center gap-2">
          <span
            className={`inline-flex h-8 w-8 items-center justify-center rounded-xl ${styles.softBg} ${styles.text}`}
          >
            <History className="h-4 w-4" />
          </span>
          <div>
            <h3 className="text-base font-extrabold text-slate-900">
              演化檔案卡：為何誕生與符號差異由來
            </h3>
            <p className="text-xs text-slate-500">
              {history.year}・{history.creators}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {history.ancestors.map((anc) => (
            <span
              key={anc}
              className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-700"
            >
              <GitBranch className="h-3 w-3 text-slate-400" />
              承襲：{anc}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <div className="rounded-xl bg-slate-50 p-4 ring-1 ring-slate-200/70">
          <div className="mb-1.5 text-xs font-extrabold text-slate-500 uppercase">
            當時的痛點與發明需求
          </div>
          <p className="text-sm leading-relaxed text-slate-700">{history.motive}</p>
        </div>

        <div className={`rounded-xl p-4 ring-1 ${styles.softBg} ${styles.softBorder}`}>
          <div className={`mb-1.5 text-xs font-extrabold uppercase ${styles.text}`}>
            符號為何產生差異化
          </div>
          <p className="text-sm leading-relaxed text-slate-800">
            {history.symbolEvolution}
          </p>
        </div>
      </div>

      {(history.crossInfluences || history.crossPlatformLink) && (
        <div className="mt-3.5 flex flex-wrap items-center gap-2 text-xs">
          {history.crossInfluences?.map((inf) => (
            <span
              key={inf}
              className="inline-flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 font-semibold text-amber-900"
            >
              <Sparkles className="h-3 w-3 text-amber-600" />
              跨系吸收：{inf}
            </span>
          ))}
          {history.crossPlatformLink && (
            <span className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 font-semibold text-indigo-900">
              <Compass className="h-3 w-3 text-indigo-600" />
              {history.crossPlatformLink}
            </span>
          )}
        </div>
      )}
    </section>
  );
}
