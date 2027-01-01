import { useCallback, useMemo, useState } from 'react';
import { Check, Eye, Keyboard, SkipForward, X } from 'lucide-react';
import { ALL_LINE_IDS, LINE_MAP, useCurriculum } from '../../data';
import type { SymbolItem } from '../../types/learning';
import { SymbolDisplay } from '../SymbolDisplay';

interface TypingLabProps {
  onEarnXp?: (xp: number) => void;
}

type DrillMode = 'symbol' | 'latex';

function normalize(input: string): string {
  return input.trim().replace(/\s+/g, ' ');
}

function stripDollars(input: string): string {
  const t = input.trim();
  if (t.length >= 2 && t.startsWith('$') && t.endsWith('$')) {
    return t.slice(1, -1).trim();
  }
  return t;
}

function pickRandom(pool: SymbolItem[], avoidId?: string): SymbolItem {
  const candidates = pool.length > 1 && avoidId
    ? pool.filter((s) => s.id !== avoidId)
    : pool;
  return candidates[Math.floor(Math.random() * candidates.length)];
}

function getPool(symbols: SymbolItem[], mode: DrillMode): SymbolItem[] {
  return mode === 'latex'
    ? symbols.filter((s) => Boolean(s.latex))
    : symbols.filter((s) => s.symbol.length <= 12 && !/[｜|/]/.test(s.symbol));
}

export function TypingLab({ onEarnXp }: TypingLabProps) {
  const [mode, setMode] = useState<DrillMode>('symbol');

  const { symbols } = useCurriculum(ALL_LINE_IDS);
  const pool = useMemo(() => getPool(symbols, mode), [symbols, mode]);

  const [current, setCurrent] = useState<SymbolItem | null>(() =>
    pool.length > 0 ? pool[0] : null
  );
  const [input, setInput] = useState('');
  const [status, setStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [revealed, setRevealed] = useState(false);
  const [streak, setStreak] = useState(0);
  const [done, setDone] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);

  const switchMode = (next: DrillMode) => {
    if (next === mode) return;
    setMode(next);
    const nextPool = getPool(symbols, next);
    setCurrent(nextPool.length > 0 ? pickRandom(nextPool) : null);
    setInput('');
    setStatus('idle');
    setRevealed(false);
  };

  const target = current
    ? mode === 'latex'
      ? normalize(stripDollars(current.latex ?? ''))
      : normalize(current.symbol)
    : '';

  const nextQuestion = useCallback(() => {
    setCurrent((prev) => pickRandom(pool, prev?.id));
    setInput('');
    setStatus('idle');
    setRevealed(false);
  }, [pool]);

  const check = useCallback(() => {
    if (!current || status === 'correct') return;
    const isCorrect = normalize(mode === 'latex' ? stripDollars(input) : input) === target;
    setStatus(isCorrect ? 'correct' : 'wrong');
    // 偷看過答案的題目不計分
    if (revealed) return;
    setDone((d) => d + 1);
    if (isCorrect) {
      setStreak((s) => s + 1);
      setCorrectCount((c) => c + 1);
      onEarnXp?.(3);
    } else {
      setStreak(0);
    }
  }, [current, input, mode, status, target, revealed, onEarnXp]);

  const line = current ? LINE_MAP[current.lineId] : undefined;
  const accuracy = done > 0 ? Math.round((correctCount / done) * 100) : 100;

  return (
    <section
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6"
      aria-label="符號打字練習室"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Keyboard className="h-5 w-5 text-indigo-600" aria-hidden="true" />
          <h2 className="text-base font-extrabold text-slate-900">
            符號打字練習室
          </h2>
        </div>
        <div
          className="flex items-center gap-2 text-xs font-bold text-slate-500"
          aria-live="polite"
        >
          <span>連對 {streak}</span>
          <span aria-hidden="true">·</span>
          <span>
            命中率 {accuracy}%（{correctCount}/{done}）
          </span>
        </div>
      </div>

      <p className="mt-2 text-xs leading-relaxed text-slate-500">
        看著名稱打出符號本體（或 LaTeX 指令）——從辨識跨入產出，記憶才真正落地。答對 +3 XP（偷看後不計分）。
      </p>

      {/* 模式切換 */}
      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="練習模式">
        <button
          type="button"
          aria-pressed={mode === 'symbol'}
          onClick={() => switchMode('symbol')}
          className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
            mode === 'symbol'
              ? 'bg-slate-900 text-white shadow-sm'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          打符號本體（Unicode）
        </button>
        <button
          type="button"
          aria-pressed={mode === 'latex'}
          onClick={() => switchMode('latex')}
          className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
            mode === 'latex'
              ? 'bg-slate-900 text-white shadow-sm'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          打 LaTeX 指令
        </button>
      </div>

      {current ? (
        <div className="mt-5 space-y-4">
          {/* 題目卡 */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold text-slate-500">
              <span className="rounded bg-white px-1.5 py-0.5 ring-1 ring-slate-200">
                {line?.code ?? '—'}
              </span>
              <span className="rounded bg-white px-1.5 py-0.5 ring-1 ring-slate-200">
                {line?.name ?? '—'}
              </span>
              <span className="rounded bg-white px-1.5 py-0.5 ring-1 ring-slate-200">
                {current.level}
              </span>
            </div>
            <h3 className="mt-2 text-lg font-extrabold text-slate-900">
              {current.nameZh}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              {current.summary}
            </p>
          </div>

          {/* 輸入區 */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              check();
            }}
            className="flex flex-col gap-2 sm:flex-row"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                if (status === 'wrong') setStatus('idle');
              }}
              placeholder={
                mode === 'latex' ? '輸入 LaTeX 指令，如 \\forall 或 $\\in$' : '輸入符號本體'
              }
              aria-label={
                mode === 'latex' ? 'LaTeX 答案輸入框' : '符號答案輸入框'
              }
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              className={`flex-1 rounded-2xl border px-4 py-3 font-code text-base outline-none transition ${
                status === 'correct'
                  ? 'border-emerald-400 bg-emerald-50 text-emerald-900'
                  : status === 'wrong'
                    ? 'border-rose-300 bg-rose-50 text-rose-900'
                    : 'border-slate-300 bg-white text-slate-900 focus:border-indigo-400'
              }`}
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-2xl bg-slate-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-slate-800"
            >
              <Check className="h-4 w-4" aria-hidden="true" />
              檢查
            </button>
          </form>

          {/* 回饋區 */}
          <div aria-live="polite" className="min-h-14">
            {status === 'correct' && (
              <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-3">
                <span className="text-sm font-extrabold text-emerald-700">
                  答對了！
                </span>
                <SymbolDisplay
                  value={current.symbol}
                  latex={current.latex}
                  svgKey={current.svgKey}
                  renderMode={current.renderMode}
                  size="sm"
                />
                {mode === 'latex' && (
                  <code className="rounded bg-white px-2 py-1 text-xs text-emerald-900 ring-1 ring-emerald-200">
                    {target}
                  </code>
                )}
              </div>
            )}
            {status === 'wrong' && (
              <div className="flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 p-3 text-sm font-bold text-rose-700">
                <X className="h-4 w-4" aria-hidden="true" />
                再試一次，或按「偷看答案」（本題不計分）。
              </div>
            )}
            {revealed && status !== 'correct' && (
              <div className="mt-2 flex flex-wrap items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-3">
                <span className="text-xs font-extrabold text-amber-800">
                  答案：
                </span>
                <code className="rounded bg-white px-2 py-1 font-code text-sm text-slate-900 ring-1 ring-amber-200">
                  {target}
                </code>
                <SymbolDisplay
                  value={current.symbol}
                  latex={current.latex}
                  svgKey={current.svgKey}
                  renderMode={current.renderMode}
                  size="sm"
                />
              </div>
            )}
          </div>

          {/* 操作列 */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setRevealed(true)}
              disabled={status === 'correct'}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-xs font-bold text-amber-800 transition hover:bg-amber-100 disabled:opacity-40"
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              偷看答案
            </button>
            <button
              type="button"
              onClick={nextQuestion}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-100"
            >
              <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
              下一題
            </button>
          </div>
        </div>
      ) : (
        <p className="mt-4 text-sm text-slate-500">此模式目前沒有可用題目。</p>
      )}
    </section>
  );
}
