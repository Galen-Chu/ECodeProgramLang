import { useCallback, useEffect, useRef, useState } from 'react';
import type { ReviewState, UserProgress } from '../types/learning';

const STORAGE_KEY = 'symboline_progress_v1';

export function getTodayStr(): string {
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

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);
const isCount = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0;
const isDate = (v: unknown): v is string =>
  typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));

/** 補齊缺少的欄位，並丟掉型別不對的內容；壞掉的紀錄不能讓頁面打不開。不是物件時回 null */
export function normalizeProgress(raw: unknown): UserProgress | null {
  if (!isRecord(raw)) return null;
  const count = (key: keyof UserProgress, fallback = 0) => {
    const v = raw[key];
    return isCount(v) ? v : fallback;
  };
  const ids = (key: keyof UserProgress) => {
    const v = raw[key];
    return Array.isArray(v) ? [...new Set(v.filter((id) => typeof id === 'string'))] : [];
  };
  const entries = (key: keyof UserProgress) => {
    const v = raw[key];
    return isRecord(v) ? Object.entries(v) : [];
  };
  return {
    practiceCounts: Object.fromEntries(
      entries('practiceCounts').filter((e): e is [string, number] => isCount(e[1])),
    ),
    masteredIds: ids('masteredIds'),
    memorizedIds: ids('memorizedIds'),
    readPatternIds: ids('readPatternIds'),
    mistakeIds: ids('mistakeIds'),
    xp: count('xp'),
    quizzesCompleted: count('quizzesCompleted'),
    perfectQuizzes: count('perfectQuizzes'),
    streakDays: count('streakDays', 1),
    lastActiveDate: isDate(raw.lastActiveDate) ? raw.lastActiveDate : getTodayStr(),
    review: Object.fromEntries(
      entries('review').flatMap(([id, state]) =>
        isRecord(state) && isDate(state.due) && isCount(state.interval)
          ? [[id, { due: state.due, interval: state.interval }]]
          : [],
      ),
    ),
  };
}

/** 讀取備份檔；不是 JSON 或不是本站的備份時回傳原因 */
export function parseBackup(text: string): { data: UserProgress } | { error: 'json' | 'format' } {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { error: 'json' };
  }
  const data = normalizeProgress(raw);
  if (!data || !isRecord(raw) || !isCount(raw.xp) || !isRecord(raw.practiceCounts)) {
    return { error: 'format' };
  }
  return { data };
}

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

/** 測驗答對過，或自己標記已記住 */
export function isLearned(progress: UserProgress, symbolId: string): boolean {
  return progress.masteredIds.includes(symbolId) || progress.memorizedIds.includes(symbolId);
}

/** 取得今天（含逾期）到期應複習的符號 id，最早到期的在前 */
export function getDueReviewIds(progress: UserProgress): string[] {
  const today = getTodayStr();
  return Object.entries(progress.review)
    .filter(([, state]) => state.due <= today)
    .sort(([, a], [, b]) => a.due.localeCompare(b.due))
    .map(([id]) => id);
}

/** 換日：昨天有紀錄則連續天數 +1，中斷兩天以上歸 1；同一天不變 */
function rollDay(progress: UserProgress): UserProgress {
  const today = getTodayStr();
  if (progress.lastActiveDate === today) return progress;
  const last = new Date(`${progress.lastActiveDate}T00:00:00`).getTime();
  const diffDays = Math.round((new Date(`${today}T00:00:00`).getTime() - last) / 86_400_000);
  let streakDays = progress.streakDays;
  if (diffDays === 1) streakDays += 1;
  else if (diffDays > 1) streakDays = 1;
  return { ...progress, streakDays, lastActiveDate: today };
}

/** 讀取已存的進度；沒有紀錄、損壞或無法存取時回 null */
function readStored(): UserProgress | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return normalizeProgress(JSON.parse(raw));
  } catch {
    return null;
  }
}

function writeStored(progress: UserProgress): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    return true;
  } catch {
    return false;
  }
}

function loadProgress(): UserProgress {
  return rollDay(readStored() ?? { ...DEFAULT_PROGRESS, lastActiveDate: getTodayStr() });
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
  const memory = useRef(progress);
  /** 上次寫入失敗時，記憶體比 localStorage 新 */
  const memoryIsNewer = useRef(false);

  const latest = useCallback(
    () => (memoryIsNewer.current ? memory.current : (readStored() ?? memory.current)),
    []
  );

  /** 每次都從 localStorage 的最新內容改起，多個分頁才不會互相覆蓋 */
  const update = useCallback(
    (change: (prev: UserProgress) => UserProgress) => {
      const next = rollDay(change(rollDay(latest())));
      memory.current = next;
      memoryIsNewer.current = !writeStored(next);
      setProgress(next);
    },
    [latest]
  );

  useEffect(() => {
    // 只在換日或還沒有紀錄時寫入；同步別的分頁時不回寫，避免互相觸發
    const refresh = () => {
      const current = latest();
      const next = rollDay(current);
      memory.current = next;
      if (next !== current || readStored() === null) memoryIsNewer.current = !writeStored(next);
      setProgress((shown) => (JSON.stringify(shown) === JSON.stringify(next) ? shown : next));
    };
    const onVisible = () => {
      if (document.visibilityState === 'visible') refresh();
    };
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) refresh();
    };
    refresh();
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', refresh);
    window.addEventListener('storage', onStorage);
    return () => {
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('focus', refresh);
      window.removeEventListener('storage', onStorage);
    };
  }, [latest]);

  const recordPractice = useCallback((symbolId: string) => {
    update((prev) => {
      const current = prev.practiceCounts[symbolId] ?? 0;
      const nextCount = Math.min(3, current + 1);
      const addedXp = nextCount > current ? 5 : 1;
      return {
        ...prev,
        practiceCounts: { ...prev.practiceCounts, [symbolId]: nextCount },
        review: {
          ...prev.review,
          // 朗讀練習只負責排進複習；之後要在測驗答對，間隔才會拉長
          [symbolId]: prev.review[symbolId] ?? nextReviewState(undefined),
        },
        xp: prev.xp + addedXp,
      };
    });
  }, [update]);

  const toggleMemorized = useCallback((symbolId: string) => {
    update((prev) => {
      const exists = prev.memorizedIds.includes(symbolId);
      const memorizedIds = exists
        ? prev.memorizedIds.filter((id) => id !== symbolId)
        : [...prev.memorizedIds, symbolId];
      return {
        ...prev,
        memorizedIds,
        xp: exists ? Math.max(0, prev.xp - 10) : prev.xp + 10,
      };
    });
  }, [update]);

  const toggleReadPattern = useCallback((patternId: string) => {
    update((prev) => {
      const exists = prev.readPatternIds.includes(patternId);
      const readPatternIds = exists
        ? prev.readPatternIds.filter((id) => id !== patternId)
        : [...prev.readPatternIds, patternId];
      return {
        ...prev,
        readPatternIds,
        xp: exists ? Math.max(0, prev.xp - 15) : prev.xp + 15,
      };
    });
  }, [update]);

  const recordQuizOutcome = useCallback(
    (correctIds: string[], wrongIds: string[], isPerfect: boolean) => {
      update((prev) => {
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
        };
      });
    },
    [update]
  );

  const addXp = useCallback((amount: number) => {
    if (amount <= 0) return;
    update((prev) => ({
      ...prev,
      xp: prev.xp + amount,
    }));
  }, [update]);

  const resetProgress = useCallback(() => {
    const fresh: UserProgress = {
      ...DEFAULT_PROGRESS,
      lastActiveDate: getTodayStr(),
    };
    update(() => fresh);
  }, [update]);

  const importProgress = useCallback((data: UserProgress) => {
    update(() => data);
  }, [update]);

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
