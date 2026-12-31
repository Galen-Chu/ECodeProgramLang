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

/** 單一路線的課程內容（src/data/content/<月台>/<路線>.ts） */
export interface LineContent {
  symbols: SymbolItem[];
  patterns: ReadingPattern[];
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
