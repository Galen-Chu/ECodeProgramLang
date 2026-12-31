/**
 * 可及性檢查：對建置後的 dist/ 逐頁跑 axe（WCAG 2.1 A／AA），有任何違規即失敗。
 * 用法：npm run build && npm run test:a11y（加 -- --all 檢查全部路線）
 * 瀏覽器用系統的 Chrome；路徑不同時以 CHROME_PATH 指定。
 */
import { createRequire } from 'node:module';
import { chromium } from 'playwright-core';
import { preview, runnerImport } from 'vite';

const require = createRequire(import.meta.url);
const axePath = require.resolve('axe-core/axe.min.js');
const all = process.argv.includes('--all');

const { LINES } = (await runnerImport('/src/data/lines.ts')).module;
const onePerAccent = new Map(LINES.map((l) => [l.accent, l.id])).values();
// 平時每種主題色抽一條，另加程式實戰題、舞譜 SVG 與長公式
const lineIds = all
  ? LINES.map((l) => l.id)
  : [...new Set([...onePerAccent, 'python', 'labanotation', 'analysis'])];

const tab = (name) => (page) =>
  page.getByRole('button', { name: new RegExp(name) }).first().click();
const answerFirstOption = async (page) => {
  await page.locator('button.min-h-20, button.min-h-24').first().click();
};
const jobs = [
  '#/', '#/tracks', '#/progress',
  '#/atlas/spectrum', '#/atlas/lineage', '#/atlas/domain-formal', '#/atlas/compare',
  '#/labs/truth-table', '#/labs/regex', '#/labs/confusable-duel', '#/labs/typing',
].map((hash) => ({ hash, name: hash, steps: [] }));
jobs.push({ hash: '#/labs/confusable-duel', name: '易混淆對決（作答後）', steps: [answerFirstOption] });
for (const id of lineIds) {
  const hash = `#/line/${id}`;
  jobs.push({ hash, name: hash, steps: [] });
  for (const t of ['符號總表', '字卡', '句型拆解', '測驗與錯題']) {
    jobs.push({ hash, name: `${hash} ${t}`, steps: [tab(t)] });
  }
  jobs.push({
    hash,
    name: `${hash} 符號詳情`,
    steps: [tab('符號總表'), (page) => page.locator('button.truncate').first().click()],
  });
  for (const mode of ['模式 A', '模式 B']) {
    jobs.push({
      hash,
      name: `${hash} ${mode}（作答後）`,
      steps: [tab('測驗與錯題'), tab(mode), answerFirstOption],
    });
  }
}
jobs.push({
  hash: '#/line/python',
  name: '#/line/python 模式 D（作答後）',
  steps: [tab('測驗與錯題'), tab('模式 D'), answerFirstOption],
});

jobs.push({
  hash: '#/line/fol',
  name: '#/line/fol 模式 D（作答後）',
  steps: [tab('測驗與錯題'), tab('模式 D'), answerFirstOption],
});

const port = Number(process.env.A11Y_PORT ?? 4198);
const server = await preview({ preview: { port, strictPort: true }, logLevel: 'error' });
const browser = await chromium.launch(
  process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' },
);
const failures = [];
let checked = 0;
const phone = { width: 390, height: 844 };
const desktop = { width: 1280, height: 900 };
const queues = new Map([phone, desktop].map((v) => [v, [...jobs]]));
const total = jobs.length * queues.size;

async function worker(viewport) {
  const queue = queues.get(viewport);
  const context = await browser.newContext({ viewport, reducedMotion: 'reduce', serviceWorkers: 'block' });
  // 字型來自外部網站，與可及性無關；擋掉以免網路狀況影響結果
  await context.route(/fonts\.(googleapis|gstatic)\.com/, (route) => route.abort());
  // 測驗會隨機出題；固定亂數，讓每次檢查的畫面（答對或答錯）都相同
  await context.addInitScript(() => {
    let seed = 7;
    Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  });
  for (let job = queue.shift(); job; job = queue.shift()) {
    const page = await context.newPage();
    page.setDefaultTimeout(4000);
    try {
      await page.goto(`http://localhost:${port}/${job.hash}`);
      await page.locator('h1, h2, h3').first().waitFor();
      await page.waitForTimeout(250);
      for (const step of job.steps) {
        await step(page);
        await page.waitForTimeout(200);
      }
      await page.addScriptTag({ path: axePath });
      const violations = await page.evaluate(async () => {
        const result = await globalThis.axe.run(document, {
          runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'],
        });
        return result.violations.flatMap((v) =>
          v.nodes.map((n) => {
            const d = n.any[0]?.data;
            const why = d?.contrastRatio ? `${d.contrastRatio}（${d.fgColor}／${d.bgColor}） ` : '';
            return `${v.id} ${why}${n.html.slice(0, 160)}`;
          }),
        );
      });
      if (violations.length) failures.push({ name: job.name, width: viewport.width, violations });
      checked++;
    } catch (error) {
      failures.push({ name: job.name, width: viewport.width, violations: [`無法檢查：${error.message.split('\n')[0]}`] });
    }
    await page.close();
  }
  await context.close();
}

await Promise.all([phone, desktop].flatMap((v) => [worker(v), worker(v), worker(v)]));
await browser.close();
await server.close();

for (const f of failures) {
  console.error(`✗ ${f.name}（${f.width}px）`);
  for (const v of [...new Set(f.violations)].slice(0, 5)) console.error(`    ${v}`);
}
console.log(`可及性：${checked}/${total} 個畫面已檢查，${failures.length} 個有問題`);
process.exit(failures.length ? 1 : 0);
