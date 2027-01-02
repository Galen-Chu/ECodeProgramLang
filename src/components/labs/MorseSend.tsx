import { useState } from 'react';
import { Eye, RotateCcw, SkipForward, Volume2 } from 'lucide-react';
import { useMorseKeyer, type SentLetter } from '../../hooks/useMorseKeyer';
import { encodeMorse, keyingLimits } from '../../utils/morse';
import { MorseLamp } from './MorseLamp';
import type { MorseDrillProps } from './MorseReceive';

const SMALL_BUTTON =
  'inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100';

export function MorseSend({ text, wpm, sound, onResult, onNext }: MorseDrillProps) {
  const [result, setResult] = useState<'right' | 'wrong' | null>(null);
  const [revealed, setRevealed] = useState(false);
  const limits = keyingLimits(wpm);

  const keyer = useMorseKeyer(wpm, (letters: SentLetter[]) => {
    if (letters.length < text.length) return;
    const right = letters.map((l) => l.letter).join('') === text;
    setResult(right ? 'right' : 'wrong');
    if (!revealed) onResult(right);
  });

  const press = () => {
    if (result) return;
    keyer.press();
    sound.hold(true);
  };
  const release = () => {
    if (keyer.release()) sound.hold(false);
  };
  const tap = (mark: '·' | '—') => {
    if (!result) keyer.addMark(mark);
  };
  const retry = () => {
    keyer.reset();
    setResult(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
        <MorseLamp lit={sound.lit} />
        <p className="text-sm font-bold text-slate-600">
          請發出 <strong className="font-code text-2xl text-slate-900">{text}</strong>
        </p>
      </div>

      <button
        type="button"
        aria-label="電鍵"
        aria-describedby="morse-key-help"
        aria-disabled={result !== null}
        onPointerDown={(e) => e.button === 0 && press()}
        onPointerUp={release}
        onPointerLeave={release}
        onPointerCancel={release}
        onBlur={release}
        onContextMenu={(e) => e.preventDefault()}
        onKeyDown={(e) => {
          if (e.key !== ' ' && e.key !== 'Enter') return;
          e.preventDefault();
          if (!e.repeat) press();
        }}
        onKeyUp={(e) => {
          if (e.key !== ' ' && e.key !== 'Enter') return;
          e.preventDefault();
          release();
        }}
        className={`flex h-28 w-full touch-none items-center justify-center rounded-2xl text-base font-extrabold select-none ${
          result ? 'bg-slate-100 text-slate-500' : 'bg-indigo-600 text-white hover:bg-indigo-700'
        }`}
      >
        {result ? '這題已結束' : '按住這裡發報'}
      </button>
      <p id="morse-key-help" className="text-xs leading-relaxed text-slate-500">
        也可以用空白鍵，或改用下面不計時的按鈕。按不到 {limits.dash} 毫秒是短音，更久是長音；停 {limits.letterEnd} 毫秒就換下一個字母。
      </p>

      <div className="flex flex-wrap gap-2" role="group" aria-label="不計時的輸入方式">
        <button type="button" onClick={() => tap('·')} className={SMALL_BUTTON}>
          短音 ·
        </button>
        <button type="button" onClick={() => tap('—')} className={SMALL_BUTTON}>
          長音 —
        </button>
        <button type="button" onClick={() => !result && keyer.endLetter()} className={SMALL_BUTTON}>
          字母結束
        </button>
      </div>

      <div className="rounded-2xl border border-slate-200 p-4">
        <p className="text-xs font-bold text-slate-500">你發出的內容</p>
        <div className="mt-2 flex min-h-12 flex-wrap items-center gap-2">
          {keyer.letters.map((sent, i) => (
            <span
              key={i}
              className={`rounded-xl border px-3 py-1.5 text-center ${
                sent.letter === text[i]
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                  : 'border-rose-200 bg-rose-50 text-rose-700'
              }`}
            >
              <span className="block text-sm font-extrabold">{sent.letter ?? '無此碼'}</span>
              <span className="block font-code text-sm font-bold">{sent.code}</span>
            </span>
          ))}
          {keyer.code && (
            <span className="font-code text-lg font-bold text-slate-900">{keyer.code}</span>
          )}
        </div>
      </div>

      <div aria-live="polite" className="text-sm font-bold">
        {result === 'right' && (
          <p className="rounded-2xl border border-emerald-200 bg-emerald-50 p-3 text-emerald-700">
            發對了！
          </p>
        )}
        {result === 'wrong' && (
          <p className="rounded-2xl border border-rose-200 bg-rose-50 p-3 text-rose-700">
            和題目不同。正確是 <span className="font-code text-base whitespace-nowrap">{encodeMorse(text)}</span>
          </p>
        )}
        {revealed && !result && (
          <p className="rounded-2xl border border-amber-200 bg-amber-50 p-3 text-amber-800">
            {text}：<span className="font-code text-base whitespace-nowrap">{encodeMorse(text)}</span>
          </p>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {!result && (
          <button
            type="button"
            onClick={() => setRevealed(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-xs font-bold text-amber-800 hover:bg-amber-100"
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            看電碼
          </button>
        )}
        {result === 'wrong' && (
          <button type="button" onClick={() => sound.play(text, wpm)} className={SMALL_BUTTON}>
            <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
            聽正確的
          </button>
        )}
        {result !== 'right' && (
          <button
            type="button"
            onClick={() => {
              if (result === 'wrong') setRevealed(true);
              retry();
            }}
            className={SMALL_BUTTON}
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            重發
          </button>
        )}
        <button type="button" onClick={onNext} className={SMALL_BUTTON}>
          <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
          {result ? '下一題' : '跳過'}
        </button>
      </div>
    </div>
  );
}
