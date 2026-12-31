// 離線用的 service worker。版本與檔案清單由 pwa/plugin.ts 在建置時填入。
const VERSION = '__VERSION__';
const FILES = ['__FILES__'];

const PREFIX = 'symboline-app-';
const APP_CACHE = PREFIX + VERSION;
const FONT_CACHE = 'symboline-fonts-v1';
const HOME = new URL('./', self.location).href;

/** assets/ 的檔名含內容雜湊，舊版快取有同名檔案就直接沿用；其他檔案要避開 HTTP 快取。 */
async function precache(cache, file) {
  const url = new URL(file, HOME).href;
  const hashed = file.startsWith('assets/');
  let response = hashed ? await caches.match(url) : undefined;
  if (!response) response = await fetch(hashed ? url : `${url}?v=${VERSION}`);
  if (!response.ok) throw new Error(`${file}：${response.status}`);
  await cache.put(url, response);
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(APP_CACHE).then((cache) => Promise.all(FILES.map((file) => precache(cache, file)))),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      const stale = names.filter((name) => name.startsWith(PREFIX) && name !== APP_CACHE);
      await Promise.all(stale.map((name) => caches.delete(name)));
      await self.clients.claim();
    })(),
  );
});

// 新版下載好之後先等待，使用者按下「立即更新」才換版，避免測驗做到一半被打斷
self.addEventListener('message', (event) => {
  if (event.data === 'skip-waiting') self.skipWaiting();
});

async function fromApp(key, request) {
  const cache = await caches.open(APP_CACHE);
  return (await cache.match(key)) ?? fetch(request);
}

async function fetchFont(cache, url) {
  // 樣式表的 <link> 是 no-cors 請求；改用 cors 重抓，才能確認成功再存
  const response = await fetch(url, { mode: 'cors', credentials: 'omit' });
  if (response.ok) await cache.put(url, response.clone());
  return response;
}

/** 字型檔不會變，有快取就用；樣式表先用快取，同時在背景更新。 */
async function fromFonts(event, url) {
  const cache = await caches.open(FONT_CACHE);
  const cached = await cache.match(url.href);
  if (!cached) return fetchFont(cache, url.href);
  if (url.hostname === 'fonts.googleapis.com') {
    event.waitUntil(fetchFont(cache, url.href).catch(() => undefined));
  }
  return cached;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    event.respondWith(fromFonts(event, url));
    return;
  }
  const page = url.origin + url.pathname;
  if (!page.startsWith(HOME)) return;
  if (request.mode === 'navigate') {
    if (page === HOME || page === `${HOME}index.html`) event.respondWith(fromApp(HOME, request));
    return;
  }
  event.respondWith(fromApp(page, request));
});
