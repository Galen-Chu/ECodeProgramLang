// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Suspense } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';
import { LINES, LINE_MAP, PLATFORMS } from '../data';
import { ALL_SYMBOLS, READING_PATTERNS } from '../data/all';
import { normalizeProgress } from '../hooks/useProgress';
import type { UserProgress } from '../types/learning';
import type { ClassroomTab } from '../utils/routes';
import { LineClassroom } from './LineClassroom';

beforeEach(() => localStorage.clear());
afterEach(() => {
  cleanup();
  window.location.hash = '';
});

const symbolsOf = (lineId: string) => ALL_SYMBOLS.filter((s) => s.lineId === lineId);
const button = (name: string | RegExp) => screen.getByRole('button', { name });

async function setup(lineId: string, tab: ClassroomTab, overrides: Partial<UserProgress> = {}) {
  const props = {
    onTabChange: vi.fn(),
    onBackToHub: vi.fn(),
    onSwitchLine: vi.fn(),
    onSelectSymbol: vi.fn(),
    onPractice: vi.fn(),
    onToggleMemorized: vi.fn(),
    onToggleReadPattern: vi.fn(),
    onCompleteQuiz: vi.fn(),
  };
  const progress = { ...normalizeProgress({})!, ...overrides };
  const ui = (t: ClassroomTab) => (
    <Suspense>
      <LineClassroom line={LINE_MAP[lineId]} tab={t} progress={progress} {...props} />
    </Suspense>
  );
  // 課程內容以 use() 讀取，要在非同步 act 裡等它載入
  const { rerender } = await act(async () => render(ui(tab)));
  await screen.findByRole('navigation');
  return { ...props, show: (t: ClassroomTab) => rerender(ui(t)) };
}

describe('路線教室', () => {
  it.each(PLATFORMS.map((p) => [p.id]))('%s 月台的實驗室分頁有內容', async (platformId) => {
    await setup(LINES.find((l) => l.platformId === platformId)!.id, 'lab');
    expect(screen.getByRole('main').querySelectorAll('button').length).toBeGreaterThan(0);
  });

  it('摩斯電碼線先給收發練習，也保留易混淆對決', async () => {
    await setup('morse', 'lab');
    expect(screen.getByRole('region', { name: '摩斯電碼收發' })).toBeTruthy();
    await act(async () => fireEvent.click(button('易混淆對決')));
    expect(await screen.findByText(`${LINE_MAP.morse.name}・易混淆對決`)).toBeTruthy();
  });

  it('程式語言線預設出本線的對決題，也能切換到 Regex 測試器', async () => {
    await setup('rust', 'lab');
    expect(button('互動實驗室').getAttribute('aria-current')).toBe('page');
    expect(await screen.findByText(`${LINE_MAP.rust.name}・易混淆對決`)).toBeTruthy();
    const regex = button('Regex 測試器');
    expect(regex.getAttribute('aria-pressed')).toBe('false');
    fireEvent.click(regex);
    expect(regex.getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByLabelText('正規表達式')).toBeTruthy();
  });

  it('級別篩選標示選取狀態，搜尋框有名稱', async () => {
    await setup('set-theory', 'symbols');
    const all = button(/^全部級別/);
    const l2 = button(/^L2/);
    expect([all, l2].map((b) => b.getAttribute('aria-pressed'))).toEqual(['true', 'false']);
    fireEvent.click(l2);
    expect([all, l2].map((b) => b.getAttribute('aria-pressed'))).toEqual(['false', 'true']);
    expect(screen.getByLabelText('搜尋本線符號')).toBeTruthy();
  });

  it('學習路徑依進度標示完成，並帶往對應的分頁', async () => {
    const symbols = symbolsOf('set-theory');
    const L1 = symbols.filter((s) => s.level === 'L1').map((s) => s.id);
    const patterns = READING_PATTERNS.filter((p) => p.lineId === 'set-theory');
    const { onTabChange } = await setup('set-theory', 'home', {
      masteredIds: L1.slice(1),
      memorizedIds: [L1[0]],
      mistakeIds: [symbols.at(-1)!.id],
      readPatternIds: [patterns[0].id],
    });
    expect(button(/L1 入門基礎符號/).textContent).toContain('已完成');
    expect(button(/L2 核心符號/).textContent).toContain('0/');
    expect(button(/句型拆解實戰/).textContent).toContain(`1/${patterns.length}`);
    expect(button(/通過路線測驗/).textContent).toContain('待消滅 1 錯題');
    fireEvent.click(button(/句型拆解實戰/));
    fireEvent.click(button(/通過路線測驗/));
    expect(onTabChange.mock.calls).toEqual([['patterns'], ['quiz']]);
  });

  it('從學習路徑進總表只列該級別；改按上方分頁則列全部', async () => {
    const symbols = symbolsOf('set-theory');
    const { onTabChange, show } = await setup('set-theory', 'home');
    const shown = () => screen.queryAllByTitle(/練習進度/).length;
    fireEvent.click(button(/L2 核心符號/));
    expect(onTabChange).toHaveBeenLastCalledWith('symbols');
    show('symbols');
    expect(shown()).toBe(symbols.filter((s) => s.level === 'L2').length);
    fireEvent.click(button(/^符號總表/));
    expect(shown()).toBe(symbols.length);
  });

  it('同月台轉乘會開啟另一條線的符號總表', async () => {
    window.location.hash = '#/line/morse';
    render(<App />);
    const target = LINE_MAP.braille;
    fireEvent.click(await screen.findByRole('button', { name: `${target.code} ${target.name}` }, { timeout: 10_000 }));
    await vi.waitFor(() => expect(window.location.hash).toBe('#/line/braille/symbols'));
    expect(await screen.findByRole('heading', { name: target.name, level: 1 })).toBeTruthy();
  }, 15_000);
});
