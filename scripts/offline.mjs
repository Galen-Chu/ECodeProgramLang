/**
 * 離線與更新檢查：對建置後的 dist/ 確認
 *   1. 開過一次首頁後，關掉伺服器仍能使用沒去過的路線與測驗
 *   2. 部署新版後會出現更新提示，按下後換成新版
 * 用法：npm run build && npm run test:offline（瀏覽器設定同 a11y.mjs）
 */
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { extname } from 'node:path';
import { chromium } from 'playwright-core';

const axePath = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
const dist = new URL('../dist/', import.meta.url);
const port = Number(process.env.OFFLINE_PORT ?? 4197);
// 用子路徑，和 GitHub Pages 的情況相同
const base = '/app/';
const home = `http://localhost:${port}${base}`;
const TYPES = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json',
};

/** 模擬部署新版：首頁多一個記號，sw.js 換版本號 */
let released = false;
async function read(path) {
  const body = await readFile(new URL(path, dist));
  if (!released) return body;
  if (path === 'index.html') return body.toString().replace('<html ', '<html data-release="2" ');
  if (path === 'sw.js') return body.toString().replace(/VERSION = "\w+"/, 'VERSION = "release2"');
  return body;
}

function serve() {
  const server = createServer(async (req, res) => {
    const path = new URL(req.url, home).pathname.slice(base.length) || 'index.html';
    try {
      const body = await read(path);
      res.writeHead(200, { 'content-type': TYPES[extname(path)] ?? 'application/octet-stream' }).end(body);
    } catch {
      res.writeHead(404).end();
    }
  });
  return new Promise((resolve) => server.listen(port, () => resolve(server)));
}
function stop(server) {
  server.closeAllConnections();
  return new Promise((resolve) => server.close(resolve));
}

let server = await serve();
const browser = await chromium.launch(
  process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' },
);
try {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await context.route(/fonts\.(googleapis|gstatic)\.com/, (route) => route.abort());
  const page = await context.newPage();
  page.setDefaultTimeout(10_000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));

  await page.goto(home);
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  assert.equal(await page.getByText('新版內容已下載').count(), 0, '第一次安裝不該出現更新提示');

  await stop(server);
  await page.reload();
  await page.locator('h1').first().waitFor();
  for (const [lineId, mode] of [['python', '模式 D'], ['algebra', '模式 D'], ['jianpu', '模式 C']]) {
    await page.goto(`${home}#/line/${lineId}`);
    await page.getByRole('button', { name: /測驗與錯題/ }).first().click();
    await page.getByRole('button', { name: new RegExp(mode) }).first().click();
    await page.locator('button.min-h-20, button.min-h-24').first().waitFor();
  }
  await page.goto(`${home}#/labs/regex`);
  await page.locator('input, textarea').first().waitFor();
  console.log('離線：首頁、三條路線的測驗與實驗室都能使用');

  released = true;
  server = await serve();
  await page.reload();
  await page.getByText('新版內容已下載').waitFor();
  assert.equal(await page.locator('html').getAttribute('data-release'), null, '按下更新前應維持舊版');
  await page.addScriptTag({ path: axePath });
  const violations = await page.evaluate(async () =>
    (await globalThis.axe.run('[role=status]', { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] })).violations.map((v) => v.id));
  assert.deepEqual(violations, [], '更新提示的可及性');
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT });
  await page.getByRole('button', { name: '立即更新' }).click();
  await page.locator('html[data-release="2"]').waitFor({ state: 'attached' });
  await page.locator('h1').first().waitFor();
  assert.equal(await page.getByText('新版內容已下載').count(), 0, '更新後提示應消失');
  const caches = await page.evaluate(async () => (await globalThis.caches.keys()).filter((k) => k.startsWith('symboline-app-')));
  assert.deepEqual(caches, ['symboline-app-release2'], '舊版快取應已清除');
  assert.deepEqual(errors, []);
  console.log('更新：提示出現、按下後換成新版，舊快取已清除');
} finally {
  await browser.close();
  if (server.listening) await stop(server);
}
