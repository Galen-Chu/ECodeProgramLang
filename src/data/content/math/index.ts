import { content as setTheory } from './set-theory';
import { content as analysis } from './analysis';
import { content as geometry } from './geometry';
import { content as algebra } from './algebra';
import { content as probStat } from './prob-stat';
import { content as mathPhysics } from './math-physics';
import { content as category } from './category';
import type { LineContent } from '../../../types/learning';

// 數學語言月台：順序同 lines.ts
export const LINE_CONTENTS: LineContent[] = [
  setTheory,
  analysis,
  geometry,
  algebra,
  probStat,
  mathPhysics,
  category,
];
