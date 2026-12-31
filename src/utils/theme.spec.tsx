// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { readFileSync, readdirSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ThemeToggle } from '../components/ThemeToggle';
import { THEME_KEY, initTheme, setThemeChoice } from './theme';

let systemIsDark = false;
let onSystemChange: () => void = () => {};
let stop: () => void = () => {};
const shown = () => document.documentElement.dataset.theme;

beforeEach(() => {
  localStorage.clear();
  systemIsDark = false;
  vi.stubGlobal('matchMedia', () => ({
    get matches() {
      return systemIsDark;
    },
    addEventListener: (_: string, fn: () => void) => (onSystemChange = fn),
    removeEventListener: () => {},
  }));
});
afterEach(() => {
  stop();
  cleanup();
  vi.unstubAllGlobals();
});

describe('外觀設定', () => {
  it('預設跟隨系統，系統改變時立即更新', () => {
    stop = initTheme();
    expect(shown()).toBe('light');
    systemIsDark = true;
    onSystemChange();
    expect(shown()).toBe('dark');
  });

  it('手動選擇優先於系統，重新開啟後仍記得', () => {
    systemIsDark = true;
    stop = initTheme();
    setThemeChoice('light');
    expect(shown()).toBe('light');
    stop();
    stop = initTheme();
    expect(shown()).toBe('light');
  });

  it('存的值無法辨識時，視為跟隨系統', () => {
    localStorage.setItem(THEME_KEY, 'blue');
    systemIsDark = true;
    stop = initTheme();
    expect(shown()).toBe('dark');
  });

  it('在另一個分頁改變時同步', () => {
    stop = initTheme();
    localStorage.setItem(THEME_KEY, 'dark');
    window.dispatchEvent(new StorageEvent('storage', { key: THEME_KEY }));
    expect(shown()).toBe('dark');
  });

  it('按鈕依序切換三種外觀，名稱說明目前狀態', () => {
    stop = initTheme();
    render(<ThemeToggle />);
    const names = ['跟隨系統', '淺色', '深色', '跟隨系統'];
    names.forEach((name, i) => {
      const button = screen.getByRole('button', { name: new RegExp(`^外觀：${name}`) });
      if (i < 3) fireEvent.click(button);
    });
    expect(localStorage.getItem(THEME_KEY)).toBeNull();
  });

  it('index.html 在畫面出現前的判斷，結果與 initTheme 相同', () => {
    const script = readFileSync('index.html', 'utf8').match(/<script>([\s\S]*?)<\/script>/)![1];
    for (const saved of [null, 'light', 'dark', 'blue']) {
      for (const dark of [false, true]) {
        localStorage.clear();
        if (saved) localStorage.setItem(THEME_KEY, saved);
        systemIsDark = dark;
        delete document.documentElement.dataset.theme;
        new Function(script)();
        const early = shown();
        stop = initTheme();
        expect(early, `${saved}／${dark}`).toBe(shown());
        stop();
      }
    }
  });
});

describe('深色色票', () => {
  const css = readFileSync('src/theme.css', 'utf8');
  const [light, dark] = css.split(":root[data-theme='dark']");
  const tokens = (block: string) => [...block.matchAll(/^ {2}(--[a-z0-9-]+):/gm)].map((m) => m[1]).sort();

  it('兩個區塊定義同一組色票（glow 兩種模式相同，不必重複）', () => {
    expect(tokens(dark)).toEqual(tokens(light).filter((t) => t !== '--color-glow'));
  });

  it('元件用到的淺色底、深色字與淺色邊框都有深色版本', () => {
    const defined = new Set(tokens(dark));
    const files = readdirSync('src', { recursive: true, encoding: 'utf8' }).filter(
      (f) => /\.tsx?$/.test(f) && !f.includes('.spec.') && !f.replaceAll('\\', '/').startsWith('data/content'),
    );
    const missing = new Set<string>();
    for (const file of files) {
      const source = readFileSync(`src/${file}`, 'utf8');
      for (const [, kind, name] of source.matchAll(
        /(?<![\w-])(bg|from|via|to|text|border|divide|ring)-((?:white|[a-z]+-\d{2,3}))(?![\w-])/g,
      )) {
        const shade = Number(name.split('-')[1] ?? 0);
        const slate = name.startsWith('slate-');
        const ns = kind === 'divide' ? 'border' : ['from', 'via', 'to'].includes(kind) ? 'background' : kind === 'bg' ? 'background' : kind;
        const needsDark =
          ns === 'background'
            ? shade <= 100 || (slate && shade !== 950)
            : ns === 'text'
              ? name !== 'white' && shade >= (slate ? 500 : 600) && name !== 'slate-950'
              : shade > 0 && shade <= 300;
        if (needsDark && !defined.has(`--${ns}-color-${name}`)) missing.add(`${kind}-${name}（${file}）`);
      }
    }
    expect([...missing]).toEqual([]);
  });
});
