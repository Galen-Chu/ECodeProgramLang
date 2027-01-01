// @vitest-environment happy-dom
import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ReviewState, UserProgress } from '../types/learning';
import { getDueReviewIds, getLevelInfo, parseBackup, useProgress } from './useProgress';

const KEY = 'symboline_progress_v1';

function isoDaysAgo(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function seedProgress(overrides: Partial<UserProgress>): UserProgress {
  return {
    practiceCounts: {},
    masteredIds: [],
    memorizedIds: [],
    readPatternIds: [],
    mistakeIds: [],
    xp: 0,
    quizzesCompleted: 0,
    perfectQuizzes: 0,
    streakDays: 1,
    lastActiveDate: isoDaysAgo(0),
    review: {},
    ...overrides,
  };
}

beforeEach(() => {
  window.localStorage.clear();
});

describe('useProgress 初始狀態', () => {
  it('無紀錄時回預設值', () => {
    const { result } = renderHook(() => useProgress());
    expect(result.current.progress.xp).toBe(0);
    expect(result.current.progress.streakDays).toBe(1);
    expect(result.current.progress.quizzesCompleted).toBe(0);
  });

  it('localStorage 損壞時安全退回預設值', () => {
    window.localStorage.setItem(KEY, '{{{不是 JSON');
    const { result } = renderHook(() => useProgress());
    expect(result.current.progress.xp).toBe(0);
  });
});

describe('recordPractice 三圓點與 XP', () => {
  it('前三次各 +5 XP（計數 1→2→3），之後每次 +1', () => {
    const { result } = renderHook(() => useProgress());
    for (let i = 0; i < 4; i++) {
      act(() => result.current.recordPractice('sym-test'));
    }
    expect(result.current.progress.practiceCounts['sym-test']).toBe(3);
    expect(result.current.progress.xp).toBe(5 + 5 + 5 + 1);
  });
});

describe('recordQuizOutcome', () => {
  it('答對入 mastered、答錯入錯題池；XP＝答對數×10', () => {
    const { result } = renderHook(() => useProgress());
    act(() => result.current.recordQuizOutcome(['a', 'b'], ['c'], false));
    expect(result.current.progress.masteredIds).toEqual(['a', 'b']);
    expect(result.current.progress.mistakeIds).toEqual(['c']);
    expect(result.current.progress.xp).toBe(20);
  });

  it('答對可移出錯題池；滿分另加 30', () => {
    const { result } = renderHook(() => useProgress());
    act(() => result.current.recordQuizOutcome([], ['c'], false));
    act(() => result.current.recordQuizOutcome(['c'], [], true));
    expect(result.current.progress.mistakeIds).toEqual([]);
    expect(result.current.progress.masteredIds).toContain('c');
    expect(result.current.progress.xp).toBe(10 + 30);
    expect(result.current.progress.perfectQuizzes).toBe(1);
  });
});

describe('連續天數 streak', () => {
  it('昨天有紀錄 → streak +1', () => {
    window.localStorage.setItem(
      KEY,
      JSON.stringify(seedProgress({ streakDays: 3, lastActiveDate: isoDaysAgo(1) })),
    );
    const { result } = renderHook(() => useProgress());
    expect(result.current.progress.streakDays).toBe(4);
  });

  it('中斷兩天以上 → 歸 1', () => {
    window.localStorage.setItem(
      KEY,
      JSON.stringify(seedProgress({ streakDays: 7, lastActiveDate: isoDaysAgo(3) })),
    );
    const { result } = renderHook(() => useProgress());
    expect(result.current.progress.streakDays).toBe(1);
  });
});

describe('跨過午夜不關網頁', () => {
  afterEach(() => vi.useRealTimers());

  function openAt(iso: string) {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(iso));
    return renderHook(() => useProgress());
  }

  it('隔天第一次練習時 streak +1，同一天只加一次', () => {
    const { result } = openAt('2026-03-10T23:50:00');
    act(() => result.current.recordPractice('a'));
    vi.setSystemTime(new Date('2026-03-11T00:10:00'));
    act(() => result.current.recordPractice('b'));
    act(() => result.current.recordQuizOutcome(['b'], [], false));
    expect(result.current.progress.streakDays).toBe(2);
    expect(result.current.progress.lastActiveDate).toBe('2026-03-11');
  });

  it('隔天回到網頁就更新，不必等到練習', () => {
    const { result } = openAt('2026-03-10T23:50:00');
    vi.setSystemTime(new Date('2026-03-11T08:00:00'));
    act(() => void document.dispatchEvent(new Event('visibilitychange')));
    expect(result.current.progress.streakDays).toBe(2);
    expect(JSON.parse(window.localStorage.getItem(KEY) ?? '{}').streakDays).toBe(2);
  });

  it('隔了兩天以上才回來 → 歸 1', () => {
    const { result } = openAt('2026-03-10T12:00:00');
    act(() => result.current.importProgress({ ...result.current.progress, streakDays: 5 }));
    vi.setSystemTime(new Date('2026-03-13T12:00:00'));
    act(() => result.current.addXp(5));
    expect(result.current.progress.streakDays).toBe(1);
  });
});

describe('同時開兩個分頁', () => {
  it('後寫的分頁不會蓋掉另一個分頁的進度', () => {
    const a = renderHook(() => useProgress());
    const b = renderHook(() => useProgress());
    act(() => a.result.current.recordQuizOutcome(['from-a'], [], false));
    act(() => b.result.current.recordQuizOutcome(['from-b'], [], false));
    const stored = JSON.parse(window.localStorage.getItem(KEY) ?? '{}');
    expect(stored.masteredIds).toEqual(['from-a', 'from-b']);
    expect(stored.xp).toBe(20);
  });

  it('另一個分頁寫入後，畫面跟著更新', () => {
    const { result } = renderHook(() => useProgress());
    window.localStorage.setItem(KEY, JSON.stringify(seedProgress({ xp: 120 })));
    act(() => void window.dispatchEvent(new StorageEvent('storage', { key: KEY })));
    expect(result.current.progress.xp).toBe(120);
  });

  it('無法寫入 localStorage 時，進度仍保留在記憶體', () => {
    window.localStorage.setItem(KEY, JSON.stringify(seedProgress({ xp: 50 })));
    const { result } = renderHook(() => useProgress());
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });
    act(() => result.current.addXp(5));
    act(() => result.current.addXp(5));
    spy.mockRestore();
    expect(result.current.progress.xp).toBe(60);
  });
});

describe('重複切換不能刷分', () => {
  it('「已記住」與「讀過」取消時收回分數', () => {
    const { result } = renderHook(() => useProgress());
    for (let i = 0; i < 5; i++) act(() => result.current.toggleMemorized('a'));
    expect(result.current.progress.xp).toBe(10);
    for (let i = 0; i < 4; i++) act(() => result.current.toggleReadPattern('p'));
    expect(result.current.progress.xp).toBe(10);
    expect(result.current.progress.readPatternIds).toEqual([]);
  });

  it('收回分數不會低於 0', () => {
    const { result } = renderHook(() => useProgress());
    act(() => result.current.importProgress(seedProgress({ memorizedIds: ['a'], xp: 3 })));
    act(() => result.current.toggleMemorized('a'));
    expect(result.current.progress.xp).toBe(0);
  });
});

describe('importProgress 與 resetProgress', () => {
  it('匯入直接覆寫並持久化到 localStorage', () => {
    const { result } = renderHook(() => useProgress());
    const imported = seedProgress({ xp: 777, streakDays: 9 });
    act(() => result.current.importProgress(imported));
    expect(result.current.progress.xp).toBe(777);
    const stored = JSON.parse(window.localStorage.getItem(KEY) ?? '{}');
    expect(stored.xp).toBe(777);
  });

  it('重設回預設值', () => {
    const { result } = renderHook(() => useProgress());
    act(() => result.current.importProgress(seedProgress({ xp: 500 })));
    act(() => result.current.resetProgress());
    expect(result.current.progress.xp).toBe(0);
  });
});

describe('備份檔', () => {
  it('匯出的內容可以原樣讀回', () => {
    const progress = seedProgress({
      xp: 120,
      practiceCounts: { 'fol-and': 3 },
      masteredIds: ['fol-and'],
      mistakeIds: ['fol-or'],
      review: { 'fol-and': { due: '2026-01-02', interval: 2 } },
    });
    expect(parseBackup(JSON.stringify(progress, null, 2))).toEqual({ data: progress });
  });

  it('不是 JSON 或不是本站備份時說明原因', () => {
    expect(parseBackup('{')).toEqual({ error: 'json' });
    for (const text of ['null', '[]', '"x"', '{}', '{"xp":"9","practiceCounts":{}}', '{"xp":1,"practiceCounts":[]}']) {
      expect(parseBackup(text), text).toEqual({ error: 'format' });
    }
  });

  it('舊備份缺少的欄位補預設值，型別不對的內容丟掉', () => {
    const text = JSON.stringify({
      xp: 5,
      practiceCounts: { a: 2, b: 'x', c: -1 },
      masteredIds: ['a', 'a', 7, null],
      mistakeIds: 'abc',
      lastActiveDate: '昨天',
      review: { a: null, b: { due: 5, interval: 1 }, c: { due: '2026-01-02', interval: 4 } },
    });
    expect(parseBackup(text)).toEqual({
      data: seedProgress({
        xp: 5,
        practiceCounts: { a: 2 },
        masteredIds: ['a'],
        review: { c: { due: '2026-01-02', interval: 4 } },
      }),
    });
  });

  it('已存的紀錄有壞掉的欄位時仍能開啟', () => {
    window.localStorage.setItem(KEY, '{"xp":40,"mistakeIds":null,"review":{"a":null}}');
    const { result } = renderHook(() => useProgress());
    expect(result.current.progress).toMatchObject({ xp: 40, mistakeIds: [], review: {} });
  });
});

describe('getLevelInfo', () => {
  it('每 100 XP 升一級，標題隨級數', () => {
    expect(getLevelInfo(0).level).toBe(1);
    expect(getLevelInfo(0).title).toBe('見習乘客');
    expect(getLevelInfo(99).level).toBe(1);
    expect(getLevelInfo(100).level).toBe(2);
    expect(getLevelInfo(250).title).toBe('邏輯探險家');
    expect(getLevelInfo(350).title).toBe('公理構築師');
  });

  it('超過標題表上限時固定為最高稱號', () => {
    expect(getLevelInfo(99999).title).toBe('跨線大師');
  });
});

describe('間隔重複排程', () => {
  it('首次練習：間隔 1 天、明天到期', () => {
    const { result } = renderHook(() => useProgress());
    act(() => result.current.recordPractice('sym-a'));
    const state = result.current.progress.review['sym-a'];
    expect(state).toBeDefined();
    expect(state?.interval).toBe(1);
    expect(state?.due).toBe(isoDaysAgo(-1));
  });

  it('既有排程答對：間隔倍增（2→4）、上限 64', () => {
    const seeded: Record<string, ReviewState> = {
      'sym-a': { interval: 2, due: isoDaysAgo(3) },
      'sym-b': { interval: 64, due: isoDaysAgo(3) },
    };
    const { result } = renderHook(() => useProgress());
    act(() => result.current.importProgress(seedProgress({ review: seeded })));
    act(() => result.current.recordQuizOutcome(['sym-a', 'sym-b'], [], false));
    expect(result.current.progress.review['sym-a']?.interval).toBe(4);
    expect(result.current.progress.review['sym-b']?.interval).toBe(64);
  });

  it('到期後只按朗讀練習，不算複習過', () => {
    const due: ReviewState = { interval: 2, due: isoDaysAgo(3) };
    const { result } = renderHook(() => useProgress());
    act(() => result.current.importProgress(seedProgress({ review: { 'sym-a': due } })));
    act(() => result.current.recordPractice('sym-a'));
    expect(result.current.progress.review['sym-a']).toEqual(due);
  });

  it('未到期時重複練習或答對，排程不變；答錯仍歸零', () => {
    const { result } = renderHook(() => useProgress());
    for (let i = 0; i < 7; i++) act(() => result.current.recordPractice('sym-a'));
    act(() => result.current.recordQuizOutcome(['sym-a'], [], false));
    expect(result.current.progress.review['sym-a']).toEqual({ interval: 1, due: isoDaysAgo(-1) });
    act(() => result.current.recordQuizOutcome([], ['sym-a'], false));
    expect(result.current.progress.review['sym-a']).toEqual({ interval: 0, due: isoDaysAgo(0) });
  });

  it('測驗答對排程、答錯歸零：間隔 0、今天到期', () => {
    const { result } = renderHook(() => useProgress());
    act(() => result.current.recordQuizOutcome(['ok'], ['bad'], false));
    expect(result.current.progress.review['ok']?.interval).toBe(1);
    expect(result.current.progress.review['bad']?.interval).toBe(0);
    expect(result.current.progress.review['bad']?.due).toBe(isoDaysAgo(0));
  });

  it('getDueReviewIds 只取今天（含逾期）到期者，最早到期的在前', () => {
    const seeded: Record<string, ReviewState> = {
      overdue: { interval: 1, due: isoDaysAgo(2) },
      today: { interval: 1, due: isoDaysAgo(0) },
      future: { interval: 8, due: isoDaysAgo(-8) },
    };
    const due = getDueReviewIds(seedProgress({ review: seeded }));
    expect(due).toEqual(['overdue', 'today']);
  });
});
