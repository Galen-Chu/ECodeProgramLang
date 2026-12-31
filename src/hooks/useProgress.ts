import { useCallback, useEffect, useState } from 'react';
import type { ReviewState, UserProgress } from '../types/learning';

const STORAGE_KEY = 'symboline_progress_v1';

function getTodayStr(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const DEFAULT_PROGRESS: UserProgress = {
  practiceCounts: {},
  masteredIds: [],
  memorizedIds: [],
  readPatternIds: [],
  mistakeIds: [],
  xp: 0,
  quizzesCompleted: 0,
  perfectQuizzes: 0,
  streakDays: 1,
  lastActiveDate: getTodayStr(),
  review: {},
};

function addDays(iso: string, days: number): string {
  const d = new Date(`${iso}T00:00:00`);
  d.setDate(d.getDate() + days);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/**
 * 答對：間隔倍增（1→2→4→…，上限 64 天），下次到期日＝今天＋新間隔。
 * 還沒到期就再練，排程不變——否則同一天重複練習會把下次複習推到幾個月後。
 */
function nextReviewState(prev: ReviewState | undefined): ReviewState {
  if (prev && prev.due > getTodayStr()) return prev;
  const interval = prev && prev.interval > 0 ? Math.min(prev.interval * 2, 64) : 1;
  return { interval, due: addDays(getTodayStr(), interval) };
}

/** 答錯：間隔歸零、今天就要再複習 */
function resetReviewState(): ReviewState {
  return { interval: 0, due: getTodayStr() };
}

/** 取得今天（含逾期）到期應複習的符號 id */
export function getDueReviewIds(progress: UserProgress): string[] {
  const today = getTodayStr();
  return Object.entries(progress.review)
    .filter(([, state]) => state.due <= today)
    .map(([id]) => id);
}

function loadProgress(): UserProgress {
  if (typeof window === 'undefined') return DEFAULT_PROGRESS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    const today = getTodayStr();
    let streak = parsed.streakDays ?? 1;
    const last = parsed.lastActiveDate ?? today;

    if (last !== today) {
      const lastDate = new Date(last + 'T00:00:00');
      const todayDate = new Date(today + 'T00:00:00');
      const diffDays = Math.round(
        (todayDate.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24)
      );
      if (diffDays === 1) {
        streak += 1;
      } else if (diffDays > 1) {
        streak = 1;
      }
    }

    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      streakDays: streak,
      lastActiveDate: today,
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function getLevelInfo(xp: number): {
  level: number;
  title: string;
  currentXpInLevel: number;
  nextLevelXp: number;
} {
  const level = Math.floor(xp / 100) + 1;
  const titles = [
    '見習乘客',
    '符號旅人',
    '邏輯探險家',
    '公理構築師',
    '形式語法師',
    '跨線大師',
  ];
  const title = titles[Math.min(level - 1, titles.length - 1)];
  return {
    level,
    title,
    currentXpInLevel: xp % 100,
    nextLevelXp: 100,
  };
}

export function useProgress() {
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [progress]);

  const recordPractice = useCallback((symbolId: string) => {
    setProgress((prev) => {
      const current = prev.practiceCounts[symbolId] ?? 0;
      const nextCount = Math.min(3, current + 1);
      const addedXp = nextCount > current ? 5 : 1;
      return {
        ...prev,
        practiceCounts: { ...prev.practiceCounts, [symbolId]: nextCount },
        review: {
          ...prev.review,
          [symbolId]: nextReviewState(prev.review[symbolId]),
        },
        xp: prev.xp + addedXp,
        lastActiveDate: getTodayStr(),
      };
    });
  }, []);

  const toggleMemorized = useCallback((symbolId: string) => {
    setProgress((prev) => {
      const exists = prev.memorizedIds.includes(symbolId);
      const memorizedIds = exists
        ? prev.memorizedIds.filter((id) => id !== symbolId)
        : [...prev.memorizedIds, symbolId];
      return {
        ...prev,
        memorizedIds,
        xp: exists ? prev.xp : prev.xp + 10,
      };
    });
  }, []);

  const toggleReadPattern = useCallback((patternId: string) => {
    setProgress((prev) => {
      const exists = prev.readPatternIds.includes(patternId);
      const readPatternIds = exists
        ? prev.readPatternIds.filter((id) => id !== patternId)
        : [...prev.readPatternIds, patternId];
      return {
        ...prev,
        readPatternIds,
        xp: exists ? prev.xp : prev.xp + 15,
      };
    });
  }, []);

  const recordQuizOutcome = useCallback(
    (correctIds: string[], wrongIds: string[], isPerfect: boolean) => {
      setProgress((prev) => {
        const masteredSet = new Set(prev.masteredIds);
        const mistakeSet = new Set(prev.mistakeIds);
        const review = { ...prev.review };

        for (const id of correctIds) {
          masteredSet.add(id);
          mistakeSet.delete(id);
          review[id] = nextReviewState(prev.review[id]);
        }
        for (const id of wrongIds) {
          mistakeSet.add(id);
          review[id] = resetReviewState();
        }

        const gainedXp = correctIds.length * 10 + (isPerfect ? 30 : 0);

        return {
          ...prev,
          masteredIds: Array.from(masteredSet),
          mistakeIds: Array.from(mistakeSet),
          review,
          quizzesCompleted: prev.quizzesCompleted + 1,
          perfectQuizzes: prev.perfectQuizzes + (isPerfect ? 1 : 0),
          xp: prev.xp + gainedXp,
          lastActiveDate: getTodayStr(),
        };
      });
    },
    []
  );

  const addXp = useCallback((amount: number) => {
    if (amount <= 0) return;
    setProgress((prev) => ({
      ...prev,
      xp: prev.xp + amount,
      lastActiveDate: getTodayStr(),
    }));
  }, []);

  const resetProgress = useCallback(() => {
    const fresh: UserProgress = {
      ...DEFAULT_PROGRESS,
      lastActiveDate: getTodayStr(),
    };
    setProgress(fresh);
  }, []);

  const importProgress = useCallback((data: UserProgress) => {
    setProgress({ ...DEFAULT_PROGRESS, ...data });
  }, []);

  return {
    progress,
    recordPractice,
    toggleMemorized,
    toggleReadPattern,
    recordQuizOutcome,
    addXp,
    resetProgress,
    importProgress,
  };
}
