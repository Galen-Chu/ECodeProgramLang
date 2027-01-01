/**
 * 操作檢查：對建置後的 dist/ 確認返回鍵、連結、鍵盤、今日複習、搜尋與月台選單
 * 用法：npm run build && npm run test:flow（瀏覽器設定同 a11y.mjs）
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright-core';
import { preview } from 'vite';

const port = Number(process.env.FLOW_PORT ?? 4196);
const server = await preview({ preview: { port, strictPort: true }, logLevel: 'error' });
const browser = await chromium.launch(
  process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' },
);
const site = `http://localhost:${port}/`;

async function check(name, run, storage) {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    reducedMotion: 'reduce',
  });
  await context.route(/fonts\.(googleapis|gstatic)\.com/, (route) => route.abort());
  if (storage) {
    await context.addInitScript((value) => {
      if (!localStorage.getItem('symboline_progress_v1')) localStorage.setItem('symboline_progress_v1', value);
    }, JSON.stringify(storage));
  }
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await run(page);
  assert.deepEqual(errors, [], name);
  await context.close();
  console.log(`✓ ${name}`);
}
const hashIs = (page, hash) => page.waitForFunction((h) => location.hash === h, hash);
const button = (page, name) => page.getByRole('button', { name }).first();

try {
  await Promise.all([
    check('詳情視窗：返回鍵關閉、焦點在視窗內並歸還、連結可直接開啟', async (page) => {
      await page.goto(`${site}#/line/python/symbols`);
      const card = page.locator('button.truncate').first();
      await card.click();
      const dialog = page.getByRole('dialog');
      await dialog.waitFor();
      const link = page.url();
      for (let i = 0; i < 25; i++) {
        await page.keyboard.press(i % 5 === 0 ? 'Shift+Tab' : 'Tab');
        assert.ok(await dialog.evaluate((d) => d.contains(document.activeElement)), '焦點離開視窗');
      }
      await page.goBack();
      await dialog.waitFor({ state: 'detached' });
      await hashIs(page, '#/line/python/symbols');
      assert.ok(await card.evaluate((el) => el === document.activeElement), '焦點沒有歸還');
      await card.click();
      await dialog.waitFor();
      await page.keyboard.press('Escape');
      await dialog.waitFor({ state: 'detached' });
      await page.goto('about:blank');
      await page.goto(link);
      await dialog.waitFor();
      await page.keyboard.press('Escape');
      await dialog.waitFor({ state: 'detached' });
      await hashIs(page, '#/line/python/symbols');
    }),
    check('詳情視窗的其他語言寫法：連到對照表的同一個主題，返回鍵回到視窗', async (page) => {
      await page.goto(`${site}#/line/rust/symbols?symbol=rust-closure`);
      const dialog = page.getByRole('dialog');
      await dialog.getByRole('button', { name: 'Haskell' }).click();
      const code = await dialog.locator('pre').last().innerText();
      await dialog.getByText('在跨語言對照表並排比較').click();
      await hashIs(page, '#/atlas/compare/lambda');
      await dialog.waitFor({ state: 'detached' });
      await button(page, '全部顯示').click();
      assert.ok((await page.locator('article pre').allInnerTexts()).includes(code));
      await button(page, '依欄位排序').click();
      await hashIs(page, '#/atlas/compare/sort');
      await page.goBack();
      await dialog.waitFor();
      await hashIs(page, '#/line/rust/symbols?symbol=rust-closure');
    }),
    check('測驗中按返回回到上一個分頁，前進接續同一題', async (page) => {
      await page.goto(`${site}#/line/python`);
      await button(page, /測驗與錯題/).click();
      await hashIs(page, '#/line/python/quiz');
      assert.match(await page.title(), /^Python.*測驗與錯題/);
      await button(page, /模式 D/).click();
      await page.keyboard.press('1');
      await page.keyboard.press('Enter');
      await page.getByText(/第 2 \/ 10 題/).waitFor();
      const code = await page.locator('pre').innerText();
      await page.goBack();
      await hashIs(page, '#/line/python');
      await page.goForward();
      await page.getByText(/第 2 \/ 10 題/).waitFor();
      assert.equal(await page.locator('pre').innerText(), code);
    }),
    check('首頁：搜尋結果沒有被裁切、月台選單跳到定位、不預先載入 KaTeX', async (page) => {
      assert.doesNotMatch(readFileSync('dist/index.html', 'utf8'), /katex/i);
      const requested = [];
      page.on('request', (r) => requested.push(r.url()));
      await page.goto(site);
      const nav = page.getByRole('navigation', { name: '月台快速跳轉' });
      await nav.getByRole('button', { name: /^6/ }).click();
      await nav.locator('[aria-current]', { hasText: '人工語' }).waitFor();
      const [bar, section] = [await nav.boundingBox(), await page.locator('#platform-conlang').boundingBox()];
      assert.ok(section.y >= bar.y + bar.height && section.y < 200, '月台標題被選單遮住或不在畫面上方');
      assert.ok(!requested.some((u) => /\/SymbolDisplay|\/katex/i.test(u)), '首頁載入了 KaTeX');
      await nav.getByRole('button', { name: '回到頁首' }).click();

      await page.getByRole('textbox', { name: /全站搜尋/ }).fill('∀');
      const rows = page.getByRole('region', { name: '符號搜尋結果' }).getByRole('button');
      await rows.first().waitFor();
      await rows.nth(4).scrollIntoViewIfNeeded();
      await rows.nth(4).click({ trial: true });
      const uncovered = await rows.nth(4).evaluate((el) => {
        const r = el.getBoundingClientRect();
        return el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
      });
      assert.ok(uncovered, '搜尋結果被遮住');
      await rows.first().click();
      await page.getByRole('dialog').waitFor();
    }),
    check(
      '今日複習：顯示總數，做完一輪後間隔更新',
      async (page) => {
        await page.goto(site);
        await page.getByText('今日複習：2 個符號到期').waitFor();
        await button(page, /開始複習/).click();
        await hashIs(page, '#/review');
        await button(page, /開始複習（2 題）/).click();
        for (let i = 0; i < 2; i++) {
          await page.keyboard.press('1');
          await page.keyboard.press('Enter');
        }
        await page.getByText(/本次答對/).waitFor();
        const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('symboline_progress_v1')));
        for (const id of ['python-slice', 'fol-forall']) {
          assert.equal(saved.review[id].interval, saved.mistakeIds.includes(id) ? 0 : 4, id);
        }
      },
      {
        review: {
          'python-slice': { interval: 2, due: '2026-01-01' },
          'fol-forall': { interval: 2, due: '2026-01-02' },
        },
      },
    ),
  ]);
} finally {
  await browser.close();
  await server.close();
}
