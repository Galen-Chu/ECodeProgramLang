// @vitest-environment happy-dom
import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import type { ReviewState, UserProgress } from '../types/learning';
import { getDueReviewIds, getLevelInfo, useProgress } from './useProgress';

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
    act(() => result.current.recordPractice('sym-a'));
    act(() => result.current.recordPractice('sym-b'));
    expect(result.current.progress.review['sym-a']?.interval).toBe(4);
    expect(result.current.progress.review['sym-b']?.interval).toBe(64);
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

  it('getDueReviewIds 只取今天（含逾期）到期者', () => {
    const seeded: Record<string, ReviewState> = {
      overdue: { interval: 1, due: isoDaysAgo(2) },
      today: { interval: 1, due: isoDaysAgo(0) },
      future: { interval: 8, due: isoDaysAgo(-8) },
    };
    const due = getDueReviewIds(seedProgress({ review: seeded }));
    expect(due).toContain('overdue');
    expect(due).toContain('today');
    expect(due).not.toContain('future');
  });
});
