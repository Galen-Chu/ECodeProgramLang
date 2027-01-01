import { Suspense, lazy, useMemo, useState, type ReactNode } from 'react';
import { Search } from 'lucide-react';
import { ALL_LINE_IDS, LINES, LINE_MAP, useBackgroundCurriculum } from '../../data';
import { LEVEL_META, type SymbolItem } from '../../types/learning';
import type { ClassroomTab } from '../../utils/routes';
import { searchLines, searchPatterns, searchSymbols } from '../../utils/search';
import { FitWidth } from '../FitWidth';

// KaTeX 隨這個元件載入，首頁不必先下載
const SymbolDisplay = lazy(() => import('../SymbolDisplay').then((m) => ({ default: m.SymbolDisplay })));

const PAGE = { lines: 4, symbols: 8, patterns: 4 };
type Group = keyof typeof PAGE;
const MORE = 20;

interface GlobalSearchProps {
  onSelectSymbol: (sym: SymbolItem) => void;
  onSelectLine: (lineId: string, tab?: ClassroomTab) => void;
}

const ROW =
  'flex w-full items-center justify-between gap-3 border-b border-slate-100 px-4 py-2.5 text-left transition hover:bg-slate-50';

function ResultGroup<T>({
  title,
  items,
  limit,
  onMore,
  children,
}: {
  title: string;
  items: T[];
  limit: number;
  onMore: () => void;
  children: (item: T) => ReactNode;
}) {
  if (items.length === 0) return null;
  const rest = items.length - limit;
  return (
    <section aria-label={`${title}搜尋結果`}>
      <h3 className="bg-slate-100 px-4 py-1.5 text-xs font-bold text-slate-600">
        {title}（{items.length}）
      </h3>
      {items.slice(0, limit).map(children)}
      {rest > 0 && (
        <button
          type="button"
          onClick={onMore}
          className="w-full border-b border-slate-100 px-4 py-2.5 text-center text-xs font-bold text-indigo-700 transition hover:bg-slate-50"
        >
          再顯示 {Math.min(rest, MORE)} 筆{title}
        </button>
      )}
    </section>
  );
}

export function GlobalSearch({ onSelectSymbol, onSelectLine }: GlobalSearchProps) {
  const [query, setQuery] = useState('');
  const [limits, setLimits] = useState(PAGE);
  // 搜尋框取得焦點或有輸入時，才載入全部路線的課程內容
  const [active, setActive] = useState(false);
  const { data: curriculum, failed } = useBackgroundCurriculum(active ? ALL_LINE_IDS : []);

  const change = (value: string) => {
    setActive(true);
    setQuery(value);
    setLimits(PAGE);
  };
  const more = (group: Group) => () => setLimits((l) => ({ ...l, [group]: l[group] + MORE }));

  const lines = useMemo(() => searchLines(LINES, query), [query]);
  const symbols = useMemo(() => searchSymbols(curriculum?.symbols ?? [], query), [curriculum, query]);
  const patterns = useMemo(() => searchPatterns(curriculum?.patterns ?? [], query), [curriculum, query]);
  const total = lines.length + symbols.length + patterns.length;

  let status = '';
  if (query.trim()) {
    if (curriculum) status = total ? `共 ${total} 筆結果` : '找不到符合的路線、符號或句型，換個說法試試。';
    else status = failed ? '課程資料載入失敗，請檢查網路後重新整理。' : '載入課程資料中……';
  }

  return (
    <div
      className="relative pt-1"
      onKeyDown={(e) => {
        if (e.key === 'Escape' && query) {
          change('');
          e.currentTarget.querySelector('input')?.focus();
        }
      }}
    >
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 z-10 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={query}
          onFocus={() => setActive(true)}
          onChange={(e) => change(e.target.value)}
          aria-label="全站搜尋路線、符號與句型"
          placeholder="搜尋路線、符號、句型：Rust、∀、?.、借用…"
          className="w-full rounded-2xl border border-glow/15 bg-glow/10 py-3 pr-4 pl-10 text-sm text-white placeholder-slate-400 backdrop-blur-sm outline-none transition focus:border-indigo-400 focus:bg-glow/15"
        />
      </div>

      <p className={status ? 'mt-2 text-xs text-slate-300' : 'sr-only'} role="status">
        {status}
      </p>
      {total > 0 && (
        <div className="absolute right-0 left-0 z-40 mt-2 max-h-[min(60vh,32rem)] overflow-y-auto overscroll-contain rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-2xl">
          <ResultGroup title="路線" items={lines} limit={limits.lines} onMore={more('lines')}>
            {(line) => (
              <button key={line.id} type="button" onClick={() => onSelectLine(line.id)} className={ROW}>
                <span className="min-w-0">
                  <span className="block text-sm font-bold text-slate-900">
                    {line.mascot.emoji} {line.name}
                  </span>
                  <span className="line-clamp-1 text-xs text-slate-500">{line.tagline}</span>
                </span>
                <span className="shrink-0 text-xs font-bold text-slate-500">{line.code}</span>
              </button>
            )}
          </ResultGroup>
          <ResultGroup title="符號" items={symbols} limit={limits.symbols} onMore={more('symbols')}>
            {(sym) => (
              <button
                key={sym.id}
                type="button"
                onClick={() => {
                  onSelectSymbol(sym);
                  change('');
                }}
                className={ROW}
              >
                <span className="flex min-w-0 items-center gap-3">
                  <span className="flex h-9 w-20 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-slate-100 px-1 whitespace-nowrap text-slate-900">
                    <Suspense fallback={null}>
                      <FitWidth>
                        <SymbolDisplay
                          // 合寫的長語法只顯示第一種寫法，才不會縮到看不清楚
                          value={sym.symbol.length > 14 ? sym.symbol.split(' / ')[0] : sym.symbol}
                          latex={sym.latex}
                          svgKey={sym.svgKey}
                          renderMode={sym.renderMode}
                          size="sm"
                        />
                      </FitWidth>
                    </Suspense>
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-bold text-slate-900">{sym.nameZh}</span>
                    <span className="line-clamp-1 text-xs text-slate-500">
                      {LINE_MAP[sym.lineId].name}｜{sym.summary}
                    </span>
                  </span>
                </span>
                <span
                  className={`shrink-0 rounded border px-1.5 py-0.5 text-[10px] font-bold ${LEVEL_META[sym.level].badgeClass}`}
                >
                  {sym.level}
                </span>
              </button>
            )}
          </ResultGroup>
          <ResultGroup title="句型" items={patterns} limit={limits.patterns} onMore={more('patterns')}>
            {(p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => onSelectLine(p.lineId, 'patterns')}
                className={ROW}
              >
                <span className="min-w-0">
                  <span className="block text-sm font-bold text-slate-900">{p.title}</span>
                  <span className="line-clamp-1 text-xs text-slate-500">
                    {LINE_MAP[p.lineId].name}｜{p.readingZh}
                  </span>
                </span>
                <span
                  className={`shrink-0 rounded border px-1.5 py-0.5 text-[10px] font-bold ${LEVEL_META[p.level].badgeClass}`}
                >
                  {p.level}
                </span>
              </button>
            )}
          </ResultGroup>
        </div>
      )}
    </div>
  );
}
