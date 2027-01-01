import { useMemo, useState } from 'react';
import {
  BookmarkCheck,
  BookmarkPlus,
  ChevronLeft,
  ChevronRight,
  RotateCw,
  Shuffle,
  Volume2,
} from 'lucide-react';
import {
  LEVEL_META,
  type DifficultyLevel,
  type LineConfig,
  type SymbolItem,
  type UserProgress,
} from '../types/learning';
import { ACCENT_STYLES } from '../utils/accent';
import { speakSymbolReading } from '../utils/speech';
import { SymbolDisplay } from './SymbolDisplay';

interface FlashcardsViewProps {
  line: LineConfig;
  symbols: SymbolItem[];
  progress: UserProgress;
  onPractice: (id: string) => void;
  onToggleMemorized: (id: string) => void;
}

export function FlashcardsView({
  line,
  symbols,
  progress,
  onPractice,
  onToggleMemorized,
}: FlashcardsViewProps) {
  const [levelFilter, setLevelFilter] = useState<'ALL' | DifficultyLevel>('ALL');
  const [promptMode, setPromptMode] = useState<'symbol' | 'meaning'>('symbol');
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const accent = ACCENT_STYLES[line.accent];

  const deck = useMemo(() => {
    const base =
      levelFilter === 'ALL'
        ? [...symbols]
        : symbols.filter((s) => s.level === levelFilter);
    if (shuffleSeed === 0) return base;
    // Deterministic Fisher-Yates shuffle based on seed
    const arr = [...base];
    let s = shuffleSeed;
    for (let i = arr.length - 1; i > 0; i--) {
      s = (s * 9301 + 49297) % 233280;
      const j = s % (i + 1);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }, [symbols, levelFilter, shuffleSeed]);

  const safeIndex = deck.length > 0 ? index % deck.length : 0;
  const card = deck[safeIndex];

  const handleLevelChange = (lvl: 'ALL' | DifficultyLevel) => {
    setLevelFilter(lvl);
    setIndex(0);
    setFlipped(false);
  };

  // 翻到背面才算一次練習
  const handleFlip = () => {
    if (!card) return;
    setFlipped(!flipped);
    if (!flipped) onPractice(card.id);
  };

  const handleNext = () => {
    if (deck.length === 0) return;
    setFlipped(false);
    setIndex((prev) => (prev + 1) % deck.length);
  };

  const handlePrev = () => {
    if (deck.length === 0) return;
    setFlipped(false);
    setIndex((prev) => (prev - 1 + deck.length) % deck.length);
  };

  const handleShuffle = () => {
    setShuffleSeed((s) => s + 1);
    setIndex(0);
    setFlipped(false);
  };

  if (!card) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-12 text-center text-sm text-slate-500">
        這個級別目前沒有字卡，請切換其他級別。
      </div>
    );
  }

  const isMemorized = progress.memorizedIds.includes(card.id);

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          {(['ALL', 'L1', 'L2', 'L3'] as const).map((lvl) => {
            const count =
              lvl === 'ALL'
                ? symbols.length
                : symbols.filter((s) => s.level === lvl).length;
            if (lvl !== 'ALL' && count === 0) return null;
            return (
              <button
                key={lvl}
                type="button"
                aria-pressed={levelFilter === lvl}
                onClick={() => handleLevelChange(lvl)}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                  levelFilter === lvl
                    ? accent.pillActive
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {lvl === 'ALL' ? '全部' : LEVEL_META[lvl].shortLabel} ({count})
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setPromptMode((m) => (m === 'symbol' ? 'meaning' : 'symbol'));
              setFlipped(false);
            }}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-slate-100"
          >
            {promptMode === 'symbol' ? '正面：符號 → 意義' : '正面：意義 → 符號'}
          </button>
          <button
            type="button"
            onClick={handleShuffle}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-slate-100"
          >
            <Shuffle className="h-3.5 w-3.5" />
            隨機洗牌
          </button>
        </div>
      </div>

      {/* 整張卡片可點是給滑鼠與觸控的捷徑；鍵盤與螢幕報讀用卡片底部的翻面按鈕 */}
      <div
        onClick={handleFlip}
        className={`relative flex min-h-80 cursor-pointer flex-col justify-between rounded-3xl border-2 bg-white p-6 shadow-md transition hover:shadow-lg sm:p-8 ${
          flipped ? `${accent.softBorder} bg-gradient-to-b from-white to-slate-50` : 'border-slate-200'
        }`}
      >
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <span
              className={`rounded-md border px-2 py-0.5 font-bold ${LEVEL_META[card.level].badgeClass}`}
            >
              {LEVEL_META[card.level].shortLabel}
            </span>
            <span className="font-semibold text-slate-500">{card.category}</span>
          </div>
          <span className="font-bold text-slate-500">
            {safeIndex + 1} / {deck.length}
          </span>
        </div>

        <div aria-live="polite">
          {!flipped ? (
            <div className="my-8 flex flex-col items-center justify-center text-center">
              {promptMode === 'symbol' ? (
                <>
                  <div className="mb-4 text-slate-900">
                    <SymbolDisplay
                      value={card.symbol}
                      latex={card.latex}
                      svgKey={card.svgKey}
                      renderMode={card.renderMode}
                      size="hero"
                    />
                  </div>
                  <p className="text-xs font-medium text-slate-500">
                    想一想它的名稱、口語讀法與意義，點擊卡片翻面
                  </p>
                </>
              ) : (
                <>
                  <div className="mb-2 text-2xl font-extrabold text-slate-900">
                    {card.nameZh}
                  </div>
                  <div className="mb-3 text-sm font-medium text-slate-500">
                    {card.nameEn}
                  </div>
                  <p className="max-w-md text-sm text-slate-700">{card.summary}</p>
                  <p className="mt-5 text-xs font-medium text-slate-500">
                    在心中畫出對應的符號，點擊卡片揭曉
                  </p>
                </>
              )}
            </div>
          ) : (
            <div className="my-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-14 min-w-14 items-center justify-center rounded-xl bg-slate-100 px-3 text-slate-900">
                    <SymbolDisplay
                      value={card.symbol}
                      latex={card.latex}
                      svgKey={card.svgKey}
                      renderMode={card.renderMode}
                      size="tile"
                    />
                  </div>
                  <div>
                    <div className="text-lg font-extrabold text-slate-900">
                      {card.nameZh}
                    </div>
                    <div className="text-xs font-medium text-slate-500">
                      讀法：{card.spokenZh} ({card.spokenEn})
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    speakSymbolReading(card.spokenZh, card.spokenEn);
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold ${accent.solidBg}`}
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  朗讀
                </button>
              </div>

              <p className="text-sm leading-relaxed text-slate-700">{card.summary}</p>

              <div
                className={
                  card.example.renderMode === 'katex'
                    ? 'rounded-xl border border-slate-200 bg-white px-4 py-3 text-center'
                    : ''
                }
              >
                <SymbolDisplay
                  value={card.example.expr}
                  latex={card.example.renderMode === 'katex' ? card.example.expr : undefined}
                  renderMode={card.example.renderMode}
                  size="block"
                />
              </div>
              <p className="text-xs font-medium text-slate-600">
                💬 {card.example.readingZh}
              </p>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 text-xs text-slate-500">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleFlip();
            }}
            className="-m-2 inline-flex shrink-0 items-center gap-1 rounded-lg p-2 font-semibold transition hover:text-slate-900"
          >
            <RotateCw className="h-3.5 w-3.5" />
            {flipped ? '翻回正面' : '翻到背面'}
          </button>
          {card.latex && (
            <code className="font-code text-slate-500">LaTeX: {card.latex}</code>
          )}
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={handlePrev}
          className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 shadow-xs transition hover:bg-slate-50"
        >
          <ChevronLeft className="h-4 w-4" />
          上一張
        </button>

        <button
          type="button"
          onClick={() => onToggleMemorized(card.id)}
          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-bold shadow-xs transition ${
            isMemorized
              ? 'bg-emerald-700 text-white hover:bg-emerald-800'
              : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          {isMemorized ? (
            <>
              <BookmarkCheck className="h-4 w-4" />
              已記住
            </>
          ) : (
            <>
              <BookmarkPlus className="h-4 w-4" />
              標記已記住
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleNext}
          className={`inline-flex items-center gap-1 rounded-xl px-4 py-2.5 text-sm font-bold shadow-xs transition ${accent.solidBg}`}
        >
          下一張
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
