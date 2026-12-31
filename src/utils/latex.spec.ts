import katex from 'katex';
import { expect, it } from 'vitest';
import { ALL_SYMBOLS } from '../data/all';
import { stackFormulas } from './latex';

it('並排的長公式改成一式一行；短公式與大括號內的間隔不動', () => {
  expect(stackFormulas('\\Box P \\to P,\\quad \\Box P \\to \\Box\\Box P')).toBe(
    '\\begin{gathered}\\Box P \\to P\\\\\\Box P \\to \\Box\\Box P\\end{gathered}',
  );
  for (const same of ['P,\\quad Q', '\\dfrac{P(0) \\quad \\forall n\\,P(n)}{\\forall n\\,P(n) \\to Q}']) {
    expect(stackFormulas(same)).toBe(same);
  }
});

it('所有符號轉換後都能顯示', () => {
  for (const { id, latex } of ALL_SYMBOLS) {
    if (latex) expect(katex.renderToString(stackFormulas(latex), { throwOnError: false }), id).not.toContain('katex-error');
  }
});
