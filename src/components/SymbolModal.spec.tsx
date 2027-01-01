// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { Suspense, type ComponentProps } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ALL_SYMBOLS, SYMBOL_MAP } from '../data/all';
import { SymbolModal } from './SymbolModal';

afterEach(() => {
  cleanup();
  document.body.replaceChildren();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const LINKED = ALL_SYMBOLS.find((s) => s.confusables?.some((c) => c.targetId))!;
const WITH_LATEX = ALL_SYMBOLS.find((s) => s.latex && s.latex !== s.symbol)!;

async function open(symbol = LINKED, overrides: Partial<ComponentProps<typeof SymbolModal>> = {}) {
  const handlers = {
    onClose: vi.fn(),
    onPractice: vi.fn(),
    onToggleMemorized: vi.fn(),
    onJumpToSymbol: vi.fn(),
  };
  const view = await act(async () =>
    render(
      <Suspense fallback="載入中">
        <SymbolModal
          symbol={symbol}
          practiceCount={0}
          isMastered={false}
          isMemorized={false}
          {...handlers}
          {...overrides}
        />
      </Suspense>,
    ),
  );
  return { ...handlers, ...view, dialog: screen.getByRole('dialog') };
}

describe('符號詳解視窗：關閉', () => {
  it('按 Esc、關閉鈕或視窗外面都會關閉，點內容不會', async () => {
    const { dialog, onClose } = await open();
    fireEvent.click(screen.getByRole('heading', { level: 2 }));
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole('button', { name: '關閉' }));
    expect(onClose).toHaveBeenCalledTimes(2);
    fireEvent.click(dialog);
    expect(onClose).toHaveBeenCalledTimes(3);
  });
});

describe('符號詳解視窗：焦點', () => {
  it('開啟後焦點進入視窗，關閉後還給原本的按鈕', async () => {
    const opener = document.body.appendChild(document.createElement('button'));
    opener.focus();
    const { dialog, unmount } = await open();
    expect(dialog.contains(document.activeElement)).toBe(true);
    unmount();
    expect(document.activeElement).toBe(opener);
  });

  it('Tab 在視窗內循環', async () => {
    const { dialog } = await open();
    const items = [...dialog.querySelectorAll<HTMLElement>('button, a[href], [tabindex="0"]')];
    const [first, last] = [items[0], items[items.length - 1]];
    last.focus();
    fireEvent.keyDown(window, { key: 'Tab' });
    expect(document.activeElement).toBe(first);
    fireEvent.keyDown(window, { key: 'Tab', shiftKey: true });
    expect(document.activeElement).toBe(last);
  });

  it('剛開啟時按 Shift+Tab 不會跑出視窗', async () => {
    const { dialog } = await open();
    fireEvent.keyDown(window, { key: 'Tab', shiftKey: true });
    const items = dialog.querySelectorAll('button, a[href], [tabindex="0"]');
    expect(document.activeElement).toBe(items[items.length - 1]);
  });
});

describe('符號詳解視窗：操作', () => {
  it('易混淆符號可以跳過去看', async () => {
    const { onJumpToSymbol } = await open();
    const target = SYMBOL_MAP[LINKED.confusables!.find((c) => c.targetId)!.targetId!];
    fireEvent.click((await screen.findAllByRole('button', { name: /^查看/ }))[0]);
    expect(onJumpToSymbol).toHaveBeenCalledWith(target);
  });

  it('複製符號與 LaTeX 的原始文字', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { clipboard: { writeText } });
    await open(WITH_LATEX);
    for (const [name, text] of [
      [/^複製符號/, WITH_LATEX.symbol],
      [/^LaTeX/, WITH_LATEX.latex],
    ] as const) {
      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name }));
      });
      expect(writeText).toHaveBeenLastCalledWith(text);
    }
  });

  it('瀏覽器拒絕複製時不會出錯', async () => {
    const writeText = vi.fn().mockRejectedValue(new Error('denied'));
    vi.stubGlobal('navigator', { clipboard: { writeText } });
    const { dialog } = await open();
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /^複製符號/ }));
    });
    expect(writeText).toHaveBeenCalledOnce();
    expect(dialog.isConnected).toBe(true);
  });

  it('朗讀會記一次練習；標記記住交給上層', async () => {
    const { onPractice, onToggleMemorized } = await open();
    fireEvent.click(screen.getByRole('button', { name: /朗讀並練習/ }));
    expect(onPractice).toHaveBeenCalledWith(LINKED.id);
    fireEvent.click(screen.getByRole('button', { name: '標記已記住' }));
    expect(onToggleMemorized).toHaveBeenCalledWith(LINKED.id);
  });

  it('依進度顯示精熟、記住與練習次數', async () => {
    const { dialog } = await open(LINKED, { isMastered: true, isMemorized: true, practiceCount: 2 });
    const inside = within(dialog);
    expect(inside.getByText(/測驗精熟/)).toBeTruthy();
    expect(inside.getByRole('button', { name: '已標記記住' })).toBeTruthy();
    expect(inside.getByText('(2/3)')).toBeTruthy();
  });
});
