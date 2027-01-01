import { useEffect, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import {
  LEVEL_META,
  type LineConfig,
  type ReadingPattern,
  type UserProgress,
} from '../types/learning';
import { ACCENT_STYLES } from '../utils/accent';
import { buildPatternQuestions } from '../utils/patternQuestions';
import { KEY_HINT, optionStyle } from '../utils/quizOption';
import { SymbolDisplay } from './SymbolDisplay';

interface PatternPracticeProps {
  line: LineConfig;
  patterns: ReadingPattern[];
  progress: UserProgress;
  onToggleRead: (patternId: string) => void;
  onClose: () => void;
}

/** 句型練習：看整句選意思、看區塊選作用；一個句型的題目全對就標記為讀過 */
export function PatternPractice({
  line,
  patterns,
  progress,
  onToggleRead,
  onClose,
}: PatternPracticeProps) {
  const [questions, setQuestions] = useState(() => buildPatternQuestions(patterns, progress));
  const [picks, setPicks] = useState<string[]>([]);
  const [index, setIndex] = useState(0);
  const nextRef = useRef<HTMLButtonElement>(null);
  const accent = ACCENT_STYLES[line.accent];

  const finished = index >= questions.length;
  const q = questions[Math.min(index, questions.length - 1)];
  const answered = picks.length > index;
  const isCorrect = picks[index] === q.answer;
  const score = picks.filter((pick, i) => pick === questions[i].answer).length;

  useEffect(() => {
    if (answered) nextRef.current?.focus({ preventScroll: true });
  }, [answered, index]);

  useEffect(() => {
    if (answered || finished) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      const option = q.options[Number(e.key) - 1];
      if (option) setPicks((prev) => [...prev, option]);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [answered, finished, q]);

  const missed = new Set(
    questions.filter((x, i) => picks[i] !== x.answer).map((x) => x.pattern.id),
  );
  const asked = patterns.filter((p) => questions.some((x) => x.pattern.id === p.id));

  const next = () => {
    if (index + 1 === questions.length) {
      for (const p of asked) {
        if (!missed.has(p.id) && !progress.readPatternIds.includes(p.id)) onToggleRead(p.id);
      }
    }
    setIndex(index + 1);
  };

  const restart = () => {
    setQuestions(buildPatternQuestions(patterns, progress));
    setPicks([]);
    setIndex(0);
  };

  if (finished) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h3 className="text-center text-2xl font-extrabold text-slate-900">句型練習完成！</h3>
        <p className="mt-2 text-center text-sm text-slate-600" role="status">
          答對 <span className="font-extrabold text-emerald-700">{score}</span> / {questions.length} 題
        </p>
        <ul className="mt-5 space-y-2">
          {asked.map((p) => (
            <li
              key={p.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 px-4 py-3 text-sm"
            >
              <span className="min-w-0 font-bold text-slate-900">{p.title}</span>
              {missed.has(p.id) ? (
                <span className="shrink-0 text-xs font-bold text-rose-700">再讀一次</span>
              ) : (
                <span className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" />
                  已讀通
                </span>
              )}
            </li>
          ))}
        </ul>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
          >
            回到句型拆解
          </button>
          <button
            type="button"
            onClick={restart}
            className={`inline-flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-sm font-bold ${accent.solidBg}`}
          >
            <RotateCcw className="h-4 w-4" />
            再練一次
          </button>
        </div>
      </div>
    );
  }

  const { pattern, token } = q;
  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="flex items-center justify-between text-xs font-bold text-slate-500">
        <span>
          句型練習・第 {index + 1} / {questions.length} 題
        </span>
        <span className="flex items-center gap-3">
          <span className="text-emerald-700">目前答對 {score} 題</span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-slate-600 transition hover:bg-slate-50"
          >
            離開練習
          </button>
        </span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
        <div
          className={`h-full rounded-full transition-all ${accent.bar}`}
          style={{ width: `${((index + 1) / questions.length) * 100}%` }}
        />
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
        <span
          className={`rounded-md border px-2 py-0.5 text-xs font-bold ${LEVEL_META[pattern.level].badgeClass}`}
        >
          {LEVEL_META[pattern.level].shortLabel}
        </span>

        <div
          className={`mt-4 ${
            pattern.renderMode === 'katex'
              ? 'rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 text-center'
              : ''
          }`}
        >
          <SymbolDisplay
            value={pattern.expr}
            latex={pattern.renderMode === 'katex' ? pattern.expr : undefined}
            renderMode={pattern.renderMode}
            size="block"
          />
        </div>

        <div className="my-4 flex flex-wrap items-center gap-2 text-sm font-bold text-slate-900">
          {token ? (
            <>
              這一句裡的
              <span className="max-w-full rounded-md bg-slate-100 px-2 py-1">
                <SymbolDisplay
                  value={token.part}
                  latex={token.renderMode === 'katex' ? token.part : undefined}
                  renderMode={token.renderMode ?? pattern.renderMode}
                  size="sm"
                />
              </span>
              有什麼作用？
            </>
          ) : (
            '整句是什麼意思？'
          )}
        </div>

        {/* 每題重新建立選項，相同的選項才不會殘留上一題的顏色 */}
        <div key={index} className="grid gap-3">
          {q.options.map((option, i) => (
            <button
              key={option}
              type="button"
              disabled={answered}
              data-key={i + 1}
              aria-keyshortcuts={String(i + 1)}
              onClick={() => setPicks([...picks, option])}
              className={`${KEY_HINT} rounded-2xl border-2 px-4 py-3 text-left text-sm leading-relaxed text-slate-900 transition sm:pl-8 ${optionStyle(
                answered,
                option === q.answer,
                option === picks[index],
              )}`}
            >
              {option}
            </button>
          ))}
        </div>

        {!answered && (
          <p className="mt-3 hidden text-center text-xs text-slate-500 sm:block">可按數字鍵作答</p>
        )}

        {answered && (
          <div
            role="status"
            className={`mt-5 rounded-2xl border p-4 ${
              isCorrect ? 'border-emerald-200 bg-emerald-50' : 'border-rose-200 bg-rose-50'
            }`}
          >
            <div className="flex items-start gap-2 text-sm font-extrabold">
              {isCorrect ? (
                <>
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                  <span className="text-emerald-900">答對了！</span>
                </>
              ) : (
                <>
                  <XCircle className="h-5 w-5 shrink-0 text-rose-600" />
                  <span className="text-rose-900">差一點！正確答案是「{q.answer}」</span>
                </>
              )}
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-700">{pattern.tip}</p>
            <div className="mt-3 flex justify-end">
              <button
                type="button"
                ref={nextRef}
                onClick={next}
                className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold whitespace-nowrap ${accent.solidBg}`}
              >
                {index + 1 === questions.length ? '查看結算' : '下一題'}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
