export type ThemeChoice = 'system' | 'light' | 'dark';

/** index.html 的開頭有同一段判斷，在畫面出現前先套用；改鍵名或規則時兩邊都要改 */
export const THEME_KEY = 'symboline_theme';

const listeners = new Set<() => void>();
const systemDark = () => window.matchMedia('(prefers-color-scheme: dark)');

let choice: ThemeChoice = 'system';

function readChoice(): ThemeChoice {
  try {
    const raw = window.localStorage.getItem(THEME_KEY);
    return raw === 'light' || raw === 'dark' ? raw : 'system';
  } catch {
    return choice;
  }
}

function apply() {
  const dark = choice === 'dark' || (choice === 'system' && systemDark().matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  listeners.forEach((notify) => notify());
}

/** 啟動時呼叫一次：套用設定，並跟著系統與其他分頁變動。回傳的函式會停止監聽 */
export function initTheme(): () => void {
  const refresh = () => {
    choice = readChoice();
    apply();
  };
  const onStorage = (event: StorageEvent) => {
    // 清除全部資料時 key 是 null
    if (event.key === THEME_KEY || event.key === null) refresh();
  };
  const media = systemDark();
  refresh();
  media.addEventListener('change', apply);
  window.addEventListener('storage', onStorage);
  return () => {
    media.removeEventListener('change', apply);
    window.removeEventListener('storage', onStorage);
  };
}

export const getThemeChoice = () => choice;

export function setThemeChoice(next: ThemeChoice) {
  choice = next;
  try {
    if (next === 'system') window.localStorage.removeItem(THEME_KEY);
    else window.localStorage.setItem(THEME_KEY, next);
  } catch {
    // 無法儲存時，這次開啟期間仍然有效
  }
  apply();
}

export function subscribeTheme(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
