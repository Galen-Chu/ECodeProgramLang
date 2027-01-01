import { Volume2 } from 'lucide-react';
import { LEVEL_META, type LineConfig, type SymbolItem } from '../../types/learning';
import { ACCENT_STYLES } from '../../utils/accent';
import { speakSymbolReading } from '../../utils/speech';
import { SymbolDisplay } from '../SymbolDisplay';

interface DailySymbolCardProps {
  symbol: SymbolItem;
  accent: LineConfig['accent'];
  onSelectSymbol: (sym: SymbolItem) => void;
  onPractice: (id: string) => void;
}

export function DailySymbolCard({
  symbol,
  accent,
  onSelectSymbol,
  onPractice,
}: DailySymbolCardProps) {
  return (
    <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
      <div>
        <div className="flex items-center justify-between">
          <span className="text-xs font-extrabold tracking-wide text-slate-500 uppercase">
            今日精選符號
          </span>
          <span
            className={`rounded-md border px-2 py-0.5 text-xs font-bold ${LEVEL_META[symbol.level].badgeClass}`}
          >
            {LEVEL_META[symbol.level].shortLabel}
          </span>
        </div>

        <div className="mt-4 flex items-center gap-4">
          <div className="flex h-20 min-w-20 max-w-44 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-slate-50 px-3 text-center ring-1 ring-slate-200">
            <SymbolDisplay
              value={symbol.symbol}
              latex={symbol.latex}
              svgKey={symbol.svgKey}
              renderMode={symbol.renderMode}
              size={
                symbol.renderMode === 'code' &&
                !symbol.svgKey &&
                symbol.symbol.length > 4
                  ? 'tile'
                  : 'hero'
              }
            />
          </div>
          <div>
            <h3 className="text-xl font-extrabold text-slate-900">
              {symbol.nameZh}
            </h3>
            <p className="text-xs font-medium text-slate-500">
              讀法：{symbol.spokenZh} ({symbol.spokenEn})
            </p>
            <p className="mt-1.5 text-sm text-slate-700">
              {symbol.summary}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-5 flex items-center gap-2">
        <button
          type="button"
          onClick={() => {
            speakSymbolReading(symbol.spokenZh, symbol.spokenEn);
            onPractice(symbol.id);
          }}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
        >
          <Volume2 className="h-3.5 w-3.5" />
          朗讀讀法
        </button>
        <button
          type="button"
          onClick={() => onSelectSymbol(symbol)}
          className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold ${ACCENT_STYLES[accent].solidBg}`}
        >
          查看詳情與易混淆對比
        </button>
      </div>
    </div>
  );
}
