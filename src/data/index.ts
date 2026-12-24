import { LOGIC_SYMBOLS } from './symbolsLogic';
import { LOGIC_EXTENDED_SYMBOLS } from './symbolsLogicExtended';
import { MATH_SYMBOLS } from './symbolsMath';
import { MATH_EXTENDED_SYMBOLS } from './symbolsMathExtended';
import { PROG_UNIVERSAL_SYMBOLS } from './symbolsProgUniversal';
import { PROG_DIALECT_SYMBOLS } from './symbolsProgDialects';
import { EXPANSION_SYMBOLS } from './symbolsExpansion';
import { PROG_EXTENDED_SYMBOLS } from './symbolsProgExtended';
import { PROG_PART_C_SYMBOLS } from './symbolsProgPartC';
import { PROG_WAVE2_SYMBOLS } from './symbolsProgWave2';
import { MARKUP_SYMBOLS } from './symbolsMarkup';
import { MARKUP_EXTENDED_SYMBOLS } from './symbolsMarkupExtended';
import { SEMIFORMAL_SYMBOLS } from './symbolsSemiformal';
import { DEEPENING_SYMBOLS } from './symbolsCurriculumDeepening';
import { CONLANG_SYMBOLS } from './symbolsConlang';
import { COMMUNICATION_SYMBOLS } from './symbolsCommunication';
import { ARRAY_SYMBOLS } from './symbolsArray';
import { ASIAN_SYMBOLS } from './symbolsAsian';
import { L3_MASTERY_SYMBOLS } from './symbolsL3Mastery';
import { READING_PATTERNS as BASE_PATTERNS } from './readingPatterns';
import { EXTENDED_READING_PATTERNS } from './readingPatternsExtended';
import { LOGIC_MATH_READING_PATTERNS } from './readingPatternsLogicMath';
import { PART_C_READING_PATTERNS } from './readingPatternsPartC';
import { SEMIFORMAL_READING_PATTERNS } from './readingPatternsSemiformal';
import { DEEPENING_READING_PATTERNS } from './readingPatternsDeepening';
import { WAVE2_READING_PATTERNS } from './readingPatternsWave2';
import { CONLANG_READING_PATTERNS } from './readingPatternsConlang';
import { COMMUNICATION_READING_PATTERNS } from './readingPatternsCommunication';
import { ARRAY_READING_PATTERNS } from './readingPatternsArray';
import { ASIAN_READING_PATTERNS } from './readingPatternsAsian';
import { DEEPENING2_READING_PATTERNS } from './readingPatternsDeepening2';
import type { ReadingPattern, SymbolItem } from '../types/learning';

export { PLATFORMS, LINES, LINE_MAP } from './lines';
export { PROG_SYSTEMS, HISTORICAL_ANCESTORS, LINE_HISTORY } from './lineage';
export {
  LEARNING_TRACKS,
  LINE_PREREQUISITES,
  getLineDepthBadge,
  type LearningTrack,
} from './learningTracks';

export const READING_PATTERNS: ReadingPattern[] = [
  ...BASE_PATTERNS,
  ...EXTENDED_READING_PATTERNS,
  ...LOGIC_MATH_READING_PATTERNS,
  ...PART_C_READING_PATTERNS,
  ...SEMIFORMAL_READING_PATTERNS,
  ...DEEPENING_READING_PATTERNS,
  ...WAVE2_READING_PATTERNS,
  ...CONLANG_READING_PATTERNS,
  ...COMMUNICATION_READING_PATTERNS,
  ...ARRAY_READING_PATTERNS,
  ...ASIAN_READING_PATTERNS,
  ...DEEPENING2_READING_PATTERNS,
];

export const ALL_SYMBOLS: SymbolItem[] = [
  ...LOGIC_SYMBOLS,
  ...LOGIC_EXTENDED_SYMBOLS,
  ...MATH_SYMBOLS,
  ...MATH_EXTENDED_SYMBOLS,
  ...PROG_UNIVERSAL_SYMBOLS,
  ...PROG_DIALECT_SYMBOLS,
  ...EXPANSION_SYMBOLS,
  ...PROG_EXTENDED_SYMBOLS,
  ...PROG_PART_C_SYMBOLS,
  ...PROG_WAVE2_SYMBOLS,
  ...MARKUP_SYMBOLS,
  ...MARKUP_EXTENDED_SYMBOLS,
  ...SEMIFORMAL_SYMBOLS,
  ...DEEPENING_SYMBOLS,
  ...CONLANG_SYMBOLS,
  ...COMMUNICATION_SYMBOLS,
  ...ARRAY_SYMBOLS,
  ...ASIAN_SYMBOLS,
  ...L3_MASTERY_SYMBOLS,
];

export const SYMBOL_MAP: Record<string, SymbolItem> = Object.fromEntries(
  ALL_SYMBOLS.map((s) => [s.id, s])
);

export function getSymbolsByLine(lineId: string): SymbolItem[] {
  return ALL_SYMBOLS.filter((s) => s.lineId === lineId);
}
