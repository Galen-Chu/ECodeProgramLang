import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRightLeft,
  BookmarkCheck,
  BookmarkPlus,
  Check,
  Copy,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import { LINE_MAP, linesOfSymbols, useBackgroundCurriculum } from '../data';
import { SYMBOL_TOPIC } from '../data/comparisonTopics';
import { LEVEL_META, type SymbolItem } from '../types/learning';
import { ACCENT_STYLES } from '../utils/accent';
import { stackFormulas } from '../utils/latex';
import { speakSymbolReading } from '../utils/speech';
import { FitWidth } from './FitWidth';
import { NotationText } from './NotationText';
import { SymbolDisplay } from './SymbolDisplay';

// 對照表的程式碼只有部分符號用得到，需要時才載入
const OtherLanguages = lazy(() =>
  import('./OtherLanguages').then((m) => ({ default: m.OtherLanguages })),
);

interface SymbolModalProps {
  symbol: SymbolItem;
  practiceCount: number;
  isMastered: boolean;
  isMemorized: boolean;
  onClose: () => void;
  onPractice: (id: string) => void;
  onToggleMemorized: (id: string) => void;
  onJumpToSymbol: (target: SymbolItem) => void;
}

export function SymbolModal({
  symbol,
  practiceCount,
  isMastered,
  isMemorized,
  onClose,
  onPractice,
  onToggleMemorized,
  onJumpToSymbol,
}: SymbolModalProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const { data: relatedCurriculum } = useBackgroundCurriculum(
    linesOfSymbols((symbol.confusables ?? []).map((c) => c.targetId))
  );
  const line = LINE_MAP[symbol.lineId];
  const accent = ACCENT_STYLES[line?.accent ?? 'indigo'];
  const levelInfo = LEVEL_META[symbol.level];

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1400);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleSpeakAndPractice = () => {
    speakSymbolReading(symbol.spokenZh, symbol.spokenEn);
    onPractice(symbol.id);
  };

  const panelRef = useRef<HTMLDivElement>(null);

  // 開啟時把焦點移進視窗，關閉後還給原本的按鈕
  useEffect(() => {
    const opener = document.activeElement;
    panelRef.current?.focus();
    return () => {
      if (opener instanceof HTMLElement) opener.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key !== 'Tab' || !panelRef.current) return;
      // Tab 只在視窗內循環
      const items = panelRef.current.querySelectorAll<HTMLElement>(
        'button:not(:disabled), a[href], [tabindex="0"]',
      );
      const edge = e.shiftKey ? items[0] : items[items.length - 1];
      const inside = panelRef.current.contains(document.activeElement);
      const atStart = e.shiftKey && document.activeElement === panelRef.current;
      if (inside && !atStart && document.activeElement !== edge) return;
      e.preventDefault();
      (e.shiftKey ? items[items.length - 1] : items[0])?.focus();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-3 backdrop-blur-xs sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`${symbol.nameZh}（${symbol.symbol}）符號詳解`}
      onClick={onClose}
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl outline-none ring-1 ring-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div
          className={`flex items-start justify-between gap-4 border-b border-slate-100 px-6 py-5 ${accent.softBg}`}
        >
          <div className="flex min-w-0 flex-1 flex-col items-start gap-4 sm:flex-row sm:items-center">
            <div className="flex min-h-20 min-w-20 max-w-full items-center justify-center rounded-2xl bg-white px-4 py-3 text-center shadow-sm sm:max-w-64 sm:shrink-0 ring-1 ring-slate-200">
              <FitWidth>
                <SymbolDisplay
                  value={symbol.symbol}
                  latex={symbol.latex && stackFormulas(symbol.latex)}
                  svgKey={symbol.svgKey}
                  renderMode={symbol.renderMode}
                  size="hero"
                  className="text-slate-900"
                />
              </FitWidth>
            </div>
            <div>
              <div className="mb-1.5 flex flex-wrap items-center gap-2">
                {line && (
                  <span
                    className={`rounded-md px-2 py-0.5 text-xs font-bold ${accent.badge}`}
                  >
                    {line.code}
                  </span>
                )}
                <span
                  className={`rounded-md border px-2 py-0.5 text-xs font-semibold ${levelInfo.badgeClass}`}
                >
                  {levelInfo.label}
                </span>
                <span className="rounded-md bg-white/80 px-2 py-0.5 text-xs font-medium text-slate-600 ring-1 ring-slate-200">
                  {symbol.category}
                </span>
                {isMastered && (
                  <span className="rounded-md bg-emerald-700 px-2 py-0.5 text-xs font-bold text-white">
                    ✓ 測驗精熟
                  </span>
                )}
              </div>
              <h2 className="text-2xl font-extrabold text-slate-900">
                {symbol.nameZh}
              </h2>
              <p className="text-sm font-medium text-slate-600">
                {symbol.nameEn}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="關閉"
            className="rounded-xl p-2 text-slate-500 transition hover:bg-white hover:text-slate-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-5 p-6">
          {/* Spoken Readings + Copy Codes */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="space-y-1">
              <div className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                口語讀法（怎麼念出來）
              </div>
              <div className="text-base font-bold text-slate-900">
                中文：{symbol.spokenZh}
              </div>
              <div className="text-sm text-slate-600">
                English: <span className="font-medium">{symbol.spokenEn}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={handleSpeakAndPractice}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold shadow-sm transition ${accent.solidBg}`}
            >
              <Volume2 className="h-4 w-4" />
              朗讀並練習 (+1)
            </button>
          </div>

          {/* Copyable Reference Chips */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => handleCopy('sym', symbol.symbol)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
            >
              {copiedKey === 'sym' ? (
                <Check className="h-3.5 w-3.5 text-emerald-600" />
              ) : (
                <Copy className="h-3.5 w-3.5 text-slate-400" />
              )}
              複製符號：<code className="font-code min-w-0 text-left font-bold [overflow-wrap:anywhere]"><NotationText value={symbol.symbol} /></code>
            </button>

            {symbol.latex && (
              <button
                type="button"
                onClick={() => handleCopy('latex', symbol.latex!)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
              >
                {copiedKey === 'latex' ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <Copy className="h-3.5 w-3.5 text-slate-400" />
                )}
                LaTeX：<code className="font-code min-w-0 text-left font-bold [overflow-wrap:anywhere]">{symbol.latex}</code>
              </button>
            )}

            {symbol.unicode && (
              <span className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600">
                Unicode：<code className="font-code ml-1">{symbol.unicode}</code>
              </span>
            )}

            {symbol.altSymbols && symbol.altSymbols.length > 0 && (
              <span className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600">
                常見異體／別名：
                <code className="font-code ml-1 font-semibold text-slate-800">
                  {symbol.altSymbols.join(' , ')}
                </code>
              </span>
            )}
          </div>

          {/* Core Explanation */}
          <div>
            <h3 className="mb-1.5 text-sm font-bold text-slate-900">核心語意與用法</h3>
            <p className="text-sm font-semibold text-slate-800"><NotationText value={symbol.summary} /></p>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              <NotationText value={symbol.explanation} />
            </p>
          </div>

          {/* Formula / Code Example */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-slate-500 uppercase">
              <Sparkles className="h-3.5 w-3.5 text-amber-500" />
              標準範例與白話讀解
            </div>
            <div
              className={
                symbol.example.renderMode === 'katex'
                  ? 'rounded-lg bg-white px-4 py-3 text-center ring-1 ring-slate-200'
                  : ''
              }
            >
              <SymbolDisplay
                value={symbol.example.expr}
                latex={symbol.example.renderMode === 'katex' ? symbol.example.expr : undefined}
                renderMode={symbol.example.renderMode}
                size="block"
              />
            </div>
            <p className="mt-2.5 text-sm font-medium text-slate-700">
              💬 讀法：{symbol.example.readingZh}
            </p>
            {symbol.example.note && (
              <p className="mt-1 text-xs text-amber-700">
                ⚠️ 注意：{symbol.example.note}
              </p>
            )}
          </div>

          {/* Confusable Symbols */}
          {symbol.confusables && symbol.confusables.length > 0 && (
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4">
              <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-amber-800">
                <AlertTriangle className="h-4 w-4" />
                容易混淆的近親符號比較
              </div>
              <div className="space-y-2">
                {symbol.confusables.map((c, idx) => {
                  const target = c.targetId
                    ? relatedCurriculum?.symbolMap[c.targetId]
                    : undefined;
                  return (
                    <div
                      key={idx}
                      className="flex flex-col justify-between gap-2 rounded-lg bg-white/90 px-3 py-2.5 text-sm ring-1 ring-amber-200/70 sm:flex-row sm:items-center"
                    >
                      <div className="flex items-start gap-2.5">
                        <code className="font-code max-w-[45%] shrink-0 rounded bg-amber-100 px-2 py-0.5 text-sm font-bold text-amber-900 [overflow-wrap:anywhere]">
                          <NotationText value={c.symbol} spoken />
                        </code>
                        <span className="min-w-0 text-slate-700">
                          <NotationText value={c.diff} />
                        </span>
                      </div>
                      {target && (
                        <button
                          type="button"
                          onClick={() => onJumpToSymbol(target)}
                          className="max-w-full shrink-0 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-900 transition [overflow-wrap:anywhere] hover:bg-amber-100 sm:max-w-[35%]"
                        >
                          查看 <NotationText value={target.symbol} /> →
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Cross-language / Cross-domain Equivalents */}
          {symbol.crossLang && symbol.crossLang.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-slate-600">
                <ArrowRightLeft className="h-4 w-4 text-slate-500" />
                跨語言／跨領域寫法對照
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {symbol.crossLang.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs ring-1 ring-slate-200/80"
                  >
                    <span className="font-semibold text-slate-600">{item.lang}</span>
                    <code className="font-code font-semibold text-slate-900">
                      {item.syntax}
                    </code>
                  </div>
                ))}
              </div>
            </div>
          )}

          {SYMBOL_TOPIC[symbol.id] && (
            <Suspense fallback={null}>
              <OtherLanguages topic={SYMBOL_TOPIC[symbol.id]} lineId={symbol.lineId} />
            </Suspense>
          )}
        </div>

        {/* Bottom Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50 px-6 py-4">
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <span>熟練練習：</span>
            <div className="flex items-center gap-1">
              {[0, 1, 2].map((dot) => (
                <span
                  key={dot}
                  className={`h-3 w-3 rounded-full transition ${
                    dot < practiceCount ? 'bg-amber-500' : 'bg-slate-300'
                  }`}
                />
              ))}
            </div>
            <span className="text-xs font-semibold text-slate-500">
              ({practiceCount}/3)
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleMemorized(symbol.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-bold transition ${
                isMemorized
                  ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                  : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
              }`}
            >
              {isMemorized ? (
                <>
                  <BookmarkCheck className="h-4 w-4" />
                  已標記記住
                </>
              ) : (
                <>
                  <BookmarkPlus className="h-4 w-4" />
                  標記已記住
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
