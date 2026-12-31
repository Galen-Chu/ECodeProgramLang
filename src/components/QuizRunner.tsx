import { useEffect, useRef } from 'react';
import { ArrowRight, CheckCircle2, RotateCcw, Sparkles, Trophy, XCircle } from 'lucide-react';
import { LINE_MAP } from '../data';
import type { QuizSession } from '../hooks/useQuizSession';
import { BLANK, LEVEL_META, type CodeExercise, type FormulaExercise } from '../types/learning';
import { ACCENT_STYLES } from '../utils/accent';
import { answerOf, practiceCopy } from '../utils/quizQuestions';
import { FitWidth } from './FitWidth';
import { NotationText } from './NotationText';
import { SymbolDisplay } from './SymbolDisplay';

function FormulaPrompt({ exercise, revealed }: { exercise: FormulaExercise; revealed: boolean }) {
  const filled = revealed ? `\\boxed{${exercise.answer}}` : '\\boxed{\\;?\\;}';
  return (
    <div className="my-5 space-y-3 text-center">
      <p className="text-left text-sm font-bold text-slate-900">{exercise.ask ?? '結果是多少？'}</p>
      <div className="rounded-2xl bg-slate-50 px-3 py-3 text-sm text-slate-900 ring-1 sm:text-lg ring-slate-200">
        <SymbolDisplay
          value={exercise.expr.replace(BLANK, () => filled)}
          renderMode="katex"
          size="block"
        />
      </div>
    </div>
  );
}

/** 盲文、簡譜等記號筆畫細小，放大字級 */
const NOTATION_TEXT = 'font-code code-plain text-lg';
const CODE_TEXT = 'font-code code-plain text-sm';

function CodePrompt({
  exercise,
  revealed,
  notation,
}: {
  exercise: CodeExercise;
  revealed: boolean;
  notation: boolean;
}) {
  const isBlank = exercise.kind === 'blank';
  const [before, after] = exercise.code.split(BLANK);
  const question =
    exercise.ask ??
    (isBlank ? '空格要填什麼，才會得到下面的輸出？' : '這段程式會輸出什麼？');
  return (
    <div className="my-5 space-y-3">
      <p className="text-sm font-bold text-slate-900">{question}</p>
      <pre tabIndex={0} className={`overflow-x-auto rounded-xl bg-panel px-4 py-3 text-left leading-relaxed text-slate-100 ${notation ? NOTATION_TEXT : CODE_TEXT}`}>
        <code>
          <NotationText value={before} spoken />
          {isBlank && (
            <span className="rounded-md bg-amber-300 px-1.5 py-1.5 font-bold text-slate-950">
              {revealed ? <NotationText value={exercise.answer} spoken /> : '\u2003?\u2003'}
            </span>
          )}
          {after && <NotationText value={after} spoken />}
        </code>
      </pre>
      {isBlank && !exercise.ask && (
        <p className="text-xs font-semibold text-slate-600">
          目標輸出：
          <code className="font-code text-slate-900 code-plain">{exercise.output}</code>
        </p>
      )}
    </div>
  );
}

/** 寬螢幕在選項左上角顯示數字鍵提示；用偽元素，選項的文字內容不變 */
const KEY_HINT =
  'relative sm:before:absolute sm:before:top-1.5 sm:before:left-2.5 sm:before:text-[11px] sm:before:font-bold sm:before:text-slate-500 sm:before:content-[attr(data-key)]';

interface QuizRunnerProps {
  quiz: QuizSession;
  /** 進度列的測驗名稱 */
  label: string;
  /** 題目來自不同路線時，標示每題屬於哪一條 */
  showLine?: boolean;
  closeLabel: string;
  onClose: () => void;
  restartLabel: string;
  /** 省略時結算畫面不顯示再測一次 */
  onRestart?: () => void;
}

/** 測驗進行中與結算畫面；路線測驗與今日複習共用 */
export function QuizRunner({
  quiz,
  label,
  showLine = false,
  closeLabel,
  onClose,
  restartLabel,
  onRestart,
}: QuizRunnerProps) {
  const { questions, index, pickedId, correctIds, wrongIds, pick } = quiz;
  const q = questions[index];
  const line = LINE_MAP[q.target.lineId];
  const accent = ACCENT_STYLES[line?.accent ?? 'indigo'];
  const practice = practiceCopy(line?.platformId);
  const isNotation = line?.platformId === 'semiformal';
  const isAnswered = pickedId !== null;
  const isCorrect = pickedId === answerOf(q);
  const nextRef = useRef<HTMLButtonElement>(null);

  // 作答後選項停用，焦點會消失；移到「下一題」，按 Enter 就能繼續
  useEffect(() => {
    if (isAnswered) nextRef.current?.focus({ preventScroll: true });
  }, [isAnswered, index]);

  useEffect(() => {
    if (isAnswered || quiz.finished) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      const option = q.options[Number(e.key) - 1];
      if (option) pick(typeof option === 'string' ? option : option.id);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isAnswered, quiz.finished, q, pick]);

  // Summary Screen
  if (quiz.finished) {
    const total = questions.length;
    const score = correctIds.length;
    const isPerfect = score === total;

    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 text-amber-600">
          <Trophy className="h-8 w-8" />
        </div>
        <h3 className="text-2xl font-extrabold text-slate-900">
          {isPerfect ? '滿分通關！太神啦！' : '測驗完成！'}
        </h3>
        <p className="mt-2 text-sm text-slate-600">
          本次答對 <span className="font-extrabold text-emerald-700">{score}</span> / {total} 題，獲得{' '}
          <span className="font-extrabold text-amber-700">
            +{score * 10 + (isPerfect ? 30 : 0)} XP
          </span>
        </p>

        {wrongIds.length > 0 && (
          <div className="mt-5 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-left text-xs text-rose-800">
            👾 有 {wrongIds.length} 個符號已被收進「錯題怪獸特訓池」，隨時回來複習打倒牠們！
          </div>
        )}

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
          >
            {closeLabel}
          </button>
          {onRestart && (
            <button
              type="button"
              onClick={onRestart}
              className={`inline-flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-sm font-bold ${accent.solidBg}`}
            >
              <RotateCcw className="h-4 w-4" />
              {restartLabel}
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      {/* Progress bar */}
      <div className="flex items-center justify-between text-xs font-bold text-slate-500">
        <span>
          {label}
          ・第 {index + 1} / {questions.length} 題
        </span>
        <span className="flex items-center gap-3">
          <span className="text-emerald-700">目前答對 {correctIds.length} 題</span>
          <button
            type="button"
            onClick={quiz.finish}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-slate-600 transition hover:bg-slate-50"
          >
            提早結束
          </button>
        </span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
        <div
          className={`h-full rounded-full transition-all ${accent.bar}`}
          style={{ width: `${((index + 1) / questions.length) * 100}%` }}
        />
      </div>

      {/* Question Card */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-3 flex items-center justify-between gap-3">
          <span
            className={`shrink-0 rounded-md border px-2 py-0.5 text-xs font-bold ${LEVEL_META[q.target.level].badgeClass}`}
          >
            {LEVEL_META[q.target.level].shortLabel}
          </span>
          {showLine && line && (
            <span className="mr-auto min-w-0 truncate text-xs font-bold text-slate-600">{line.name}</span>
          )}
          <span className="shrink-0 text-xs font-semibold text-slate-500">
            {q.mode === 'code'
              ? [q.exercise.kind === 'blank' ? '填空' : practice.output, q.exercise.lang]
                  .filter(Boolean)
                  .join('・')
              : q.mode === 'formula'
                ? q.exercise.kind === 'value'
                  ? '求值與判斷'
                  : '填空'
              : q.mode === 'symbol-to-meaning'
                ? '請問這個符號的意義是？'
                : '哪個符號符合下列描述？'}
          </span>
        </div>

        {q.mode === 'code' && (
          <CodePrompt exercise={q.exercise} revealed={isAnswered} notation={isNotation} />
        )}
        {q.mode === 'formula' && <FormulaPrompt exercise={q.exercise} revealed={isAnswered} />}

        <div
          className={
            'exercise' in q ? 'hidden' : 'my-6 flex flex-col items-center justify-center text-center'
          }
        >
          {q.mode === 'symbol-to-meaning' ? (
            <div className="rounded-2xl bg-slate-50 px-8 py-5 ring-1 ring-slate-200">
              <SymbolDisplay
                value={q.target.symbol}
                latex={q.target.latex}
                svgKey={q.target.svgKey}
                renderMode={q.target.renderMode}
                size="hero"
              />
            </div>
          ) : (
            <div className="space-y-2">
              <div className="text-xl font-extrabold text-slate-900">
                {q.target.nameZh}
              </div>
              <p className="max-w-lg text-sm text-slate-600">{q.target.summary}</p>
              <div className="text-xs font-semibold text-slate-500">
                口語讀法：{q.target.spokenZh}
              </div>
            </div>
          )}
        </div>

        {/* Options */}
        <div className="grid gap-3 sm:grid-cols-2">
          {q.options.map((opt, i) => {
            const optId = typeof opt === 'string' ? opt : opt.id;
            const isPicked = pickedId === optId;
            const isRightOption = optId === answerOf(q);
            let stateStyle =
              'border-slate-200 bg-white hover:border-slate-400 hover:bg-slate-50';
            if (isAnswered) {
              if (isRightOption) {
                stateStyle =
                  'border-emerald-500 bg-emerald-50 text-emerald-950 ring-1 ring-emerald-500';
              } else if (isPicked) {
                stateStyle =
                  'border-rose-500 bg-rose-50 text-rose-950 ring-1 ring-rose-500';
              } else {
                stateStyle = 'border-slate-200 bg-slate-100';
              }
            }

            return (
              <button
                key={optId}
                type="button"
                disabled={isAnswered}
                data-key={i + 1}
                aria-keyshortcuts={String(i + 1)}
                onClick={() => quiz.pick(optId)}
                className={`${KEY_HINT} flex min-h-20 min-w-0 flex-col items-start justify-center rounded-2xl border-2 p-4 text-left transition ${stateStyle}`}
              >
                {typeof opt === 'string' && q.mode === 'formula' ? (
                  <div className="flex w-full items-center justify-center text-lg text-slate-900">
                    <FitWidth>
                      <SymbolDisplay value={opt} renderMode="katex" size="tile" />
                    </FitWidth>
                  </div>
                ) : typeof opt === 'string' ? (
                  <code
                    className={`w-full text-center font-bold whitespace-pre-wrap text-slate-900 [overflow-wrap:anywhere] ${isNotation ? NOTATION_TEXT : CODE_TEXT}`}
                  >
                    <NotationText value={opt} spoken />
                  </code>
                ) : q.mode === 'symbol-to-meaning' ? (
                  <>
                    <div className="text-sm font-extrabold text-slate-900">
                      {opt.nameZh}
                    </div>
                    <div className="mt-1 line-clamp-2 text-xs text-slate-600">
                      {opt.summary}
                    </div>
                  </>
                ) : (
                  <div className="flex w-full items-center justify-center py-1 text-slate-900">
                    {opt.renderMode === 'katex' ? (
                      <FitWidth>
                        <SymbolDisplay
                          value={opt.symbol}
                          latex={opt.latex}
                          svgKey={opt.svgKey}
                          renderMode={opt.renderMode}
                          size="tile"
                        />
                      </FitWidth>
                    ) : (
                      <SymbolDisplay
                        value={opt.symbol}
                        latex={opt.latex}
                        svgKey={opt.svgKey}
                        renderMode={opt.renderMode}
                        size="tile"
                      />
                    )}
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {!isAnswered && (
          <p className="mt-3 hidden text-center text-xs text-slate-500 sm:block">可按數字鍵作答</p>
        )}

        {/* Feedback Box */}
        {isAnswered && (
          <div
            role="status"
            className={`mt-5 rounded-2xl border p-4 ${
              isCorrect
                ? 'border-emerald-200 bg-emerald-50'
                : 'border-rose-200 bg-rose-50'
            }`}
          >
            <div className="flex items-center gap-2 text-sm font-extrabold">
              {isCorrect ? (
                <>
                  <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                  <span className="text-emerald-900">答對了！已標記為精熟符號</span>
                </>
              ) : (
                <>
                  <XCircle className="h-5 w-5 text-rose-600" />
                  <span className="text-rose-900">
                    {q.mode === 'formula' ? (
                      <>
                        差一點！正確答案是{' '}
                        <SymbolDisplay value={q.exercise.answer} renderMode="katex" />
                      </>
                    ) : q.mode === 'code'
                      ? <>差一點！正確答案是 <NotationText value={q.exercise.answer} spoken /></>
                      : `差一點！正確答案是「${q.target.nameZh}」（${q.target.symbol}）`}
                  </span>
                </>
              )}
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-700">
              {'exercise' in q ? q.exercise.why : q.target.explanation}
            </p>
            <div className="mt-3 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600">
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-500" />
                {'exercise' in q
                  ? `相關符號：${q.target.symbol}（${q.target.nameZh}）`
                  : `讀法：${q.target.spokenZh} (${q.target.spokenEn})`}
              </span>
              <button
                type="button"
                ref={nextRef}
                onClick={quiz.next}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold whitespace-nowrap ${accent.solidBg}`}
              >
                {index + 1 >= questions.length ? '查看結算' : '下一題'}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
