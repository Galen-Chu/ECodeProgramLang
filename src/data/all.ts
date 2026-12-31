import { LINE_CONTENTS as conlang } from './content/conlang';
import { LINE_CONTENTS as logic } from './content/logic';
import { LINE_CONTENTS as markup } from './content/markup';
import { LINE_CONTENTS as math } from './content/math';
import { LINE_CONTENTS as programming } from './content/programming';
import { LINE_CONTENTS as semiformal } from './content/semiformal';
import type { CodeExercise, FormulaExercise, ReadingPattern, SymbolItem } from '../types/learning';

/**
 * 全部課程內容（同步載入）。只給測試與 scripts/ 使用——
 * 畫面元件請用 data/index 的 useCurriculum，否則所有內容會被打包進首頁。
 */
const ALL = [logic, math, programming, markup, semiformal, conlang].flat();

export const ALL_SYMBOLS: SymbolItem[] = ALL.flatMap((c) => c.symbols);
export const READING_PATTERNS: ReadingPattern[] = ALL.flatMap((c) => c.patterns);
const codeOf = (contents: typeof ALL): CodeExercise[] => contents.flatMap((c) => c.codeExercises ?? []);
/** 程式實戰（3番線） */
export const CODE_EXERCISES = codeOf(programming);
/** 語法實戰（4番線） */
export const MARKUP_EXERCISES = codeOf(markup);
/** 判讀實戰（5、6番線） */
export const NOTATION_EXERCISES = codeOf([...semiformal, ...conlang]);
/** 演算實戰（1、2番線） */
export const FORMULA_EXERCISES: FormulaExercise[] = ALL.flatMap((c) => c.formulaExercises ?? []);
export const SYMBOL_MAP: Record<string, SymbolItem | undefined> = Object.fromEntries(
  ALL_SYMBOLS.map((s) => [s.id, s]),
);
