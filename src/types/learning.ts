export type PlatformId =
  | 'logic'
  | 'math'
  | 'programming'
  | 'markup'
  | 'semiformal'
  | 'conlang';

export type ProgSystemId =
  | 'hardware'
  | 'systems'
  | 'oop'
  | 'functional'
  | 'scripting'
  | 'declarative'
  | 'array';

export type DifficultyLevel = 'L1' | 'L2' | 'L3';

export type RenderMode = 'katex' | 'code';

export type AccentTheme =
  | 'indigo'
  | 'violet'
  | 'emerald'
  | 'teal'
  | 'amber'
  | 'sky'
  | 'orange'
  | 'fuchsia'
  | 'rose'
  | 'cyan';

export interface PlatformConfig {
  id: PlatformId;
  platformNumber: string;
  name: string;
  enName: string;
  description: string;
  accent: AccentTheme;
}

export interface LineConfig {
  id: string;
  code: string;
  yearBadge?: string;
  platformId: PlatformId;
  subGroup?: 'universal' | 'dialect';
  progSystemId?: ProgSystemId;
  name: string;
  enName: string;
  tagline: string;
  badgeGlyph: string;
  accent: AccentTheme;
  mascot: {
    emoji: string;
    name: string;
    greeting: string;
  };
  defaultRenderMode: RenderMode;
}

export interface LineHistory {
  year: string;
  creators: string;
  ancestors: string[];
  crossInfluences?: string[];
  motive: string;
  symbolEvolution: string;
  crossPlatformLink?: string;
}

export interface HistoricalAncestor {
  id: string;
  name: string;
  year: string;
  creators: string;
  systemId: ProgSystemId | 'markup';
  motive: string;
  legacySymbols: string[];
  descendantLineIds: string[];
  note: string;
}

export interface ConfusableItem {
  symbol: string;
  targetId?: string;
  diff: string;
}

export interface CrossLangEquiv {
  lang: string;
  syntax: string;
  note?: string;
}

export interface SymbolItem {
  id: string;
  lineId: string;
  symbol: string;
  altSymbols?: string[];
  latex?: string;
  svgKey?: string;
  unicode?: string;
  renderMode: RenderMode;
  nameZh: string;
  nameEn: string;
  spokenZh: string;
  spokenEn: string;
  level: DifficultyLevel;
  category: string;
  summary: string;
  explanation: string;
  example: {
    expr: string;
    renderMode: RenderMode;
    readingZh: string;
    note?: string;
  };
  confusables?: ConfusableItem[];
  crossLang?: CrossLangEquiv[];
  tags?: string[];
}

export interface ReadingToken {
  part: string;
  renderMode?: RenderMode;
  role: string;
  meaning: string;
}

export interface ReadingPattern {
  id: string;
  lineId: string;
  level: DifficultyLevel;
  category: string;
  title: string;
  expr: string;
  renderMode: RenderMode;
  readingZh: string;
  tokens: ReadingToken[];
  tip: string;
}

/** 實戰題的空格標記 */
export const BLANK = '▢';

/**
 * 測驗模式 D 的實戰題：預測結果（output）與填空（blank）。
 * 程式語言題的答案與每個錯誤選項都實際執行過；標記語言用解析器或瀏覽器驗證過；
 * 專門記號與人工語言能計算的都驗算過，規則題與課文對照。新增或修改時請同樣先確認。
 */
export interface CodeExercise {
  /** 這題考的符號；答對或答錯會記到它的進度 */
  symbolId: string;
  /** 路線包含多種語言或方言時，標明程式碼用的是哪一種 */
  lang?: string;
  kind: 'output' | 'blank';
  /** 填空題以 ▢ 標示空格 */
  code: string;
  /** 不使用預設問句時的題目 */
  ask?: string;
  answer: string;
  /** 填空題填對之後的輸出；用 ask 說明目標時可省略 */
  output?: string;
  wrong: string[];
  why: string;
}

/**
 * 邏輯與數學路線的「演算實戰」題：求值或判斷（value）與填空（blank）。
 * 能計算的題目，答案與錯誤選項都用程式驗算過；概念題對照定義檢查。新增或修改時請同樣先驗算。
 * expr、answer、wrong 都是 KaTeX 字串；填空題以 ▢ 標示空格。
 */
export interface FormulaExercise {
  /** 這題考的符號；答對或答錯會記到它的進度 */
  symbolId: string;
  kind: 'value' | 'blank';
  /** 不使用預設問句「結果是多少？」時的題目 */
  ask?: string;
  expr: string;
  answer: string;
  wrong: string[];
  why: string;
}

/** 單一路線的課程內容（src/data/content/<月台>/<路線>.ts） */
export interface LineContent {
  symbols: SymbolItem[];
  patterns: ReadingPattern[];
  /** 程式、標記、專門記號與人工語言路線的實戰題 */
  codeExercises?: CodeExercise[];
  /** 邏輯與數學路線的實戰題 */
  formulaExercises?: FormulaExercise[];
}

export interface ReviewState {
  /** ISO 日期（YYYY-MM-DD）：下次應複習日 */
  due: string;
  /** 目前間隔（天）；0＝今天待重練 */
  interval: number;
}

export interface UserProgress {
  practiceCounts: Record<string, number>;
  masteredIds: string[];
  memorizedIds: string[];
  readPatternIds: string[];
  mistakeIds: string[];
  xp: number;
  quizzesCompleted: number;
  perfectQuizzes: number;
  streakDays: number;
  lastActiveDate: string;
  /** 間隔重複排程（SM-2 精簡版：答對間隔倍增、答錯歸零） */
  review: Record<string, ReviewState>;
}

export const LEVEL_META: Record<
  DifficultyLevel,
  { label: string; shortLabel: string; desc: string; badgeClass: string }
> = {
  L1: {
    label: 'L1 入門基礎',
    shortLabel: 'L1 入門',
    desc: '核心高頻符號，零基礎即可建立直覺',
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  },
  L2: {
    label: 'L2 進階核心',
    shortLabel: 'L2 進階',
    desc: '大學課程與實務開發最常遇到的抽象符號',
    badgeClass: 'bg-sky-100 text-sky-800 border-sky-200',
  },
  L3: {
    label: 'L3 專業形式',
    shortLabel: 'L3 專業',
    desc: '高階形式系統、型別理論與專業文獻符號',
    badgeClass: 'bg-violet-100 text-violet-800 border-violet-200',
  },
};
