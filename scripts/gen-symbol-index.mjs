// 由 src/data/content/ 產生 src/data/symbolIndex.ts（首頁只載入這份輕量索引）。
// 用法：npm run gen:index
import { writeFileSync } from 'node:fs';
import { runnerImport } from 'vite';

const load = async (path) => (await runnerImport(path, { configFile: false })).module;
const { ALL_SYMBOLS } = await load('/src/data/all.ts');
const { LINES } = await load('/src/data/lines.ts');

const body = LINES.map((line) => {
  const ids = (level) =>
    JSON.stringify(
      ALL_SYMBOLS.filter((s) => s.lineId === line.id && s.level === level).map((s) => s.id),
    );
  return `  '${line.id}': {\n    L1: ${ids('L1')},\n    L2: ${ids('L2')},\n    L3: ${ids('L3')},\n  },`;
}).join('\n');

writeFileSync(
  'src/data/symbolIndex.ts',
  `import type { DifficultyLevel } from '../types/learning';

// 自動產生，請勿手改：修改 content/ 後執行 npm run gen:index
export const SYMBOL_INDEX: Record<string, Record<DifficultyLevel, string[]>> = {
${body}
};
`,
);
console.log(`symbolIndex.ts：${LINES.length} 條路線、${ALL_SYMBOLS.length} 個符號`);
