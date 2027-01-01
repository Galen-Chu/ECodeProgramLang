import { useEffect, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, RotateCcw, Swords, Trophy, XCircle } from 'lucide-react';
import { ALL_LINE_IDS, LINES, LINE_MAP, linesOfSymbols, useCurriculum } from '../../data';
import { buildLineDuel, buildMixedDuel } from '../../utils/duelQuestions';
import { FitWidth } from '../FitWidth';
import { NotationText } from '../NotationText';
import { SymbolDisplay } from '../SymbolDisplay';

interface ConfusableDuelLabProps {
  /** 只出這條線的題目；不指定時混合所有路線 */
  lineId?: string;
  onEarnXp?: (xp: number) => void;
}

/** 對決會用到的課程內容：本線，加上易混淆符號所在的路線 */
function useDuelSource(lineId: string | undefined) {
  const own = useCurriculum(lineId ? [lineId] : ALL_LINE_IDS);
  const rivals = own.symbols.flatMap((s) => (s.confusables ?? []).map((c) => c.targetId));
  return useCurriculum(lineId ? [lineId, ...linesOfSymbols(rivals)] : ALL_LINE_IDS);
}

export function ConfusableDuelLab({ lineId, onEarnXp }: ConfusableDuelLabProps) {
  const source = useDuelSource(lineId);
  const line = lineId ? LINE_MAP[lineId] : undefined;
  const newRound = () => (line ? buildLineDuel(line, source) : buildMixedDuel(LINES, source));
  const [questions, setQuestions] = useState(newRound);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const q = questions[idx];

  // 作答後選項停用，把焦點移到下一題按鈕，鍵盤操作才不會中斷
  const nextRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (picked !== null) nextRef.current?.focus({ preventScroll: true });
  }, [picked]);

  const handlePick = (symbol: string) => {
    if (picked !== null) return;
    setPicked(symbol);
    if (symbol === q.answer) {
      setScore((s) => s + 1);
    }
  };

  const handleNext = () => {
    if (idx + 1 >= questions.length) {
      setDone(true);
      onEarnXp?.(score * 15);
    } else {
      setIdx((i) => i + 1);
      setPicked(null);
    }
  };

  const handleRestart = () => {
    setQuestions(newRound());
    setIdx(0);
    setPicked(null);
    setScore(0);
    setDone(false);
  };

  if (done) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-xs">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-100 text-rose-600">
          <Trophy className="h-8 w-8" />
        </div>
        <h3 className="text-2xl font-extrabold text-slate-900">
          易混淆對決完成！
        </h3>
        <p className="mt-2 text-sm text-slate-600">
          你成功識破了{' '}
          <span className="font-extrabold text-emerald-700">{score}</span> /{' '}
          {questions.length} 個容易混淆的陷阱符號！
        </p>
        <button
          type="button"
          onClick={handleRestart}
          className="mt-6 inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-slate-800"
        >
          <RotateCcw className="h-4 w-4" />
          換一輪題目再戰
        </button>
      </div>
    );
  }

  const isAnswered = picked !== null;
  const isCorrect = picked === q.answer;

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-rose-200 bg-rose-50/70 px-5 py-3.5">
        <div className="flex items-center gap-2 text-xs font-extrabold text-rose-900">
          <Swords className="h-4 w-4 text-rose-600" />
          {line ? `${line.name}・易混淆對決` : '互動實驗室 C・跨領域易混淆符號專項特訓'}
        </div>
        <div className="text-xs font-bold text-rose-800">
          第 {idx + 1} / {questions.length} 題・已識破 {score} 題
        </div>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <span className="inline-block rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700">
          {q.domain}
        </span>
        <h3 className="mt-3 text-lg font-extrabold leading-relaxed text-slate-900">
          <NotationText value={q.prompt} />
        </h3>
        {q.clue && (
          <p className="mt-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm leading-relaxed text-slate-800 [overflow-wrap:anywhere]">
            <NotationText value={q.clue} spoken />
          </p>
        )}

        <div className="mt-6 grid grid-cols-2 gap-3">
          {q.options.map((opt) => {
            const isRight = opt.symbol === q.answer;
            const isPicked = picked === opt.symbol;
            let style =
              'border-slate-200 bg-white hover:border-slate-400 hover:bg-slate-50';
            if (isAnswered) {
              if (isRight) {
                style = 'border-emerald-500 bg-emerald-50 ring-1 ring-emerald-500';
              } else if (isPicked) {
                style = 'border-rose-500 bg-rose-50 ring-1 ring-rose-500';
              } else {
                style = 'border-slate-200 bg-slate-100';
              }
            }
            return (
              <button
                key={opt.symbol}
                type="button"
                disabled={isAnswered}
                onClick={() => handlePick(opt.symbol)}
                className={`flex min-h-24 min-w-0 flex-col items-center justify-center gap-1.5 rounded-2xl border-2 p-4 transition ${style}`}
              >
                <div className="w-full text-center text-slate-900">
                  {opt.svgKey || opt.renderMode === 'katex' ? (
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
                    <SymbolDisplay value={opt.symbol} renderMode="code" size="tile" />
                  )}
                </div>
                {isAnswered && opt.hint && (
                  <span className="text-[11px] font-semibold text-slate-500">
                    {opt.hint}
                  </span>
                )}
              </button>
            );
          })}
        </div>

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
                  <span className="text-emerald-900">精準識破！完全沒掉進陷阱</span>
                </>
              ) : (
                <>
                  <XCircle className="h-5 w-5 text-rose-600" />
                  <span className="text-rose-900">答案是「{q.answer}」。看看關鍵差異：</span>
                </>
              )}
            </div>
            <p className="mt-2 text-xs leading-relaxed whitespace-pre-line text-slate-700 [overflow-wrap:anywhere]">
              <NotationText value={q.explanation} />
            </p>
            <div className="mt-3 flex justify-end">
              <button
                ref={nextRef}
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800"
              >
                {idx + 1 >= questions.length ? '查看總結' : '下一組對決'}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
