import { Monitor, Moon, Sun } from 'lucide-react';
import { useSyncExternalStore } from 'react';
import { getThemeChoice, setThemeChoice, subscribeTheme } from '../utils/theme';

const OPTIONS = {
  system: { label: '跟隨系統', icon: Monitor, next: 'light' },
  light: { label: '淺色', icon: Sun, next: 'dark' },
  dark: { label: '深色', icon: Moon, next: 'system' },
} as const;

/** 依序切換：跟隨系統 → 淺色 → 深色 */
export function ThemeToggle() {
  const { label, icon: Icon, next } = OPTIONS[useSyncExternalStore(subscribeTheme, getThemeChoice)];
  const title = `外觀：${label}（按一下改為${OPTIONS[next].label}）`;
  return (
    <button
      type="button"
      onClick={() => setThemeChoice(next)}
      aria-label={title}
      title={title}
      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 shadow-xs transition hover:bg-slate-50"
    >
      <Icon className="h-4 w-4" />
      {label}
    </button>
  );
}
