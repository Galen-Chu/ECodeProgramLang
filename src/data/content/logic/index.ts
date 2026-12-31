import { content as syllogism } from './syllogism';
import { content as fol } from './fol';
import { content as modal } from './modal';
import { content as proofTheory } from './proof-theory';
import { content as fuzzyLinear } from './fuzzy-linear';
import type { LineContent } from '../../../types/learning';

// 哲學邏輯月台：順序同 lines.ts
export const LINE_CONTENTS: LineContent[] = [
  syllogism,
  fol,
  modal,
  proofTheory,
  fuzzyLinear,
];
