// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ALL_SYMBOLS } from '../data/all';
import { LINE_MAP } from '../data/lines';
import type { UserProgress } from '../types/learning';
import { speakSymbolReading } from '../utils/speech';
import { FlashcardsView } from './FlashcardsView';
import { SymbolTable } from './SymbolTable';

vi.mock('../utils/speech', () => ({ speakSymbolReading: vi.fn() }));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const line = LINE_MAP['set-theory'];
const symbols = ALL_SYMBOLS.filter((s) => s.lineId === line.id);
const L1 = symbols.filter((s) => s.level === 'L1');
const progressOf = (overrides: Partial<UserProgress> = {}) =>
  ({
    masteredIds: [],
    memorizedIds: [],
    mistakeIds: [],
    practiceCounts: {},
    ...overrides,
  }) as unknown as UserProgress;
const button = (name: string | RegExp) => screen.getByRole('button', { name });

describe('符號總表', () => {
  const setup = (overrides?: Partial<UserProgress>) => {
    const props = { onSelectSymbol: vi.fn(), onPractice: vi.fn() };
    render(<SymbolTable line={line} symbols={symbols} progress={progressOf(overrides)} {...props} />);
    return props;
  };
  const shown = () =>
    screen.queryAllByTitle(/練習進度/).map((e) => e.closest('.group')!.querySelector('button.block')!.textContent);
  const search = (value: string) =>
    fireEvent.change(screen.getByPlaceholderText(/搜尋/), { target: { value } });

  it('級別篩選與標示的數量一致', () => {
    setup();
    expect(shown()).toHaveLength(symbols.length);
    fireEvent.click(button(new RegExp(`入門\\s*${L1.length}$`)));
    expect(shown().sort()).toEqual(L1.map((s) => s.nameZh).sort());
  });

  it('可用名稱、大寫英文或 LaTeX 搜尋；找不到時說明', () => {
    setup();
    const target = symbols.find((s) => s.latex?.startsWith('\\'))!;
    for (const q of [target.nameZh, target.nameEn.toUpperCase(), ` ${target.latex} `]) {
      search(q);
      expect(shown(), q).toContain(target.nameZh);
      expect(shown().length, q).toBeLessThan(symbols.length);
    }
    search('不存在的符號');
    expect(shown()).toEqual([]);
    expect(screen.getByText(/找不到符合條件的符號/)).toBeTruthy();
  });

  it('「只看未掌握」排除已精熟與已記住，保留答錯的', () => {
    const [a, b, c] = symbols;
    setup({ masteredIds: [a.id], memorizedIds: [b.id], mistakeIds: [c.id] });
    fireEvent.click(screen.getByRole('checkbox'));
    expect(shown()).toHaveLength(symbols.length - 2);
    expect(shown()).not.toContain(a.nameZh);
    expect(shown()).not.toContain(b.nameZh);
    expect(shown()).toContain(c.nameZh);
  });

  it('點名稱開啟詳情；點朗讀只朗讀並記一次練習', () => {
    const [s] = symbols;
    const { onSelectSymbol, onPractice } = setup();
    fireEvent.click(button(`朗讀 ${s.nameZh}`));
    expect(speakSymbolReading).toHaveBeenCalledWith(s.spokenZh, s.spokenEn);
    expect(onPractice.mock.calls).toEqual([[s.id]]);
    expect(onSelectSymbol).not.toHaveBeenCalled();
    fireEvent.click(button(s.nameZh));
    expect(onSelectSymbol.mock.calls).toEqual([[s]]);
  });
});

describe('字卡', () => {
  const setup = (overrides?: Partial<UserProgress>) => {
    const props = { onPractice: vi.fn(), onToggleMemorized: vi.fn() };
    render(<FlashcardsView line={line} symbols={symbols} progress={progressOf(overrides)} {...props} />);
    return props;
  };
  const card = () => screen.getByText('點擊翻轉卡片').closest<HTMLElement>('[role="button"]')!;
  const isFlipped = () => screen.queryByText('朗讀') !== null;

  it('翻到背面才算一次練習，翻回正面不算；Enter 與空白鍵也能翻', () => {
    const { onPractice } = setup();
    fireEvent.click(card());
    expect(isFlipped()).toBe(true);
    fireEvent.keyDown(card(), { key: 'Enter' });
    expect(isFlipped()).toBe(false);
    expect(onPractice.mock.calls).toEqual([[symbols[0].id]]);
    fireEvent.keyDown(card(), { key: ' ' });
    expect(onPractice).toHaveBeenCalledTimes(2);
  });

  it('在「朗讀」上按滑鼠或鍵盤都不會翻面', () => {
    setup();
    fireEvent.click(card());
    fireEvent.click(button('朗讀'));
    expect(speakSymbolReading).toHaveBeenCalledWith(symbols[0].spokenZh, symbols[0].spokenEn);
    // 事件若被取消，瀏覽器就不會把 Enter 轉成點擊
    expect(fireEvent.keyDown(button('朗讀'), { key: 'Enter' })).toBe(true);
    expect(isFlipped()).toBe(true);
  });

  it('前後切換會循環，並回到正面', () => {
    setup();
    fireEvent.click(card());
    fireEvent.click(button('上一張'));
    expect(isFlipped()).toBe(false);
    expect(screen.getByText(`${symbols.length} / ${symbols.length}`)).toBeTruthy();
    fireEvent.click(button('下一張'));
    expect(screen.getByText(`1 / ${symbols.length}`)).toBeTruthy();
  });

  it('切換級別只留該級別；洗牌後每張仍恰好出現一次', () => {
    setup();
    fireEvent.click(button(/^正面：符號/));
    fireEvent.click(button(new RegExp(`入門 \\(${L1.length}\\)$`)));
    const walk = () =>
      L1.map(() => {
        const name = card().querySelector('.text-2xl')!.textContent;
        fireEvent.click(button('下一張'));
        return name;
      });
    const names = L1.map((s) => s.nameZh);
    expect(walk()).toEqual(names);
    fireEvent.click(button('隨機洗牌'));
    const shuffled = walk();
    expect(shuffled).not.toEqual(names);
    expect(shuffled.sort()).toEqual(names.sort());
  });

  it('標記的是目前這張，並依進度顯示狀態', () => {
    const { onToggleMemorized } = setup({ memorizedIds: [symbols[1].id] });
    fireEvent.click(button('標記已記住'));
    expect(onToggleMemorized.mock.calls).toEqual([[symbols[0].id]]);
    fireEvent.click(button('下一張'));
    expect(button('已記住')).toBeTruthy();
  });
});
