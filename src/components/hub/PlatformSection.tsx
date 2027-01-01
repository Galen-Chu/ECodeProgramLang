import { GitBranch, Layers, Sparkles } from 'lucide-react';
import { LINES, PROG_SYSTEMS } from '../../data';
import type { LineConfig, PlatformConfig, UserProgress } from '../../types/learning';
import { ACCENT_STYLES } from '../../utils/accent';
import type { AtlasTab } from '../../utils/routes';
import { LineCard } from './LineCard';
import { platformAnchor } from './PlatformNav';

interface PlatformActions {
  progress: UserProgress;
  onSelectLine: (lineId: string) => void;
  onOpenAtlas: (tab: AtlasTab) => void;
}

/** 程式語言月台：先列跨語言通用線，其餘依演化系統分組 */
function ProgrammingLines({
  lines,
  progress,
  onSelectLine,
  onOpenAtlas,
}: PlatformActions & { lines: LineConfig[] }) {
  const universalLines = lines.filter((l) => l.subGroup === 'universal');
  const dialectLines = lines.filter((l) => l.subGroup === 'dialect');

  return (
    <div className="space-y-6">
      {/* Cross-language Universal Core */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-amber-800 uppercase">
            <Layers className="h-4 w-4" />
            第一步：跨語言通用符號總線
          </div>
          <button
            type="button"
            onClick={() => onOpenAtlas('lineage')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-900 transition hover:bg-amber-100"
          >
            <GitBranch className="h-3.5 w-3.5" />
            開啟互動演化譜系樹（含 Fortran / B / ML）
          </button>
        </div>
        <div className="grid gap-4">
          {universalLines.map((line) => (
            <LineCard
              key={line.id}
              line={line}
              progress={progress}
              onSelect={() => onSelectLine(line.id)}
              featured
            />
          ))}
        </div>
      </div>

      {/* Seven Evolutionary Systems */}
      <div className="space-y-5">
        <div className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-slate-600 uppercase">
          <Sparkles className="h-4 w-4 text-slate-500" />
          第二步：依程式語言發展史分組（七大演化系統）
        </div>

        {PROG_SYSTEMS.map((sys) => {
          const sysAccent = ACCENT_STYLES[sys.accent];
          const sysLines = dialectLines.filter(
            (l) => l.progSystemId === sys.id
          );
          if (sysLines.length === 0) return null;
          return (
            <div
              key={sys.id}
              className="space-y-3 rounded-2xl border border-slate-200/80 bg-white/70 p-4 sm:p-5"
            >
              <div className="flex flex-col justify-between gap-1.5 sm:flex-row sm:items-center">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-md px-2 py-0.5 text-[11px] font-extrabold ${sysAccent.badge}`}
                  >
                    {sys.order}
                  </span>
                  <h3 className="text-sm font-extrabold text-slate-900">
                    {sys.name}
                  </h3>
                </div>
                <span
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold ${sysAccent.softBg} ${sysAccent.text}`}
                >
                  <GitBranch className="h-3 w-3 shrink-0" />
                  {sys.lineageFlow}
                </span>
              </div>
              <p className="text-xs text-slate-600">
                {sys.originSummary}
              </p>
              <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                {sysLines.map((line) => (
                  <LineCard
                    key={line.id}
                    line={line}
                    progress={progress}
                    onSelect={() => onSelectLine(line.id)}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function PlatformSection({
  platform,
  progress,
  onSelectLine,
  onOpenAtlas,
}: PlatformActions & { platform: PlatformConfig }) {
  const accent = ACCENT_STYLES[platform.accent];
  const platformLines = LINES.filter((l) => l.platformId === platform.id);

  return (
    <section
      id={platformAnchor(platform.id)}
      tabIndex={-1}
      aria-label={platform.name}
      className="scroll-mt-20 space-y-4 outline-none"
    >
      <div className="flex flex-col justify-between gap-2 border-b border-slate-200 pb-3 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-2">
            <span
              className={`rounded-lg px-2.5 py-1 text-xs font-extrabold ${accent.badge}`}
            >
              {platform.platformNumber}
            </span>
            <h2 className="text-xl font-extrabold text-slate-900">
              {platform.name}
            </h2>
            <span className="hidden text-xs font-semibold text-slate-500 sm:inline">
              {platform.enName}
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-600">
            {platform.description}
          </p>
        </div>
      </div>

      {platform.id === 'programming' ? (
        <ProgrammingLines
          lines={platformLines}
          progress={progress}
          onSelectLine={onSelectLine}
          onOpenAtlas={onOpenAtlas}
        />
      ) : (
        <div
          className={`grid gap-4 sm:grid-cols-2 ${
            platform.id === 'markup' || platformLines.length >= 3
              ? 'lg:grid-cols-3'
              : ''
          }`}
        >
          {platformLines.map((line) => (
            <LineCard
              key={line.id}
              line={line}
              progress={progress}
              onSelect={() => onSelectLine(line.id)}
            />
          ))}
        </div>
      )}
    </section>
  );
}
