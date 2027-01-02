/**
 * 可及性檢查：對建置後的 dist/ 逐頁跑 axe（WCAG 2.1 A／AA），淺色與深色模式都檢查，有任何違規即失敗。
 * 用法：npm run build && npm run test:a11y
 *   -- --all 檢查全部路線；-- --theme=dark（或 light）只檢查一種外觀
 *   -- --part=1/3 只檢查第 1 份（共 3 份），可分開同時執行；以 A11Y_PORT 指定不同的埠
 * 瀏覽器用系統的 Chrome；路徑不同時以 CHROME_PATH 指定。
 */
import { createRequire } from 'node:module';
import { chromium } from 'playwright-core';
import { preview, runnerImport } from 'vite';

const require = createRequire(import.meta.url);
const axePath = require.resolve('axe-core/axe.min.js');
const all = process.argv.includes('--all');
const onlyTheme = process.argv.find((a) => a.startsWith('--theme='))?.slice(8);
const themes = ['light', 'dark'].filter((t) => !onlyTheme || t === onlyTheme);
if (!themes.length) throw new Error(`不認識的外觀：${onlyTheme}`);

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
  '#/labs/morse',
].map((hash) => ({ hash, name: hash, steps: [] }));
jobs.push({ hash: '#/labs/confusable-duel', name: '易混淆對決（作答後）', steps: [answerFirstOption] });
jobs.push({
  hash: '#/labs/morse',
  name: '摩斯電碼（收報看答案與對照表）',
  steps: [tab('看答案'), (page) => page.getByText('電碼對照表').click()],
});
jobs.push({
  hash: '#/labs/morse',
  name: '摩斯電碼（發錯後）',
  steps: [
    tab('發報'),
    ...Array.from({ length: 7 }, () => tab('短音')),
    tab('字母結束'),
  ],
});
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
  jobs.push({
    hash: `${hash}/lab`,
    name: `${hash} 對決（作答後）`,
    steps: [tab('易混淆對決'), (page) => page.locator('button.min-h-24').first().click()],
  });
  jobs.push({
    hash: `${hash}/patterns`,
    name: `${hash} 句型練習（作答後）`,
    steps: [tab('^句型練習$'), (page) => page.locator('button[data-key]').first().click()],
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
  hash: '#/line/rust/symbols?symbol=rust-closure',
  name: '符號詳情（其他語言的寫法）',
  steps: [(page) => page.getByRole('dialog').getByRole('button', { name: 'Haskell' }).click()],
});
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

// 有到期符號時的首頁與今日複習
const seedReview = async (page) => {
  await page.evaluate(() => {
    const review = Object.fromEntries(
      ['fol-forall', 'python-slice', 'morse-sos'].map((id) => [id, { interval: 2, due: '2026-01-01' }]),
    );
    localStorage.setItem('symboline_progress_v1', JSON.stringify({ review }));
  });
  await page.reload();
  await page.getByRole('button', { name: /^開始複習/ }).waitFor();
};
jobs.push(
  { hash: '#/', name: '首頁（有到期符號）', steps: [seedReview] },
  { hash: '#/review', name: '今日複習', steps: [seedReview] },
  { hash: '#/review', name: '今日複習（作答後）', steps: [seedReview, tab('^開始複習'), answerFirstOption] },
);
jobs.push(
  {
    hash: '#/',
    name: '首頁（搜尋結果）',
    steps: [
      (page) => page.getByRole('textbox', { name: /全站搜尋/ }).fill('句'),
      (page) => page.getByRole('region', { name: '句型搜尋結果' }).waitFor(),
    ],
  },
  { hash: '#/', name: '首頁（跳到 3 番線）', steps: [tab('^3 程式')] },
);

const [part, parts] = (process.argv.find((a) => a.startsWith('--part='))?.slice(7) ?? '1/1').split('/').map(Number);
if (!(part >= 1 && part <= parts)) throw new Error('--part 的格式是 1/3');
const ownJobs = jobs.filter((_, i) => i % parts === part - 1);

const port = Number(process.env.A11Y_PORT ?? 4198);
const server = await preview({ preview: { port, strictPort: true }, logLevel: 'error' });
const browser = await chromium.launch(
  process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' },
);
const failures = [];
let checked = 0;
const phone = { width: 390, height: 844 };
const desktop = { width: 1280, height: 900 };
const screens = themes.flatMap((theme) =>
  [phone, desktop].map((viewport) => ({ theme, viewport, queue: [...ownJobs] })),
);
const total = ownJobs.length * screens.length;

async function worker({ theme, viewport, queue }) {
  const context = await browser.newContext({
    viewport,
    colorScheme: theme,
    reducedMotion: 'reduce',
    serviceWorkers: 'block',
  });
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
      if (violations.length) failures.push({ name: job.name, width: viewport.width, theme, violations });
      checked++;
    } catch (error) {
      failures.push({ name: job.name, width: viewport.width, theme, violations: [`無法檢查：${error.message.split('\n')[0]}`] });
    }
    await page.close();
  }
  await context.close();
}

for (const theme of themes) {
  const now = screens.filter((s) => s.theme === theme);
  await Promise.all(now.flatMap((s) => [worker(s), worker(s), worker(s)]));
}
await browser.close();
await server.close();

for (const f of failures) {
  console.error(`✗ ${f.name}（${f.width}px，${f.theme === 'dark' ? '深色' : '淺色'}）`);
  for (const v of [...new Set(f.violations)].slice(0, 5)) console.error(`    ${v}`);
}
console.log(`可及性：${checked}/${total} 個畫面已檢查，${failures.length} 個有問題`);
process.exit(failures.length ? 1 : 0);
