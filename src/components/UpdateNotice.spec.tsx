// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

/** 可以手動觸發安裝流程的假 service worker */
function fakeServiceWorker({ controlled }: { controlled: boolean }) {
  const waiting = { postMessage: vi.fn() };
  const worker = Object.assign(new EventTarget(), { state: 'installing' });
  const registration = Object.assign(new EventTarget(), {
    installing: worker,
    waiting: null as typeof waiting | null,
    update: vi.fn().mockResolvedValue(undefined),
  });
  const container = Object.assign(new EventTarget(), {
    controller: controlled ? {} : null,
    register: vi.fn().mockResolvedValue(registration),
  });
  vi.stubGlobal('navigator', { serviceWorker: container });
  const install = () => {
    registration.dispatchEvent(new Event('updatefound'));
    worker.state = 'installed';
    registration.waiting = waiting;
    worker.dispatchEvent(new Event('statechange'));
  };
  return { container, registration, waiting, install };
}

async function start() {
  // 模組內記著「新版已就緒」，每個測試都重新載入
  const { registerServiceWorker } = await import('../utils/serviceWorker');
  const { UpdateNotice } = await import('./UpdateNotice');
  render(<UpdateNotice />);
  await act(async () => {
    registerServiceWorker();
    window.dispatchEvent(new Event('load'));
  });
}

beforeEach(() => vi.resetModules());
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('更新提示', () => {
  it('第一次安裝不算更新，不提示', async () => {
    const sw = fakeServiceWorker({ controlled: false });
    await start();
    act(sw.install);
    expect(sw.container.register).toHaveBeenCalledOnce();
    expect(screen.queryByText('新版內容已下載')).toBeNull();
  });

  it('新版下載完才提示；按「稍後」就收起', async () => {
    const sw = fakeServiceWorker({ controlled: true });
    await start();
    expect(screen.queryByText('新版內容已下載')).toBeNull();
    act(sw.install);
    fireEvent.click(screen.getByRole('button', { name: '稍後' }));
    expect(screen.queryByText('新版內容已下載')).toBeNull();
    expect(sw.waiting.postMessage).not.toHaveBeenCalled();
  });

  it('按「立即更新」先請新版接手，接手後才重新載入', async () => {
    const reload = vi.spyOn(window.location, 'reload').mockImplementation(() => {});
    const sw = fakeServiceWorker({ controlled: true });
    await start();
    act(sw.install);
    fireEvent.click(screen.getByRole('button', { name: '立即更新' }));
    expect(sw.waiting.postMessage).toHaveBeenCalledWith('skip-waiting');
    expect(reload).not.toHaveBeenCalled();
    sw.container.dispatchEvent(new Event('controllerchange'));
    expect(reload).toHaveBeenCalledOnce();
  });

  it('回到畫面時檢查更新，一小時內只查一次', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const sw = fakeServiceWorker({ controlled: true });
    await start();
    const back = () => document.dispatchEvent(new Event('visibilitychange'));
    back();
    expect(sw.registration.update).not.toHaveBeenCalled();
    vi.setSystemTime(Date.now() + 61 * 60 * 1000);
    back();
    back();
    expect(sw.registration.update).toHaveBeenCalledOnce();
  });

  it('註冊失敗時網站照常運作', async () => {
    const sw = fakeServiceWorker({ controlled: true });
    sw.container.register.mockRejectedValue(new Error('blocked'));
    await start();
    expect(screen.queryByText('新版內容已下載')).toBeNull();
  });
});
