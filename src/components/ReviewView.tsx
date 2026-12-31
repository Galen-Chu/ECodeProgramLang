import { ArrowRight, Repeat, TrainFront } from 'lucide-react';
import { useMemo } from 'react';
import { knownSymbolIds, linesOfSymbols, useBackgroundCurriculum } from '../data';
import { getDueReviewIds } from '../hooks/useProgress';
import { useQuizSession } from '../hooks/useQuizSession';
import type { SymbolItem, UserProgress } from '../types/learning';
import { buildReviewQuestions } from '../utils/quizQuestions';
import { QuizRunner } from './QuizRunner';

/** 一輪的題數；到期更多時分成幾輪 */
const ROUND_SIZE = 10;

interface ReviewViewProps {
  progress: UserProgress;
  onBackToHub: () => void;
  onCompleteQuiz: (correctIds: string[], wrongIds: string[], isPerfect: boolean) => void;
}

export function ReviewView({ progress, onBackToHub, onCompleteQuiz }: ReviewViewProps) {
  const quiz = useQuizSession('review', onCompleteQuiz);
  const dueIds = useMemo(() => knownSymbolIds(getDueReviewIds(progress)), [progress]);
  const round = dueIds.slice(0, ROUND_SIZE);
  const { data, failed } = useBackgroundCurriculum(linesOfSymbols(round));

  const start = () => {
    if (!data) return;
    const targets = round.map((id) => data.symbolMap[id]).filter((s): s is SymbolItem => Boolean(s));
    quiz.start('review', buildReviewQuestions(targets, data));
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-16">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-3xl items-center gap-2.5 px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={onBackToHub}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-slate-100"
          >
            <TrainFront className="h-3.5 w-3.5" />
            返回車站
          </button>
          <h1 className="text-base font-extrabold text-slate-900 sm:text-lg">今日複習</h1>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 pt-6 sm:px-6">
        {quiz.active ? (
          <QuizRunner
            quiz={quiz.active}
            label="🔁 今日複習"
            showLine
            closeLabel="返回車站"
            onClose={() => {
              quiz.close();
              onBackToHub();
            }}
            restartLabel={`繼續複習（還有 ${dueIds.length} 個）`}
            onRestart={dueIds.length > 0 && data ? start : undefined}
          />
        ) : (
          <section className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <Repeat className="mx-auto h-10 w-10 text-amber-600" aria-hidden="true" />
            {dueIds.length === 0 ? (
              <>
                <h2 className="mt-3 text-xl font-extrabold text-slate-900">今天沒有到期的符號</h2>
                <p className="mt-2 text-sm text-slate-600">
                  做過測驗或練習的符號會排進複習，到期時顯示在首頁。
                </p>
              </>
            ) : (
              <>
                <h2 className="mt-3 text-xl font-extrabold text-slate-900">
                  {dueIds.length} 個符號到期
                </h2>
                <p className="mt-2 text-sm text-slate-600">
                  {dueIds.length > ROUND_SIZE && `每輪 ${ROUND_SIZE} 題，最早到期的先考。`}
                  答對就拉長下次複習的間隔；答錯今天再考一次。
                </p>
                {failed ? (
                  <p role="alert" className="mt-5 text-sm font-bold text-rose-700">
                    題目載入失敗，請重新整理頁面。
                  </p>
                ) : (
                  <button
                    type="button"
                    onClick={start}
                    disabled={!data}
                    className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-indigo-700"
                  >
                    {data ? `開始複習（${round.length} 題）` : '載入中……'}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                )}
              </>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
