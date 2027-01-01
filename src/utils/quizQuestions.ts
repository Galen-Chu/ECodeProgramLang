import type { Curriculum } from '../data';
import type { CodeExercise, FormulaExercise, PlatformId, SymbolItem, UserProgress } from '../types/learning';

export type QuizMode =
  | 'symbol-to-meaning'
  | 'meaning-to-symbol'
  | 'confusable-trap'
  | 'code-practice'
  | 'formula-practice'
  | 'mistake-monster'
  | 'review';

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

export type QuizQuestion = SymbolQuestion | CodeQuestion | FormulaQuestion;

export const answerOf = (q: QuizQuestion) => ('exercise' in q ? q.exercise.answer : q.target.id);

export function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/** 抽一輪題目：沒答過的符號優先，其次是答錯還沒改正的，最後才是答對過的；同一級隨機 */
export function pickRound<T>(
  items: T[],
  idOf: (item: T) => string,
  { masteredIds, mistakeIds }: Pick<UserProgress, 'masteredIds' | 'mistakeIds'>,
  max: number,
): T[] {
  const mastered = new Set(masteredIds);
  const mistakes = new Set(mistakeIds);
  const rank = (item: T) => {
    const id = idOf(item);
    return mistakes.has(id) ? 1 : mastered.has(id) ? 2 : 0;
  };
  return shuffleArray(items)
    .sort((a, b) => rank(a) - rank(b))
    .slice(0, max);
}

export function buildQuestions(
  pool: SymbolItem[],
  distractorPool: SymbolItem[],
  mode: Exclude<QuizMode, 'code-practice' | 'formula-practice' | 'review'>,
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

const NOTATION_COPY: Partial<Record<PlatformId, typeof CODE_COPY>> = {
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

/** 實戰題一輪最多幾題；題目較多的路線每輪抽一部分 */
export const PRACTICE_ROUND = 10;

export const practiceCountLabel = (total: number) =>
  total > PRACTICE_ROUND ? `每輪 ${PRACTICE_ROUND} 題，共 ${total} 題` : `${total} 題`;

export function buildCodeQuestions(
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

export function buildFormulaQuestions(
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

export const practiceCopy = (platformId: PlatformId | undefined) =>
  (platformId && NOTATION_COPY[platformId]) || CODE_COPY;

/** 今日複習：每個符號一題，有實戰題時約一半機會出實戰題，其餘考意義或符號 */
export function buildReviewQuestions(targets: SymbolItem[], curriculum: Curriculum): QuizQuestion[] {
  const map = new Map(targets.map((s) => [s.id, s]));
  const practice = new Map<string, QuizQuestion>(
    [
      ...buildCodeQuestions(curriculum.codeExercises, map),
      ...buildFormulaQuestions(curriculum.formulaExercises, map),
    ].map((q) => [q.target.id, q]),
  );
  return shuffleArray(targets).flatMap((target) => {
    const exercise = practice.get(target.id);
    if (exercise && Math.random() < 0.5) return [exercise];
    const sameLine = curriculum.symbols.filter((s) => s.lineId === target.lineId);
    const mode = Math.random() < 0.5 ? 'symbol-to-meaning' : 'meaning-to-symbol';
    return buildQuestions([target], sameLine, mode, curriculum.symbolMap);
  });
}
