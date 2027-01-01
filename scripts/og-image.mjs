/**
 * 產生分享連結時的預覽圖 public/og.png（1200×630）。
 * 用法：node scripts/og-image.mjs（需要網路載入字型；瀏覽器設定同 a11y.mjs）
 * 圖上不寫符號數量，新增內容後不必重做。
 */
import { chromium } from 'playwright-core';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const katexDir = dirname(createRequire(import.meta.url).resolve('katex/dist/katex.min.css'));
const katexFont = readFileSync(join(katexDir, 'fonts/KaTeX_Main-Regular.woff2')).toString('base64');

/** 每個月台一個代表符號 */
const PLATFORMS = [
  ['∀', '哲學邏輯', '#818cf8', 'math'],
  ['∫', '數學', '#34d399', 'math'],
  ['=>', '程式語言', '#fbbf24', 'code'],
  ['</>', '標記語言', '#22d3ee', 'code'],
  ['♪', '專門記號', '#fb7185', 'note'],
  ['.i', '人工語言', '#e879f9', 'code'],
];

const html = `<!doctype html><html lang="zh-Hant"><head>
<link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@700&family=Noto+Music&family=Noto+Sans+TC:wght@500;700;900&display=block" rel="stylesheet">
<style>
@font-face { font-family: KaTeX; src: url(data:font/woff2;base64,${katexFont}) }
* { box-sizing: border-box; margin: 0 }
body { width: 1200px; height: 630px; background: #0f172a; color: #fff; font-family: 'Noto Sans TC'; padding: 84px 80px 0 }
h1 { font-size: 92px; font-weight: 900; line-height: 1.15 }
h1 b { color: #f59e0b }
p { margin-top: 20px; font-size: 38px; font-weight: 500; color: #cbd5e1 }
ol { display: flex; justify-content: space-between; list-style: none; padding: 0; margin-top: 68px; position: relative }
ol::before { content: ''; position: absolute; left: 70px; right: 70px; top: 57px; height: 10px; background: #475569 }
li { position: relative; width: 150px; text-align: center; font-size: 30px; font-weight: 700 }
i { display: flex; align-items: center; justify-content: center; width: 124px; height: 124px; margin: 0 auto 20px; border-radius: 50%; background: #0f172a; border: 9px solid var(--c); color: var(--c); font-style: normal; font-size: 46px }
.math { font-family: KaTeX; font-size: 66px }
.note { font-family: 'Noto Music'; font-size: 78px }
.code { font-family: 'JetBrains Mono'; font-variant-ligatures: none }
</style></head><body>
<h1><b>SymboLine</b> 符號車站</h1>
<p>看懂符號，學會念、學會用</p>
<ol>${PLATFORMS.map(([s, name, c, font]) => `<li style="--c:${c}"><i class="${font}">${s.replace(/</g, '&lt;')}</i>${name}</li>`).join('')}</ol>
</body></html>`;

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
  channel: process.env.CHROME_PATH ? undefined : 'chrome',
});
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.setContent(html, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  const loaded = await page.evaluate(() => document.fonts.check("900 92px 'Noto Sans TC'", '符號'));
  if (!loaded) throw new Error('字型沒有載入，請確認網路後再試');
  await page.screenshot({ path: new URL('../public/og.png', import.meta.url).pathname });
} finally {
  await browser.close();
}
