import { useState } from 'react';
import { Check, Eye, SkipForward, Volume2 } from 'lucide-react';
import type { useMorseSound } from '../../hooks/useMorseSound';
import { encodeMorse, normalizeCopy } from '../../utils/morse';
import { MorseLamp } from './MorseLamp';

export interface MorseDrillProps {
  text: string;
  wpm: number;
  sound: ReturnType<typeof useMorseSound>;
  onResult: (right: boolean) => void;
  onNext: () => void;
}

export function MorseReceive({
  text,
  wpm,
  sound,
  onResult,
  onNext,
  autoFocus,
}: MorseDrillProps & { autoFocus: boolean }) {
  const [input, setInput] = useState('');
  const [status, setStatus] = useState<'idle' | 'right' | 'wrong'>('idle');
  const [revealed, setRevealed] = useState(false);

  const check = () => {
    if (status === 'right') return onNext();
    const answer = normalizeCopy(input);
    if (!answer) return;
    const right = answer === text;
    setStatus(right ? 'right' : 'wrong');
    if (!revealed) onResult(right);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
        <MorseLamp lit={sound.lit} />
        <button
          type="button"
          onClick={() => sound.play(text, wpm)}
          className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white hover:bg-indigo-700"
        >
          <Volume2 className="h-4 w-4" aria-hidden="true" />
          {sound.playing ? '從頭播放' : '播放電碼'}
        </button>
        <span className="text-xs font-bold text-slate-500">共 {text.length} 個字元</span>
      </div>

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
          autoFocus={autoFocus}
          readOnly={status === 'right'}
          onChange={(e) => {
            setInput(e.target.value);
            setStatus('idle');
          }}
          placeholder="聽到什麼就打什麼，例如 E 或 CQ"
          aria-label="抄收的內容"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          className={`min-w-0 flex-1 rounded-2xl border px-4 py-3 font-code text-base uppercase outline-none placeholder:normal-case ${
            status === 'right'
              ? 'border-emerald-400 bg-emerald-50 text-emerald-900'
              : status === 'wrong'
                ? 'border-rose-300 bg-rose-50 text-rose-900'
                : 'border-slate-300 bg-white text-slate-900 focus:border-indigo-400'
          }`}
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 rounded-2xl bg-slate-900 px-5 py-3 text-sm font-bold text-white hover:bg-slate-800"
        >
          {status === 'right' ? (
            <SkipForward className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Check className="h-4 w-4" aria-hidden="true" />
          )}
          {status === 'right' ? '下一題' : '檢查'}
        </button>
      </form>

      <div aria-live="polite" className="min-h-12 text-sm font-bold">
        {status === 'right' && (
          <p className="rounded-2xl border border-emerald-200 bg-emerald-50 p-3 text-emerald-700">
            答對了！{text}：<span className="font-code text-base whitespace-nowrap">{encodeMorse(text)}</span>
          </p>
        )}
        {status === 'wrong' && (
          <p className="rounded-2xl border border-rose-200 bg-rose-50 p-3 text-rose-700">
            不對，再聽一次看看。
          </p>
        )}
        {revealed && status !== 'right' && (
          <p className="mt-2 rounded-2xl border border-amber-200 bg-amber-50 p-3 text-amber-800">
            答案是 {text}：<span className="font-code text-base whitespace-nowrap">{encodeMorse(text)}</span>
          </p>
        )}
      </div>

      {status !== 'right' && (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setRevealed(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-xs font-bold text-amber-800 hover:bg-amber-100"
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            看答案
          </button>
          <button
            type="button"
            onClick={onNext}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
          >
            <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
            跳過
          </button>
        </div>
      )}
    </div>
  );
}
