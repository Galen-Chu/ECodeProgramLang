// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LEARNING_TRACKS, LINES, getLineSymbolRefs } from '../data';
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

  it('全站搜尋最多列 8 筆，選取後開啟詳情並清空', async () => {
    const { onSelectGlobalSymbol } = setup();
    const input = screen.getByPlaceholderText<HTMLInputElement>(/全站即時查符號/);
    const results = () => input.parentElement!.querySelectorAll('button');
    fireEvent.change(input, { target: { value: '量詞' } });
    expect(screen.getByRole('status').textContent).toContain('載入課程資料中');
    await vi.waitFor(() => expect(results().length).toBeGreaterThan(0), 10_000);
    fireEvent.change(input, { target: { value: 'e' } });
    expect(results()).toHaveLength(8);
    fireEvent.click(results()[0]);
    expect(onSelectGlobalSymbol).toHaveBeenCalledOnce();
    expect(input.value).toBe('');
    expect(results()).toHaveLength(0);
  }, 15_000);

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
