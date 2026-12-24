// @vitest-environment happy-dom
import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import type { UserProgress } from '../types/learning';
import { getLevelInfo, useProgress } from './useProgress';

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
