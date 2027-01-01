import { getLineSymbolRefs } from '../../data';
import { isLearned } from '../../hooks/useProgress';
import type { LineConfig, UserProgress } from '../../types/learning';
import { ACCENT_STYLES } from '../../utils/accent';

export function LineCard({
  line,
  progress,
  onSelect,
  featured = false,
}: {
  line: LineConfig;
  progress: UserProgress;
  onSelect: () => void;
  featured?: boolean;
}) {
  const accent = ACCENT_STYLES[line.accent];
  const lineSymbols = getLineSymbolRefs(line.id);
  const doneCount = lineSymbols.filter((s) => isLearned(progress, s.id)).length;
  const pct =
    lineSymbols.length > 0 ? Math.round((doneCount / lineSymbols.length) * 100) : 0;

  const l1 = lineSymbols.filter((s) => s.level === 'L1').length;
  const l2 = lineSymbols.filter((s) => s.level === 'L2').length;
  const l3 = lineSymbols.filter((s) => s.level === 'L3').length;

  return (
    <button
      type="button"
      onClick={onSelect}
      className={`group flex w-full flex-col justify-between rounded-2xl border bg-white p-5 text-left shadow-xs transition hover:-translate-y-0.5 hover:shadow-md ${
        featured
          ? `border-2 ${accent.softBorder} bg-gradient-to-br from-amber-50/60 via-white to-white`
          : `border-slate-200 ${accent.hoverBorder}`
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-12 min-w-12 shrink-0 items-center justify-center rounded-xl px-2.5 font-extrabold shadow-xs ${accent.badge}`}
            >
              <span
                className={
                  line.badgeGlyph.length >= 3
                    ? 'font-code text-xs tracking-tight'
                    : line.defaultRenderMode === 'code'
                      ? 'font-code text-base'
                      : 'font-math text-2xl'
                }
              >
                {line.badgeGlyph}
              </span>
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  className={`rounded-md px-1.5 py-0.5 text-[11px] font-extrabold tracking-wide ${accent.softBg} ${accent.text}`}
                >
                  {line.code}
                </span>
                {line.yearBadge && (
                  <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-600">
                    {line.yearBadge}
                  </span>
                )}
                {featured && (
                  <span className="rounded-md bg-amber-700 px-2 py-0.5 text-[10px] font-bold text-white">
                    ★ 建議先修・跨語言核心
                  </span>
                )}
              </div>
              <h3 className="mt-0.5 text-base font-extrabold text-slate-900">
                {line.name}
              </h3>
            </div>
          </div>
          <span className="text-xl" title={line.mascot.name}>
            {line.mascot.emoji}
          </span>
        </div>

        <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
          {line.tagline}
        </p>
      </div>

      <div className="mt-4 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <div className="flex items-center gap-1.5">
            {l1 > 0 && (
              <span className="rounded bg-emerald-50 px-1.5 py-0.5 font-semibold text-emerald-700">
                L1:{l1}
              </span>
            )}
            {l2 > 0 && (
              <span className="rounded bg-sky-50 px-1.5 py-0.5 font-semibold text-sky-700">
                L2:{l2}
              </span>
            )}
            {l3 > 0 && (
              <span className="rounded bg-violet-50 px-1.5 py-0.5 font-semibold text-violet-700">
                L3:{l3}
              </span>
            )}
          </div>
          <span className="font-bold text-slate-500">
            {doneCount}/{lineSymbols.length} 已掌握
          </span>
        </div>

        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full rounded-full transition-all duration-300 ${accent.bar}`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
    </button>
  );
}
