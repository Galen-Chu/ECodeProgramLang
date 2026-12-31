import { content as esperanto } from './esperanto';
import { content as lojban } from './lojban';
import { content as tokiPona } from './toki-pona';
import type { LineContent } from '../../../types/learning';

// 人工自然語言月台：順序同 lines.ts
export const LINE_CONTENTS: LineContent[] = [
  esperanto,
  lojban,
  tokiPona,
];
