import { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Flame,
  RotateCcw,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react';
import { BLANK, CODE_EXERCISES, type CodeExercise } from '../data/codeExercises';
import { NOTATION_EXERCISES } from '../data/notationExercises';
import { MARKUP_EXERCISES } from '../data/markupExercises';
import { FORMULA_EXERCISES, type FormulaExercise } from '../data/formulaExercises';
import { linesOfSymbols, useCurriculum } from '../data';
import {
  LEVEL_META,
  type DifficultyLevel,
  type LineConfig,
  type PlatformId,
  type SymbolItem,
  type UserProgress,
} from '../types/learning';
import { ACCENT_STYLES } from '../utils/accent';
import { FitWidth } from './FitWidth';
import { NotationText } from './NotationText';
import { SymbolDisplay } from './SymbolDisplay';

type QuizMode =
  | 'symbol-to-meaning'
  | 'meaning-to-symbol'
  | 'confusable-trap'
  | 'code-practice'
  | 'formula-practice'
  | 'mistake-monster';

interface SymbolQuestion {
  target: SymbolItem;
  mode: 'symbol-to-meaning' | 'meaning-to-symbol';
  options: SymbolItem[];
}

interface CodeQuestion {
  target: SymbolItem;
  mode: 'code';
  exercise: CodeExercise;
  options: string[];
}

interface FormulaQuestion {
  target: SymbolItem;
  mode: 'formula';
  exercise: FormulaExercise;
  options: string[];
}

type QuizQuestion = SymbolQuestion | CodeQuestion | FormulaQuestion;

const answerOf = (q: QuizQuestion) => ('exercise' in q ? q.exercise.answer : q.target.id);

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

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function buildQuestions(
  pool: SymbolItem[],
  distractorPool: SymbolItem[],
  mode: Exclude<QuizMode, 'code-practice' | 'formula-practice'>,
  symbolMap: Record<string, SymbolItem | undefined>,
  maxCount = 8
): SymbolQuestion[] {
  const selected = shuffleArray(pool).slice(0, Math.min(maxCount, pool.length));
  return selected.map((target) => {
    let prioritized: SymbolItem[] = [];
    if (mode === 'confusable-trap' && target.confusables) {
      prioritized = target.confusables
        .map((c) => (c.targetId ? symbolMap[c.targetId] : undefined))
        .filter(
          (s): s is SymbolItem =>
            s !== undefined && s.id !== target.id && s.symbol !== target.symbol
        );
    }

    const usedIds = new Set<string>([target.id, ...prioritized.map((s) => s.id)]);
    const fallback = shuffleArray(
      distractorPool.filter((s) => !usedIds.has(s.id) && s.symbol !== target.symbol)
    );
    const others = [...prioritized, ...fallback].slice(0, 3);

    const actualMode: 'symbol-to-meaning' | 'meaning-to-symbol' =
      mode === 'confusable-trap'
        ? 'meaning-to-symbol'
        : mode === 'mistake-monster'
          ? Math.random() > 0.5
            ? 'symbol-to-meaning'
            : 'meaning-to-symbol'
          : mode;
    return {
      target,
      mode: actualMode,
      options: shuffleArray([target, ...others]),
    };
  });
}

/** 模式 D 的說法：程式碼「印出」結果，標記語法與專門記號則是「判讀」 */
const CODE_COPY = {
  name: '程式實戰',
  title: '預測輸出與填空',
  desc: '讀一小段程式，選出它會印出什麼，或補上缺少的語法。答案都實際執行過。',
  output: '預測輸出',
};

const PRACTICE_COPY: Partial<Record<PlatformId, typeof CODE_COPY>> = {
  markup: {
    name: '語法實戰',
    title: '判讀結果與填空',
    desc: '讀一小段語法，選出它的結果，或補上缺少的部分。答案都用解析器或瀏覽器驗證過。',
    output: '判讀結果',
  },
  semiformal: {
    name: '判讀實戰',
    title: '讀記號與填空',
    desc: '讀一小段記號，選出它的意思，或補上缺少的部分。',
    output: '判讀',
  },
  conlang: {
    name: '判讀實戰',
    title: '讀句子與填空',
    desc: '讀一個短句，選出它的意思，或補上缺少的詞。',
    output: '判讀',
  },
};

function buildCodeQuestions(
  exercises: CodeExercise[],
  symbolMap: Map<string, SymbolItem>
): CodeQuestion[] {
  return shuffleArray(exercises).flatMap((exercise) => {
    const target = symbolMap.get(exercise.symbolId);
    if (!target) return [];
    const options = shuffleArray([exercise.answer, ...exercise.wrong]);
    return [{ target, mode: 'code' as const, exercise, options }];
  });
}

function buildFormulaQuestions(
  exercises: FormulaExercise[],
  symbolMap: Map<string, SymbolItem>
): FormulaQuestion[] {
  return shuffleArray(exercises).flatMap((exercise) => {
    const target = symbolMap.get(exercise.symbolId);
    if (!target) return [];
    const options = shuffleArray([exercise.answer, ...exercise.wrong]);
    return [{ target, mode: 'formula' as const, exercise, options }];
  });
}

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
      <pre tabIndex={0} className={`overflow-x-auto rounded-xl bg-slate-900 px-4 py-3 text-left leading-relaxed text-slate-100 ${notation ? NOTATION_TEXT : CODE_TEXT}`}>
        <code>
          <NotationText value={before} spoken />
          {isBlank && (
            <span className="rounded-md bg-amber-300 px-1.5 py-1.5 font-bold text-slate-900">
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

export function QuizView({
  line,
  symbols,
  progress,
  onCompleteQuiz,
}: QuizViewProps) {
  const [selectedLevel, setSelectedLevel] = useState<'ALL' | DifficultyLevel>('ALL');
  const [quizMode, setQuizMode] = useState<QuizMode>('symbol-to-meaning');
  const [questions, setQuestions] = useState<QuizQuestion[] | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [correctIds, setCorrectIds] = useState<string[]>([]);
  const [wrongIds, setWrongIds] = useState<string[]>([]);
  const [finished, setFinished] = useState(false);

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

  const isNotation = line.platformId === 'semiformal';
  const practice = PRACTICE_COPY[line.platformId] ?? CODE_COPY;

  const codeExercises = useMemo(() => {
    const ids = new Set(symbols.map((s) => s.id));
    return [...CODE_EXERCISES, ...MARKUP_EXERCISES, ...NOTATION_EXERCISES].filter((e) => ids.has(e.symbolId));
  }, [symbols]);

  const formulaExercises = useMemo(() => {
    const ids = new Set(symbols.map((s) => s.id));
    return FORMULA_EXERCISES.filter((e) => ids.has(e.symbolId));
  }, [symbols]);

  const beginQuestions = (mode: QuizMode, qs: QuizQuestion[]) => {
    setQuizMode(mode);
    setQuestions(qs);
    setCurrentIdx(0);
    setPickedId(null);
    setCorrectIds([]);
    setWrongIds([]);
    setFinished(false);
  };

  const startQuiz = (mode: QuizMode) => {
    if (mode === 'code-practice') {
      beginQuestions(mode, buildCodeQuestions(codeExercises, new Map(symbols.map((s) => [s.id, s]))));
      return;
    }

    if (mode === 'formula-practice') {
      beginQuestions(mode, buildFormulaQuestions(formulaExercises, new Map(symbols.map((s) => [s.id, s]))));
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
    const qs = buildQuestions(pool, distractorSource, mode, trapCurriculum.symbolMap, 8);
    beginQuestions(mode, qs);
  };

  const handleSelectOption = (optionId: string) => {
    if (!questions || pickedId !== null) return;
    const q = questions[currentIdx];
    setPickedId(optionId);
    if (optionId === answerOf(q)) {
      setCorrectIds((prev) => [...prev, q.target.id]);
    } else {
      setWrongIds((prev) => [...prev, q.target.id]);
    }
  };

  const handleNextQuestion = () => {
    if (!questions) return;
    if (currentIdx + 1 >= questions.length) {
      setFinished(true);
      const isPerfect = wrongIds.length === 0 && correctIds.length === questions.length;
      onCompleteQuiz(correctIds, wrongIds, isPerfect);
    } else {
      setCurrentIdx((i) => i + 1);
      setPickedId(null);
    }
  };

  // Setup Screen
  if (!questions) {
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
              開始挑戰 ({codeExercises.length} 題)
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
                讀一條式子，算出結果，或補上缺少的符號。答案都用程式驗算過。
              </p>
            </div>
            <div className={`inline-flex shrink-0 items-center gap-1 text-xs font-bold ${accent.text}`}>
              開始挑戰 ({formulaExercises.length} 題)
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

  // Summary Screen
  if (finished) {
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
            onClick={() => setQuestions(null)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
          >
            切換模式
          </button>
          <button
            type="button"
            onClick={() => startQuiz(quizMode)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-sm font-bold ${accent.solidBg}`}
          >
            <RotateCcw className="h-4 w-4" />
            再測一次
          </button>
        </div>
      </div>
    );
  }

  // Active Question
  const q = questions[currentIdx];
  const isAnswered = pickedId !== null;
  const isCorrect = pickedId === answerOf(q);

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      {/* Progress bar */}
      <div className="flex items-center justify-between text-xs font-bold text-slate-500">
        <span>
          {quizMode === 'mistake-monster'
            ? '👾 錯題怪獸特訓'
            : quizMode === 'confusable-trap'
              ? '⚔️ 易混淆專項陷阱'
              : quizMode === 'code-practice'
                ? `⌨️ ${practice.name}`
                : quizMode === 'formula-practice'
                  ? '🧮 演算實戰'
                  : '限時無壓測驗'}
          ・第 {currentIdx + 1} / {questions.length} 題
        </span>
        <span className="text-emerald-700">目前答對 {correctIds.length} 題</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
        <div
          className={`h-full rounded-full transition-all ${accent.bar}`}
          style={{ width: `${((currentIdx + 1) / questions.length) * 100}%` }}
        />
      </div>

      {/* Question Card */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-3 flex items-center justify-between">
          <span
            className={`rounded-md border px-2 py-0.5 text-xs font-bold ${LEVEL_META[q.target.level].badgeClass}`}
          >
            {LEVEL_META[q.target.level].shortLabel}
          </span>
          <span className="text-xs font-semibold text-slate-500">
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
          {q.options.map((opt) => {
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
                onClick={() => handleSelectOption(optId)}
                className={`flex min-h-20 min-w-0 flex-col items-start justify-center rounded-2xl border-2 p-4 text-left transition ${stateStyle}`}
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

        {/* Feedback Box */}
        {isAnswered && (
          <div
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
                <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                {'exercise' in q
                  ? `相關符號：${q.target.symbol}（${q.target.nameZh}）`
                  : `讀法：${q.target.spokenZh} (${q.target.spokenEn})`}
              </span>
              <button
                type="button"
                onClick={handleNextQuestion}
                className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold ${accent.solidBg}`}
              >
                {currentIdx + 1 >= questions.length ? '查看結算' : '下一題'}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
