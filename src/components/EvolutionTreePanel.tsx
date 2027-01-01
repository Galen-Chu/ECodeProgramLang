import { useState } from 'react';
import { ArrowRight, Clock, GitBranch, History, Sparkles, X } from 'lucide-react';
import { LINE_MAP, LINES, PROG_SYSTEMS } from '../data';
import { HISTORICAL_ANCESTORS } from '../data/lineage';
import type { HistoricalAncestor } from '../types/learning';
import { ACCENT_STYLES } from '../utils/accent';

interface EvolutionTreePanelProps {
  onSelectLine: (lineId: string) => void;
}

export function EvolutionTreePanel({ onSelectLine }: EvolutionTreePanelProps) {
  const [selectedAncestor, setSelectedAncestor] =
    useState<HistoricalAncestor | null>(HISTORICAL_ANCESTORS[0]);

  return (
    <div className="space-y-6">
      {/* Visual Chronological Timeline (1936 -> 1987) */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-amber-700">
              <History className="h-4 w-4" />
              互動演化時間軸（1936 → 1987・共 {HISTORICAL_ANCESTORS.length} 個關鍵歷史奠基節點）
            </div>
            <p className="mt-0.5 text-xs text-slate-500">
              點選時間軸上任一歷史里程碑，查看它發明的符號遺產與衍生出的現代教室：
            </p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-600">
            <Clock className="h-3 w-3" />
            左右滑動探索完整年代軸
          </span>
        </div>

        {/* Horizontal Timeline Track */}
        <div className="relative mt-5 overflow-x-auto pb-3">
          <div className="relative inline-flex min-w-full items-start gap-2 pt-2">
            {/* Background timeline rail */}
            <div className="pointer-events-none absolute top-5 right-6 left-6 h-0.5 bg-gradient-to-r from-indigo-200 via-amber-300 to-emerald-300" />

            {HISTORICAL_ANCESTORS.map((anc) => {
              const active = selectedAncestor?.id === anc.id;
              return (
                <button
                  key={anc.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedAncestor(active ? null : anc)}
                  className="group relative flex min-w-28 flex-1 flex-col items-center rounded-lg text-center"
                >
                  <span
                    className={`relative z-10 flex h-6 w-6 items-center justify-center rounded-full border-2 transition ${
                      active
                        ? 'scale-110 border-slate-900 bg-slate-900 ring-4 ring-amber-200'
                        : 'border-amber-400 bg-white group-hover:scale-110 group-hover:border-slate-900'
                    }`}
                  >
                    <span
                      className={`h-2 w-2 rounded-full ${
                        active ? 'bg-amber-300' : 'bg-amber-500'
                      }`}
                    />
                  </span>
                  <span
                    className={`mt-2 rounded-md px-2 py-0.5 text-[10px] font-extrabold transition ${
                      active
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-600 group-hover:bg-slate-200'
                    }`}
                  >
                    {anc.year}
                  </span>
                  <span
                    className={`mt-1 line-clamp-2 max-w-28 text-xs font-bold transition ${
                      active ? 'text-slate-900' : 'text-slate-700 group-hover:text-slate-900'
                    }`}
                  >
                    {anc.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Milestone Detail Card */}
        {selectedAncestor && (
          <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50/50 p-4 sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-amber-700 px-2 py-0.5 text-xs font-extrabold text-white">
                    {selectedAncestor.year}
                  </span>
                  <h4 className="text-base font-extrabold text-slate-900">
                    {selectedAncestor.name}
                  </h4>
                  <span className="text-xs font-medium text-slate-500">
                    — {selectedAncestor.creators}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">
                  {selectedAncestor.motive}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAncestor(null)}
                className="rounded-lg p-1 text-slate-500 hover:bg-white hover:text-slate-700"
                aria-label="收合"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-3">
              <div className="mb-1.5 text-[11px] font-bold text-amber-900 uppercase">
                留給現代語言的符號遺產
              </div>
              <div className="flex flex-wrap gap-1.5">
                {selectedAncestor.legacySymbols.map((sym) => (
                  <code
                    key={sym}
                    className="font-code rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-slate-800 ring-1 ring-amber-200"
                  >
                    {sym}
                  </code>
                ))}
              </div>
            </div>

            <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-amber-200/70 pt-3">
              <span className="text-xs text-slate-600">{selectedAncestor.note}</span>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-bold text-slate-500">
                  直達後代教室：
                </span>
                {selectedAncestor.descendantLineIds.map((lid) => {
                  const target = LINE_MAP[lid];
                  if (!target) return null;
                  return (
                    <button
                      key={lid}
                      type="button"
                      onClick={() => onSelectLine(lid)}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1 text-[11px] font-bold text-white transition hover:bg-slate-700"
                    >
                      {target.code} {target.name.split(' ')[0]}
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Seven Evolutionary Systems Swimlanes */}
      <div className="grid gap-4 lg:grid-cols-2">
        {PROG_SYSTEMS.map((sys) => {
          const accent = ACCENT_STYLES[sys.accent];
          const sysLines = LINES.filter((l) => l.progSystemId === sys.id);
          return (
            <div
              key={sys.id}
              className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-lg px-2 py-0.5 text-xs font-extrabold ${accent.badge}`}
                  >
                    {sys.order}
                  </span>
                  <h4 className="text-base font-extrabold text-slate-900">
                    {sys.name}
                  </h4>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  {sys.originSummary}
                </p>

                <div
                  className={`mt-3 flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold ${accent.softBg} ${accent.text}`}
                >
                  <GitBranch className="h-3.5 w-3.5 shrink-0" />
                  <span className="leading-snug">{sys.lineageFlow}</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {sysLines.map((line) => (
                  <button
                    key={line.id}
                    type="button"
                    onClick={() => onSelectLine(line.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-800 transition hover:border-slate-400 hover:bg-white hover:shadow-xs"
                  >
                    <span className="font-code text-slate-500">{line.code}</span>
                    {line.yearBadge && (
                      <span className="rounded bg-slate-200/70 px-1 py-0.5 text-[10px] font-bold text-slate-600">
                        {line.yearBadge}
                      </span>
                    )}
                    <span>{line.name}</span>
                    <ArrowRight className="h-3 w-3 text-slate-400" />
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Multi-parent convergence note */}
      <div className="flex items-start gap-2.5 rounded-2xl border border-indigo-200 bg-indigo-50/70 p-4 text-xs leading-relaxed text-indigo-950">
        <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
        <div>
          <span className="font-extrabold">現代語言的「多親本合流」現象：</span>
          早期語言（1950–1980）多為單一血統；現代語言則大量跨系混血——例如{' '}
          <strong>Rust</strong> 結合「C++ 系統控制 × ML 型別論」、
          <strong>Swift / Kotlin</strong> 結合「OOP × ML Optional」、
          <strong>Julia</strong> 結合「Fortran 速度 × APL/數學符號 × Lisp 巨集」、
          而 <strong>Lean 4 (2021) → Rattle (2026)</strong> 更是將「系統程式 × 1番線形式邏輯證明」重新合而為一！
        </div>
      </div>
    </div>
  );
}
