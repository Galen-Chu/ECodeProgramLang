import { useState } from 'react';
import { Radio } from 'lucide-react';
import { useMorseSound } from '../../hooks/useMorseSound';
import {
  MORSE,
  PRACTICE_SETS,
  WPM_OPTIONS,
  pickItem,
  type PracticeSetId,
  type Wpm,
} from '../../utils/morse';
import { MorseReceive } from './MorseReceive';
import { MorseSend } from './MorseSend';

interface MorseLabProps {
  onEarnXp?: (xp: number) => void;
}

const MODES = { receive: '收報（聽）', send: '發報（按）' } as const;
type Mode = keyof typeof MODES;

interface ChoiceProps<T extends string | number> {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}

function Choice<T extends string | number>({ label, options, value, onChange }: ChoiceProps<T>) {
  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label={label}>
      <span className="w-8 shrink-0 text-xs font-bold text-slate-500" aria-hidden="true">
        {label}
      </span>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => option.value !== value && onChange(option.value)}
          className={`rounded-xl px-3 py-2 text-xs font-bold transition ${
            option.value === value
              ? 'bg-slate-900 text-white shadow-sm'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

const SET_IDS = Object.keys(PRACTICE_SETS) as PracticeSetId[];
const TABLE = [...PRACTICE_SETS.letters.items, ...PRACTICE_SETS.digits.items];
const MODE_IDS = Object.keys(MODES) as Mode[];

export function MorseLab({ onEarnXp }: MorseLabProps) {
  const [mode, setMode] = useState<Mode>('receive');
  const [set, setSet] = useState<PracticeSetId>('basic');
  const [wpm, setWpm] = useState<Wpm>(8);
  const [question, setQuestion] = useState(() => ({ text: pickItem('basic'), no: 0 }));
  const [score, setScore] = useState({ done: 0, right: 0, streak: 0 });
  const sound = useMorseSound();

  const ask = (from: PracticeSetId) => {
    sound.stop();
    const text = pickItem(from, question.text);
    setQuestion((q) => ({ text, no: q.no + 1 }));
    return text;
  };

  const record = (right: boolean) => {
    setScore((s) => ({
      done: s.done + 1,
      right: s.right + (right ? 1 : 0),
      streak: right ? s.streak + 1 : 0,
    }));
    if (right) onEarnXp?.(3);
  };

  const shared = { text: question.text, wpm, sound, onResult: record };

  return (
    <section
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6"
      aria-label="摩斯電碼收發"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Radio className="h-5 w-5 text-indigo-600" aria-hidden="true" />
          <h2 className="text-base font-extrabold text-slate-900">摩斯電碼收發</h2>
        </div>
        <p className="text-xs font-bold text-slate-500" aria-live="polite">
          連對 {score.streak} · 答對 {score.right}/{score.done}
        </p>
      </div>
      <p className="mt-2 text-xs leading-relaxed text-slate-500">
        收報是聽聲音寫出字母，發報是自己按出長短音。答對 +3 XP，看過答案的題目不計分。沒有聲音時，可以看燈號。
      </p>

      <div className="mt-4 space-y-2">
        <Choice
          label="練習"
          value={mode}
          options={MODE_IDS.map((value) => ({ value, label: MODES[value] }))}
          onChange={(next) => {
            setMode(next);
            ask(set);
          }}
        />
        <Choice
          label="範圍"
          value={set}
          options={SET_IDS.map((value) => ({ value, label: PRACTICE_SETS[value].label }))}
          onChange={(next) => {
            setSet(next);
            ask(next);
          }}
        />
        <Choice
          label="速度"
          value={wpm}
          options={WPM_OPTIONS.map((value) => ({ value, label: `${value} WPM` }))}
          onChange={(next) => {
            sound.stop();
            setWpm(next);
          }}
        />
      </div>

      <div className="mt-5">
        {mode === 'receive' ? (
          <MorseReceive
            key={question.no}
            {...shared}
            autoFocus={question.no > 0}
            onNext={() => sound.play(ask(set), wpm)}
          />
        ) : (
          <MorseSend key={`${question.no}-${wpm}`} {...shared} onNext={() => ask(set)} />
        )}
      </div>

      <details className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4">
        <summary className="cursor-pointer text-sm font-bold text-slate-700">
          電碼對照表（點一下可以聽）
        </summary>
        <ul className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
          {TABLE.map((letter) => (
            <li key={letter}>
              <button
                type="button"
                aria-label={`播放 ${letter}`}
                onClick={() => sound.play(letter, wpm)}
                className="flex w-full items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 hover:bg-slate-100"
              >
                <span className="text-sm font-extrabold text-slate-900">{letter}</span>
                <span className="font-code text-sm font-bold whitespace-nowrap text-slate-600">
                  {MORSE[letter]}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </details>
    </section>
  );
}
