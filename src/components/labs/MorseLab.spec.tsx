// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MORSE, toneTimeline, unitMs } from '../../utils/morse';
import { MorseLab } from './MorseLab';

const WPM = 8;
const UNIT = unitMs(WPM);

beforeEach(() => {
  vi.useFakeTimers();
  // 固定出每組的第一題：收報入門是 E，換題後是 T
  vi.spyOn(Math, 'random').mockReturnValue(0);
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const button = (name: string | RegExp) => screen.getByRole('button', { name });
const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms));
const lit = () => document.querySelector('[data-lit]')!.getAttribute('data-lit') === 'true';

function open() {
  const onEarnXp = vi.fn();
  render(<MorseLab onEarnXp={onEarnXp} />);
  return onEarnXp;
}

describe('收報', () => {
  const copy = (text: string) => {
    const input = screen.getByLabelText('抄收的內容');
    fireEvent.change(input, { target: { value: text } });
    fireEvent.submit(input);
  };

  it('燈號依電碼的長短亮起', () => {
    open();
    fireEvent.click(button('播放 A'));
    const { tones, total } = toneTimeline('A', WPM);
    const seen: boolean[] = [];
    for (let t = 0; t < 80 + total + UNIT; t += 10) {
      wait(10);
      seen.push(lit());
    }
    const on = seen.filter(Boolean).length * 10;
    expect(on).toBe(tones.reduce((sum, tone) => sum + tone.duration, 0));
    expect(seen.filter((v, i) => v && !seen[i - 1])).toHaveLength(2);
  });

  it('答對才計分；答錯中斷連對', () => {
    const onEarnXp = open();
    copy('t');
    expect(screen.getByText(/不對/)).toBeTruthy();
    expect(screen.getByText('連對 0 · 答對 0/1')).toBeTruthy();
    copy('e');
    expect(screen.getByText(/答對了/)).toBeTruthy();
    expect(onEarnXp.mock.calls).toEqual([[3]]);
    fireEvent.click(button('下一題'));
    expect(button('從頭播放')).toBeTruthy();
    copy('T');
    expect(screen.getByText('連對 2 · 答對 2/3')).toBeTruthy();
  });

  it('看過答案或空白送出都不計分', () => {
    const onEarnXp = open();
    copy(' ');
    fireEvent.click(button('看答案'));
    copy('E');
    expect(screen.getByText(/答對了/)).toBeTruthy();
    expect(onEarnXp).not.toHaveBeenCalled();
    expect(screen.getByText('連對 0 · 答對 0/0')).toBeTruthy();
  });
});

describe('發報', () => {
  const key = () => button('電鍵');
  const send = (code: string, down = 'pointerDown' as 'pointerDown' | 'keyDown') => {
    for (const mark of code) {
      if (down === 'keyDown') fireEvent.keyDown(key(), { key: ' ' });
      else fireEvent.pointerDown(key(), { button: 0 });
      expect(lit()).toBe(true);
      wait(mark === '—' ? 3 * UNIT : UNIT);
      if (down === 'keyDown') {
        fireEvent.keyDown(key(), { key: ' ', repeat: true });
        fireEvent.keyUp(key(), { key: ' ' });
      } else fireEvent.pointerUp(key());
      expect(lit()).toBe(false);
      wait(UNIT);
    }
    wait(2 * UNIT);
  };
  /** 換到發報後的題目：入門組是 T，短字組是 DE */
  const openSend = (set?: string) => {
    const onEarnXp = open();
    fireEvent.click(button('發報（按）'));
    if (set) fireEvent.click(button(set));
    return { onEarnXp, target: document.querySelector('strong')!.textContent! };
  };

  it.each(['pointerDown', 'keyDown'] as const)('用 %s 按出整個短字，依停頓分開字母', (down) => {
    const { onEarnXp, target } = openSend('短字與簡語');
    expect(target.length).toBeGreaterThan(1);
    for (const letter of target) send(MORSE[letter], down);
    expect(screen.getByText('發對了！')).toBeTruthy();
    expect(onEarnXp.mock.calls).toEqual([[3]]);
    fireEvent.pointerDown(key(), { button: 0 });
    expect(lit()).toBe(false);
  });

  it('發錯顯示正確電碼，重發不計分', () => {
    const { onEarnXp, target } = openSend();
    send('·······');
    expect(screen.getByText('無此碼')).toBeTruthy();
    expect(screen.getByText(/和題目不同/).textContent).toContain(MORSE[target]);
    fireEvent.click(button('重發'));
    send(MORSE[target]);
    expect(screen.getByText('發對了！')).toBeTruthy();
    expect(onEarnXp).not.toHaveBeenCalled();
    expect(screen.getByText('連對 0 · 答對 0/1')).toBeTruthy();
  });

  it('不計時的按鈕：停多久都不會自動結束字母', () => {
    const { onEarnXp, target } = openSend();
    for (const mark of MORSE[target]) {
      fireEvent.click(button(mark === '·' ? /短音/ : /長音/));
      wait(10_000);
    }
    expect(screen.queryByText('發對了！')).toBeNull();
    fireEvent.click(button('字母結束'));
    expect(screen.getByText('發對了！')).toBeTruthy();
    expect(onEarnXp.mock.calls).toEqual([[3]]);
  });

  it('滑鼠只是經過電鍵，不會發出任何點劃', () => {
    openSend();
    fireEvent.pointerLeave(key());
    fireEvent.pointerUp(key());
    wait(1000);
    expect(screen.getByText('你發出的內容').nextElementSibling!.textContent).toBe('');
  });
});
