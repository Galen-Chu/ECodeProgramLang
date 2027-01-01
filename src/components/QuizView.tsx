import { useMemo, useState } from 'react';
import { ArrowRight, Flame } from 'lucide-react';
import { linesOfSymbols, useCurriculum } from '../data';
import { useQuizSession } from '../hooks/useQuizSession';
import {
  LEVEL_META,
  type DifficultyLevel,
  type LineConfig,
  type SymbolItem,
  type UserProgress,
} from '../types/learning';
import { ACCENT_STYLES } from '../utils/accent';
import {
  PRACTICE_ROUND,
  buildCodeQuestions,
  buildFormulaQuestions,
  buildQuestions,
  pickRound,
  practiceCopy,
  practiceCountLabel,
  type QuizMode,
} from '../utils/quizQuestions';
import { QuizRunner } from './QuizRunner';

interface QuizViewProps {
  line: LineConfig;
  symbols: SymbolItem[];
  progress: UserProgress;
  onCompleteQuiz: (
    correctIds: string[],
    wrongIds: string[],
    isPerfect: boolean
  ) => void;
}

export function QuizView({
  line,
  symbols,
  progress,
  onCompleteQuiz,
}: QuizViewProps) {
  const [selectedLevel, setSelectedLevel] = useState<'ALL' | DifficultyLevel>('ALL');
  const quiz = useQuizSession(line.id, onCompleteQuiz);

  const accent = ACCENT_STYLES[line.accent];

  const lineMistakeSymbols = useMemo(
    () => symbols.filter((s) => progress.mistakeIds.includes(s.id)),
    [symbols, progress.mistakeIds]
  );

  // 陷阱題的誘答來自易混淆符號，可能在其他路線
  const trapCurriculum = useCurriculum([
    line.id,
    ...linesOfSymbols(
      symbols.flatMap((s) => (s.confusables ?? []).map((c) => c.targetId))
    ),
  ]);

  const confusableSymbols = useMemo(
    () => symbols.filter((s) => s.confusables && s.confusables.length > 0),
    [symbols]
  );

  const practice = practiceCopy(line.platformId);

  const { codeExercises, formulaExercises } = useCurriculum([line.id]);

  const startQuiz = (mode: Exclude<QuizMode, 'review'>) => {
    const byId = new Map(symbols.map((s) => [s.id, s]));
    if (mode === 'code-practice') {
      quiz.start(mode, buildCodeQuestions(pickRound(codeExercises, (e) => e.symbolId, progress, PRACTICE_ROUND), byId));
      return;
    }

    if (mode === 'formula-practice') {
      quiz.start(mode, buildFormulaQuestions(pickRound(formulaExercises, (e) => e.symbolId, progress, PRACTICE_ROUND), byId));
      return;
    }

    const pool =
      mode === 'mistake-monster'
        ? lineMistakeSymbols
        : mode === 'confusable-trap'
          ? confusableSymbols.length > 0
            ? confusableSymbols
            : symbols
          : selectedLevel === 'ALL'
            ? symbols
            : symbols.filter((s) => s.level === selectedLevel);

    if (pool.length === 0) return;

    const distractorSource =
      mode === 'confusable-trap'
        ? trapCurriculum.symbols
        : symbols;
    const qs = buildQuestions(
      pickRound(pool, (s) => s.id, progress, 8),
      distractorSource,
      mode,
      trapCurriculum.symbolMap,
    );
    quiz.start(mode, qs);
  };

  // Setup Screen
  if (!quiz.active) {
    const levelPoolCount =
      selectedLevel === 'ALL'
        ? symbols.length
        : symbols.filter((s) => s.level === selectedLevel).length;

    return (
      <div className="mx-auto max-w-3xl space-y-6">
        {/* Level selector */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h3 className="text-base font-extrabold text-slate-900">
            1. 選擇測驗難度範圍
          </h3>
          <div className="mt-3 flex flex-wrap gap-2">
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
                  aria-pressed={selectedLevel === lvl}
                  onClick={() => setSelectedLevel(lvl)}
                  className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                    selectedLevel === lvl
                      ? accent.pillActive
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {lvl === 'ALL' ? '全級別綜合' : LEVEL_META[lvl].label} ({count} 題庫)
                </button>
              );
            })}
          </div>
        </div>

        {/* Mode cards */}
        <div className="grid gap-4 sm:grid-cols-3">
          <button
            type="button"
            disabled={levelPoolCount === 0}
            onClick={() => startQuiz('symbol-to-meaning')}
            className={`group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-xs transition hover:-translate-y-0.5 hover:shadow-md ${accent.hoverBorder}`}
          >
            <div>
              <span
                className={`inline-block rounded-lg px-2.5 py-1 text-xs font-bold ${accent.softBg} ${accent.text}`}
              >
                模式 A
              </span>
              <h4 className="mt-3 text-base font-extrabold text-slate-900">
                看符號 → 選名稱與意義
              </h4>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                訓練閱讀文獻與程式碼的即時辨識能力，看到符號立刻反應語意。
              </p>
            </div>
            <div className={`mt-4 inline-flex items-center gap-1 text-xs font-bold ${accent.text}`}>
              開始挑戰 ({Math.min(8, levelPoolCount)} 題)
              <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
            </div>
          </button>

          <button
            type="button"
            disabled={levelPoolCount === 0}
            onClick={() => startQuiz('meaning-to-symbol')}
            className={`group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-xs transition hover:-translate-y-0.5 hover:shadow-md ${accent.hoverBorder}`}
          >
            <div>
              <span
                className={`inline-block rounded-lg px-2.5 py-1 text-xs font-bold ${accent.softBg} ${accent.text}`}
              >
                模式 B
              </span>
              <h4 className="mt-3 text-base font-extrabold text-slate-900">
                看讀法與意義 → 選符號
              </h4>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                訓練精準寫作：根據白話定義與口語讀法挑出唯一正確的形式符號。
              </p>
            </div>
            <div className={`mt-4 inline-flex items-center gap-1 text-xs font-bold ${accent.text}`}>
              開始挑戰 ({Math.min(8, levelPoolCount)} 題)
              <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
            </div>
          </button>

          <button
            type="button"
            disabled={confusableSymbols.length === 0}
            onClick={() => startQuiz('confusable-trap')}
            className="group flex flex-col justify-between rounded-2xl border-2 border-amber-200 bg-amber-50/40 p-5 text-left shadow-xs transition hover:-translate-y-0.5 hover:border-amber-400 hover:shadow-md disabled:opacity-50"
          >
            <div>
              <span className="inline-block rounded-lg bg-amber-700 px-2.5 py-1 text-xs font-bold text-white">
                模式 C・專項陷阱
              </span>
              <h4 className="mt-3 text-base font-extrabold text-slate-900">
                易混淆近親符號辨識
              </h4>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                故意把長相最像的近親符號（跨線對照）放進選項，徹底根除混淆！
              </p>
            </div>
            <div className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-amber-800">
              挑戰陷阱 ({Math.min(8, confusableSymbols.length)} 題)
              <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
            </div>
          </button>
        </div>

        {/* Code practice: predict the output / fill in the blank */}
        {codeExercises.length > 0 && (
          <button
            type="button"
            onClick={() => startQuiz('code-practice')}
            className={`group flex w-full flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-xs transition hover:-translate-y-0.5 hover:shadow-md sm:flex-row sm:items-center ${accent.hoverBorder}`}
          >
            <div>
              <span
                className={`inline-block rounded-lg px-2.5 py-1 text-xs font-bold ${accent.softBg} ${accent.text}`}
              >
                模式 D・{practice.name}
              </span>
              <h4 className="mt-3 text-base font-extrabold text-slate-900">
                {practice.title}
              </h4>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                {practice.desc}
              </p>
            </div>
            <div className={`inline-flex shrink-0 items-center gap-1 text-xs font-bold ${accent.text}`}>
              開始挑戰 ({practiceCountLabel(codeExercises.length)})
              <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
            </div>
          </button>
        )}

        {/* Formula practice: evaluate / fill in the blank */}
        {formulaExercises.length > 0 && (
          <button
            type="button"
            onClick={() => startQuiz('formula-practice')}
            className={`group flex w-full flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-xs transition hover:-translate-y-0.5 hover:shadow-md sm:flex-row sm:items-center ${accent.hoverBorder}`}
          >
            <div>
              <span
                className={`inline-block rounded-lg px-2.5 py-1 text-xs font-bold ${accent.softBg} ${accent.text}`}
              >
                模式 D・演算實戰
              </span>
              <h4 className="mt-3 text-base font-extrabold text-slate-900">
                求值與填空
              </h4>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                讀一條式子，算出結果，或補上缺少的符號。
              </p>
            </div>
            <div className={`inline-flex shrink-0 items-center gap-1 text-xs font-bold ${accent.text}`}>
              開始挑戰 ({practiceCountLabel(formulaExercises.length)})
              <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
            </div>
          </button>
        )}

        {/* Mistake Monster Card */}
        <div className="flex flex-col justify-between gap-4 rounded-2xl border-2 border-rose-200 bg-gradient-to-r from-rose-50 via-white to-amber-50/40 p-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-rose-100 text-2xl">
              👾
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="text-base font-extrabold text-slate-900">
                  錯題怪獸特訓池
                </h4>
                <span className="rounded-full bg-rose-600 px-2 py-0.5 text-xs font-bold text-white">
                  本線 {lineMistakeSymbols.length} 題
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-600">
                {lineMistakeSymbols.length > 0
                  ? '怪獸吃掉了你在這條線答錯的符號！再次答對即可把牠們從怪獸肚子裡救出來。'
                  : '太棒了！這條線目前沒有任何未消滅的錯題，保持下去！'}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={lineMistakeSymbols.length === 0}
            onClick={() => startQuiz('mistake-monster')}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            <Flame className="h-4 w-4" />
            消滅錯題怪獸
          </button>
        </div>
      </div>
    );
  }

  const { mode } = quiz.active;
  const labels: Partial<Record<QuizMode, string>> = {
    'mistake-monster': '👾 錯題怪獸特訓',
    'confusable-trap': '⚔️ 易混淆專項陷阱',
    'code-practice': `⌨️ ${practice.name}`,
    'formula-practice': '🧮 演算實戰',
  };

  return (
    <QuizRunner
      quiz={quiz.active}
      label={labels[mode] ?? '限時無壓測驗'}
      closeLabel="切換模式"
      onClose={quiz.close}
      restartLabel="再測一次"
      onRestart={mode === 'review' ? undefined : () => startQuiz(mode)}
    />
  );
}
