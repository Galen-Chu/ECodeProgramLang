const UPDATE_INTERVAL = 60 * 60 * 1000;

let registration: ServiceWorkerRegistration | null = null;
let updateReady = false;
const listeners = new Set<() => void>();

function markReady() {
  updateReady = true;
  for (const listener of listeners) listener();
}

/** 給 useSyncExternalStore 用：新版下載完成、等待換版時為 true。 */
export function subscribeUpdate(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function isUpdateReady(): boolean {
  return updateReady;
}

function watch(reg: ServiceWorkerRegistration) {
  registration = reg;
  // 沒有 controller 代表第一次安裝，不是更新
  if (reg.waiting && navigator.serviceWorker.controller) markReady();
  reg.addEventListener('updatefound', () => {
    const worker = reg.installing;
    worker?.addEventListener('statechange', () => {
      if (worker.state === 'installed' && navigator.serviceWorker.controller) markReady();
    });
  });

  // 安裝成 App 後可能好幾天不重新載入，所以回到畫面時主動檢查，最多一小時一次
  let last = Date.now();
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible' || Date.now() - last < UPDATE_INTERVAL) return;
    last = Date.now();
    reg.update().catch(() => undefined);
  });
}

/** 離線功能是加分項：不支援或註冊失敗時，網站照常運作。 */
export function registerServiceWorker(): void {
  if (!('serviceWorker' in navigator)) return;
  const register = () => {
    navigator.serviceWorker.register('./sw.js').then(watch, () => undefined);
  };
  // 等首頁載完才開始背景下載，不和首屏搶頻寬
  if (document.readyState === 'complete') register();
  else window.addEventListener('load', register, { once: true });
}

/** 換到新版並重新載入。 */
export function applyUpdate(): void {
  const waiting = registration?.waiting;
  if (!waiting) {
    window.location.reload();
    return;
  }
  navigator.serviceWorker.addEventListener('controllerchange', () => window.location.reload(), {
    once: true,
  });
  waiting.postMessage('skip-waiting');
}
