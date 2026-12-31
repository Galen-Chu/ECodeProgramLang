import { content as staffNotation } from './staff-notation';
import { content as chemistry } from './chemistry';
import { content as braille } from './braille';
import { content as morse } from './morse';
import { content as railwaySignalling } from './railway-signalling';
import { content as chessNotation } from './chess-notation';
import { content as ipa } from './ipa';
import { content as labanotation } from './labanotation';
import { content as jianpu } from './jianpu';
import { content as xiangqi } from './xiangqi';
import type { LineContent } from '../../../types/learning';

// 半形式與領域記譜月台：順序同 lines.ts
export const LINE_CONTENTS: LineContent[] = [
  staffNotation,
  chemistry,
  braille,
  morse,
  railwaySignalling,
  chessNotation,
  ipa,
  labanotation,
  jianpu,
  xiangqi,
];
