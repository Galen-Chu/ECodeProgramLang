// @vitest-environment happy-dom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { NotationText } from './NotationText';

afterEach(cleanup);

describe('NotationText', () => {
  it('一般文字原樣輸出，不加任何元素', () => {
    const { container } = render(<NotationText value="a < b && c" />);
    expect(container.innerHTML).toBe('a &lt; b &amp;&amp; c');
  });

  it('簡譜音符只留下數字，底線與八度點改用圖形', () => {
    const { container } = render(<NotationText value={'1=C 5\u0332\u0332 1\u0307 6\u0323'} />);
    const notes = [...container.querySelectorAll('[data-note]')];
    expect(container.textContent).toBe('1=C 5 1 6');
    expect(notes.map((n) => n.querySelectorAll('.w-full').length)).toEqual([2, 0, 0]);
    expect(notes.map((n) => n.querySelectorAll('.rounded-full').length)).toEqual([0, 1, 1]);
  });

  it('IPA 附加符號與字母放在同一組，連結弧會含後面的字母', () => {
    const { container } = render(<NotationText value={'n\u0329 / t\u0361s / ma'} />);
    expect(container.textContent).toBe('n\u0329 / t\u0361s / ma');
    expect([...container.querySelectorAll('.font-ipa')].map((e) => e.textContent)).toEqual([
      'n\u0329',
      't\u0361s',
    ]);
  });
});
