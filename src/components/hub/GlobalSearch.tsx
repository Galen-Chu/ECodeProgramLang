import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { ALL_LINE_IDS, useBackgroundCurriculum } from '../../data';
import { LEVEL_META, type SymbolItem } from '../../types/learning';
import { SymbolDisplay } from '../SymbolDisplay';

interface GlobalSearchProps {
  onSelectSymbol: (sym: SymbolItem) => void;
}

export function GlobalSearch({ onSelectSymbol }: GlobalSearchProps) {
  const [globalQuery, setGlobalQuery] = useState('');
  // 搜尋框取得焦點或有輸入時，才載入全部路線的課程內容
  const [searchActive, setSearchActive] = useState(false);
  const { data: searchCurriculum, failed: searchFailed } = useBackgroundCurriculum(
    searchActive ? ALL_LINE_IDS : []
  );

  const searchResults = useMemo(() => {
    const q = globalQuery.trim().toLowerCase();
    if (!q || !searchCurriculum) return [];
    return searchCurriculum.symbols.filter(
      (s) =>
        s.symbol.toLowerCase().includes(q) ||
        s.nameZh.toLowerCase().includes(q) ||
        s.nameEn.toLowerCase().includes(q) ||
        s.spokenZh.toLowerCase().includes(q) ||
        s.summary.toLowerCase().includes(q) ||
        (s.latex && s.latex.toLowerCase().includes(q))
    ).slice(0, 8);
  }, [globalQuery, searchCurriculum]);

  return (
    <div className="relative pt-1">
      <Search className="pointer-events-none absolute top-1/2 left-3.5 z-10 h-4 w-4 -translate-y-1/2 text-slate-400" />
      <input
        type="text"
        value={globalQuery}
        onFocus={() => setSearchActive(true)}
        onChange={(e) => {
          setSearchActive(true);
          setGlobalQuery(e.target.value);
        }}
        aria-label="全站搜尋符號"
        placeholder="全站即時查符號：試試輸入 ∀、⊢、∈、\nabla、:=、?.、>>= 或「借用」..."
        className="w-full rounded-2xl border border-glow/15 bg-glow/10 py-3 pr-4 pl-10 text-sm text-white placeholder-slate-400 backdrop-blur-sm outline-none transition focus:border-indigo-400 focus:bg-glow/15"
      />

      {globalQuery.trim() && !searchCurriculum && (
        <p className="mt-2 text-xs text-slate-300" role="status">
          {searchFailed
            ? '課程資料載入失敗，請檢查網路後重新整理。'
            : '載入課程資料中……'}
        </p>
      )}
      {searchResults.length > 0 && (
        <div className="absolute right-0 left-0 z-20 mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-2xl">
          {searchResults.map((sym) => (
            <button
              key={sym.id}
              type="button"
              onClick={() => {
                onSelectSymbol(sym);
                setGlobalQuery('');
              }}
              className="flex w-full items-center justify-between gap-3 border-b border-slate-100 px-4 py-2.5 text-left transition last:border-b-0 hover:bg-slate-50"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-12 items-center justify-center rounded-lg bg-slate-100 text-slate-900">
                  <SymbolDisplay
                    value={sym.symbol}
                    latex={sym.latex}
                    svgKey={sym.svgKey}
                    renderMode={sym.renderMode}
                    size="sm"
                  />
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-900">
                    {sym.nameZh}{' '}
                    <span className="font-normal text-slate-500">
                      ({sym.spokenZh})
                    </span>
                  </div>
                  <div className="line-clamp-1 text-xs text-slate-500">
                    {sym.summary}
                  </div>
                </div>
              </div>
              <span
                className={`shrink-0 rounded border px-1.5 py-0.5 text-[10px] font-bold ${LEVEL_META[sym.level].badgeClass}`}
              >
                {sym.level}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
