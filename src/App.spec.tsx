// @vitest-environment happy-dom
import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ALL_SYMBOLS } from './data/all';
import { LINE_MAP } from './data/lines';

beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal('scrollTo', vi.fn());
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

async function visit(hash: string) {
  window.location.hash = hash;
  await act(async () => {
    render(<App />);
  });
}

describe('依網址開啟畫面', () => {
  it.each([
    ['#/', '哲學邏輯・數學・程式語言學習站'],
    ['#/tracks', '學習路徑'],
    ['#/atlas', '演化'],
    ['#/labs/regex', 'Regex'],
    ['#/review', '今日複習'],
    ['#/progress', '我的進度'],
    ['#/line/python/symbols', LINE_MAP.python.name],
  ])('%s', async (hash, title) => {
    await visit(hash);
    expect(await screen.findAllByRole('heading')).not.toHaveLength(0);
    expect(document.title).toContain(title);
  });

  it('路線代號不存在時說明原因，可以返回車站', async () => {
    await visit('#/line/no-such-line');
    expect(screen.getByText('找不到這條路線')).toBeTruthy();
    await act(async () => {
      screen.getByRole('button', { name: '返回車站' }).click();
      window.dispatchEvent(new Event('hashchange'));
    });
    expect(screen.queryByText('找不到這條路線')).toBeNull();
  });
});

describe('以連結直接開啟符號', () => {
  it('顯示詳解；關閉後留在同一頁，網址不再帶符號', async () => {
    const symbol = ALL_SYMBOLS.find((s) => s.lineId === 'python')!;
    await visit(`#/line/python/symbols?symbol=${symbol.id}`);
    expect(await screen.findByRole('dialog')).toBeTruthy();
    expect(document.title).toContain(symbol.nameZh);
    await act(async () => {
      screen.getByRole('button', { name: '關閉' }).click();
    });
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(window.location.hash).toBe('#/line/python/symbols');
  });
});

describe('錯誤畫面', () => {
  it('子元件出錯時顯示訊息與重新載入，不會整頁空白', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const Broken = () => {
      throw new Error('測試用錯誤');
    };
    render(
      <ErrorBoundary>
        <Broken />
      </ErrorBoundary>,
    );
    expect(screen.getByRole('alert').textContent).toContain('測試用錯誤');
    expect(screen.getByRole('button', { name: '重新載入' })).toBeTruthy();
  });
});
