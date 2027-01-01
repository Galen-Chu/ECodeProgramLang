import { useMemo, useState } from 'react';
import { CheckCircle2, Search, Volume2 } from 'lucide-react';
import {
  LEVEL_META,
  type DifficultyLevel,
  type LineConfig,
  type SymbolItem,
  type UserProgress,
} from '../types/learning';
import { ACCENT_STYLES } from '../utils/accent';
import { speakSymbolReading } from '../utils/speech';
import { FitWidth } from './FitWidth';
import { SymbolDisplay } from './SymbolDisplay';

interface SymbolTableProps {
  line: LineConfig;
  symbols: SymbolItem[];
  progress: UserProgress;
  initialLevel?: 'ALL' | DifficultyLevel;
  onSelectSymbol: (sym: SymbolItem) => void;
  onPractice: (id: string) => void;
}

export function SymbolTable({
  line,
  symbols,
  progress,
  initialLevel = 'ALL',
  onSelectSymbol,
  onPractice,
}: SymbolTableProps) {
  const [selectedLevel, setSelectedLevel] = useState<'ALL' | DifficultyLevel>(initialLevel);
  const [query, setQuery] = useState('');
  const [onlyUnlearned, setOnlyUnlearned] = useState(false);

  const accent = ACCENT_STYLES[line.accent];

  const levelCounts = useMemo(() => {
    const counts: Record<'ALL' | DifficultyLevel, number> = {
      ALL: symbols.length,
      L1: 0,
      L2: 0,
      L3: 0,
    };
    for (const s of symbols) counts[s.level] += 1;
    return counts;
  }, [symbols]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return symbols.filter((s) => {
      if (selectedLevel !== 'ALL' && s.level !== selectedLevel) return false;
      if (
        onlyUnlearned &&
        (progress.masteredIds.includes(s.id) || progress.memorizedIds.includes(s.id))
      ) {
        return false;
      }
      if (!q) return true;
      return (
        s.symbol.toLowerCase().includes(q) ||
        s.nameZh.toLowerCase().includes(q) ||
        s.nameEn.toLowerCase().includes(q) ||
        s.spokenZh.toLowerCase().includes(q) ||
        s.summary.toLowerCase().includes(q) ||
        (s.latex && s.latex.toLowerCase().includes(q))
      );
    });
  }, [symbols, selectedLevel, query, onlyUnlearned, progress]);

  const grouped = useMemo(() => {
    const map = new Map<string, SymbolItem[]>();
    for (const sym of filtered) {
      const list = map.get(sym.category) ?? [];
      list.push(sym);
      map.set(sym.category, list);
    }
    return Array.from(map.entries());
  }, [filtered]);

  return (
    <div className="space-y-6">
      {/* Filter Controls */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Level Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            {(['ALL', 'L1', 'L2', 'L3'] as const).map((lvl) => {
              if (lvl !== 'ALL' && levelCounts[lvl] === 0) return null;
              const active = selectedLevel === lvl;
              const label =
                lvl === 'ALL' ? '全部級別' : LEVEL_META[lvl].shortLabel;
              return (
                <button
                  key={lvl}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedLevel(lvl)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                    active
                      ? accent.pillActive
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  <span>{label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[11px] ${
                      active ? 'bg-white text-slate-700' : 'bg-white text-slate-500'
                    }`}
                  >
                    {levelCounts[lvl]}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search + Toggle */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 sm:w-64 sm:flex-none">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="搜尋本線符號"
                placeholder="搜尋符號、讀法、LaTeX..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-sm text-slate-800 outline-none transition focus:border-slate-400 focus:bg-white"
              />
            </div>

            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100">
              <input
                type="checkbox"
                checked={onlyUnlearned}
                onChange={(e) => setOnlyUnlearned(e.target.checked)}
                className="rounded border-slate-300"
              />
              只看未掌握
            </label>
          </div>
        </div>
      </div>

      {/* Grouped Symbol Grid */}
      {grouped.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-12 text-center text-sm text-slate-500">
          找不到符合條件的符號，試著切換級別或清除搜尋關鍵字。
        </div>
      ) : (
        grouped.map(([category, items]) => (
          <section key={category} className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
                <span className={`h-2.5 w-2.5 rounded-full ${accent.bar}`} />
                {category}
              </h3>
              <span className="text-xs font-semibold text-slate-500">
                共 {items.length} 個符號
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {items.map((sym) => {
                const practice = progress.practiceCounts[sym.id] ?? 0;
                const mastered = progress.masteredIds.includes(sym.id);
                const memorized = progress.memorizedIds.includes(sym.id);
                const hasMistake = progress.mistakeIds.includes(sym.id);

                return (
                  <div
                    key={sym.id}
                    className={`group relative flex cursor-pointer flex-col justify-between rounded-2xl border-2 bg-white p-4 text-left shadow-xs transition hover:-translate-y-0.5 hover:shadow-md ${
                      mastered
                        ? 'border-emerald-400 bg-emerald-50/20'
                        : memorized
                          ? 'border-sky-300'
                          : hasMistake
                            ? 'border-rose-300 bg-rose-50/20'
                            : `border-slate-200 ${accent.hoverBorder}`
                    }`}
                  >
                    {/* Top Row: Level + Quick Audio */}
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className={`rounded-md border px-1.5 py-0.5 text-[10px] font-bold ${LEVEL_META[sym.level].badgeClass}`}
                      >
                        {sym.level}
                      </span>
                      <div className="flex items-center gap-1">
                        {mastered && (
                          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        )}
                        <button
                          type="button"
                          title="朗讀讀法"
                          aria-label={`朗讀 ${sym.nameZh}`}
                          onClick={() => {
                            speakSymbolReading(sym.spokenZh, sym.spokenEn);
                            onPractice(sym.id);
                          }}
                          className="relative z-10 rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Center Symbol Glyph */}
                    <div className="my-4 flex min-h-12 w-full max-w-full items-center justify-center text-center text-slate-900">
                      {sym.renderMode === 'katex' ? (
                        <FitWidth>
                          <SymbolDisplay
                            value={sym.symbol}
                            latex={sym.latex}
                            svgKey={sym.svgKey}
                            renderMode={sym.renderMode}
                            size="tile"
                          />
                        </FitWidth>
                      ) : (
                        <SymbolDisplay
                          value={sym.symbol}
                          latex={sym.latex}
                          svgKey={sym.svgKey}
                          renderMode={sym.renderMode}
                          size="tile"
                        />
                      )}
                    </div>

                    {/* Bottom Name + Practice Meter */}
                    <div className="space-y-1.5">
                      {/* 按鈕以 after 覆蓋整張卡片：點哪裡都能開啟，又不會與朗讀按鈕巢狀 */}
                      <button
                        type="button"
                        onClick={() => onSelectSymbol(sym)}
                        className="block w-full cursor-pointer truncate text-left text-sm font-bold text-slate-900 after:absolute after:inset-0 after:rounded-2xl focus:outline-none focus-visible:after:ring-2 focus-visible:after:ring-slate-900"
                      >
                        {sym.nameZh}
                      </button>
                      <div className="truncate text-xs text-slate-500">
                        {sym.spokenZh}
                      </div>
                      <div className="flex items-center justify-between pt-1">
                        <div className="flex items-center gap-1" title={`練習進度 ${practice}/3`}>
                          {[0, 1, 2].map((dot) => (
                            <span
                              key={dot}
                              className={`h-2 w-2 rounded-full ${
                                dot < practice ? 'bg-amber-400' : 'bg-slate-200'
                              }`}
                            />
                          ))}
                        </div>
                        {sym.latex && (
                          <code className="font-code max-w-24 truncate text-[10px] text-slate-500">
                            {sym.latex}
                          </code>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        ))
      )}
    </div>
  );
}
