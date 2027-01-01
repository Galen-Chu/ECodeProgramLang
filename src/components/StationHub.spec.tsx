// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LEARNING_TRACKS, LINES, PLATFORMS, getLineSymbolRefs } from '../data';
import { getTodayStr, normalizeProgress } from '../hooks/useProgress';
import type { UserProgress } from '../types/learning';
import { StationHub } from './StationHub';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const ids = (lineId: string) => getLineSymbolRefs(lineId).map((s) => s.id);
const setup = (overrides: Partial<UserProgress> = {}) => {
  const props = {
    onSelectLine: vi.fn(),
    onOpenProgress: vi.fn(),
    onOpenReview: vi.fn(),
    onOpenLabs: vi.fn(),
    onOpenAtlas: vi.fn(),
    onOpenTracks: vi.fn(),
    onSelectGlobalSymbol: vi.fn(),
  };
  const progress = { ...normalizeProgress({})!, ...overrides };
  render(<StationHub progress={progress} {...props} />);
  return props;
};
const lineButton = (name: string) => screen.getByRole('heading', { name, level: 3 }).closest('button')!;

const searchBox = () => screen.getByRole<HTMLInputElement>('textbox', { name: '全站搜尋路線、符號與句型' });
const results = (group: string) => screen.queryByRole('region', { name: `${group}搜尋結果` });
const status = () => screen.getByRole('status').textContent;

describe('車站首頁', () => {
  it('每條路線恰好列出一次，點了開啟該線', () => {
    const { onSelectLine } = setup();
    for (const line of LINES) fireEvent.click(lineButton(line.name));
    expect(onSelectLine.mock.calls.map(([id]) => id)).toEqual(LINES.map((l) => l.id));
  });

  it('路線進度把已精熟與已記住合併計算，同一個符號不重複算', () => {
    const line = LINES.find((l) => l.id === 'python')!;
    const [a, b] = ids(line.id);
    setup({ masteredIds: [a], memorizedIds: [a, b] });
    expect(lineButton(line.name).textContent).toContain(`2/${ids(line.id).length} 已掌握`);
  });

  it('沒有到期的符號就不顯示今日複習', () => {
    setup({ review: { [ids('python')[0]]: { interval: 4, due: '2999-01-01' } } });
    expect(screen.queryByRole('region', { name: '今日複習' })).toBeNull();
  });

  it('今日複習最多列 12 個，其餘只報數量；點符號開啟詳情', async () => {
    const due = [...ids('python'), ...ids('rust')].slice(0, 15);
    const { onOpenReview, onSelectGlobalSymbol } = setup({
      review: Object.fromEntries(due.map((id) => [id, { interval: 0, due: getTodayStr() }])),
    });
    const section = within(screen.getByRole('region', { name: '今日複習' }));
    expect(section.getByRole('heading').textContent).toContain('15 個符號到期');
    expect(section.getByText('另有 3 個')).toBeTruthy();
    fireEvent.click(section.getByRole('button', { name: '開始複習' }));
    expect(onOpenReview).toHaveBeenCalledOnce();
    await vi.waitFor(() => expect(section.getAllByRole('button')).toHaveLength(13));
    fireEvent.click(section.getAllByRole('button')[1]);
    expect(onSelectGlobalSymbol.mock.calls[0][0].id).toBe(due[0]);
  });

  it('路線不必等課程載入就能搜到，點了開啟該線', () => {
    const { onSelectLine } = setup();
    fireEvent.change(searchBox(), { target: { value: 'Rust' } });
    fireEvent.click(within(results('路線')!).getByRole('button', { name: /Rust/ }));
    expect(onSelectLine).toHaveBeenCalledWith('rust');
  });

  it('全站搜尋分組列出符號與句型，可以再顯示更多；選取符號後開啟詳情並清空', async () => {
    const { onSelectGlobalSymbol, onSelectLine } = setup();
    fireEvent.change(searchBox(), { target: { value: '量詞' } });
    expect(status()).toContain('載入課程資料中');
    await vi.waitFor(() => expect(results('符號')).not.toBeNull(), 10_000);

    fireEvent.change(searchBox(), { target: { value: 'e' } });
    const rows = () => within(results('符號')!).getAllByRole('button').length;
    expect(rows()).toBe(9);
    fireEvent.click(within(results('符號')!).getByRole('button', { name: '再顯示 20 筆符號' }));
    expect(rows()).toBe(29);

    fireEvent.change(searchBox(), { target: { value: '貝肯' } });
    expect(status()).toContain('找不到');
    fireEvent.change(searchBox(), { target: { value: '康托爾' } });
    fireEvent.click(within(results('句型')!).getAllByRole('button')[0]);
    expect(onSelectLine).toHaveBeenCalledWith('set-theory', 'patterns');

    fireEvent.change(searchBox(), { target: { value: '量詞' } });
    fireEvent.click(within(results('符號')!).getAllByRole('button')[0]);
    expect(onSelectGlobalSymbol).toHaveBeenCalledOnce();
    expect(searchBox().value).toBe('');
    expect(results('符號')).toBeNull();
  }, 15_000);

  it('按 Esc 清空搜尋', () => {
    setup();
    fireEvent.change(searchBox(), { target: { value: 'Rust' } });
    fireEvent.keyDown(searchBox(), { key: 'Escape' });
    expect(searchBox().value).toBe('');
    expect(results('路線')).toBeNull();
  });

  it('月台選單列出每個月台，點了把焦點移到該月台', () => {
    setup();
    const nav = within(screen.getByRole('navigation', { name: '月台快速跳轉' }));
    for (const [i, p] of PLATFORMS.entries()) {
      fireEvent.click(nav.getByRole('button', { name: new RegExp(`^${i + 1}`) }));
      expect(document.activeElement).toBe(screen.getByRole('region', { name: p.name }));
    }
  });

  it('已經開始的學習路徑排在前面', () => {
    const track = LEARNING_TRACKS.at(-1)!;
    setup({ memorizedIds: [ids(track.lineIds[0])[0]] });
    const started = LEARNING_TRACKS.filter((t) => t.lineIds.includes(track.lineIds[0]));
    const shown = LEARNING_TRACKS.map((t) => t.title)
      .map((title) => ({ title, el: screen.queryByText(title) }))
      .filter((t) => t.el !== null);
    expect(shown).toHaveLength(6);
    const first = shown.sort((x, y) => (x.el!.compareDocumentPosition(y.el!) & 4 ? -1 : 1))[0];
    expect(first.title).toBe(started[0].title);
  });

  it('時鐘每秒更新', () => {
    vi.useFakeTimers({ now: new Date(2027, 0, 1, 9, 5, 7) });
    setup();
    expect(screen.getByText(/🕒/).textContent).toContain('09:05:07');
    act(() => vi.advanceTimersByTime(2000));
    expect(screen.getByText(/🕒/).textContent).toContain('09:05:09');
  });
});
