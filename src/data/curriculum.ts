import { use, useEffect, useState } from 'react';
import type {
  CodeExercise,
  FormulaExercise,
  LineContent,
  ReadingPattern,
  SymbolItem,
} from '../types/learning';
import { LINES } from './lines';
import { SYMBOL_INDEX } from './symbolIndex';

/** 已載入路線的課程內容。未載入路線的符號查不到（symbolMap 回 undefined）。 */
export interface Curriculum {
  symbols: SymbolItem[];
  patterns: ReadingPattern[];
  codeExercises: CodeExercise[];
  formulaExercises: FormulaExercise[];
  symbolMap: Record<string, SymbolItem | undefined>;
}

// 每條路線打包成一個檔案，進到教室才下載那一條（鍵為 ./content/<platformId>/<lineId>.ts）
const LOADERS = import.meta.glob<LineContent>(
  ['./content/*/*.ts', '!./content/*/index.ts'],
  { import: 'content' },
);

export const ALL_LINE_IDS: string[] = LINES.map((l) => l.id);

const cache = new Map<string, Promise<Curriculum>>();

function cacheKey(lineIds: readonly string[]): string {
  return ALL_LINE_IDS.filter((id) => lineIds.includes(id)).join('+');
}

/** 載入指定路線；同一組合只載入一次，回傳的 Promise 參照穩定，可交給 React use()。
 * 失敗的結果也保留：若清掉，use() 重繪時會一直重試；改由 ErrorBoundary 的「重新載入」處理。 */
export function loadCurriculum(lineIds: readonly string[]): Promise<Curriculum> {
  const key = cacheKey(lineIds);
  const cached = cache.get(key);
  if (cached) return cached;
  const lines = LINES.filter((l) => lineIds.includes(l.id));
  const promise = Promise.all(
    lines.map((l) => LOADERS[`./content/${l.platformId}/${l.id}.ts`]()),
  ).then((contents) => {
    const symbols = contents.flatMap((c) => c.symbols);
    return {
      symbols,
      patterns: contents.flatMap((c) => c.patterns),
      codeExercises: contents.flatMap((c) => c.codeExercises ?? []),
      formulaExercises: contents.flatMap((c) => c.formulaExercises ?? []),
      symbolMap: Object.fromEntries(symbols.map((s) => [s.id, s])),
    };
  });
  cache.set(key, promise);
  return promise;
}

/** 取得課程內容；載入中會觸發最近的 Suspense。 */
export function useCurriculum(lineIds: readonly string[]): Curriculum {
  return use(loadCurriculum(lineIds));
}

/** 背景載入、不擋畫面：載入完成前（或 lineIds 為空）data 為 null。 */
export function useBackgroundCurriculum(lineIds: readonly string[]): {
  data: Curriculum | null;
  failed: boolean;
} {
  const key = cacheKey(lineIds);
  const [state, setState] = useState<{
    key: string;
    data: Curriculum | null;
    failed: boolean;
  }>({ key: '', data: null, failed: false });

  useEffect(() => {
    if (!key) return;
    let active = true;
    loadCurriculum(key.split('+')).then(
      (data) => active && setState({ key, data, failed: false }),
      () => active && setState({ key, data: null, failed: true }),
    );
    return () => {
      active = false;
    };
  }, [key]);

  return state.key === key
    ? { data: state.data, failed: state.failed }
    : { data: null, failed: false };
}

const SYMBOL_LINE = new Map<string, string>();
for (const [lineId, levels] of Object.entries(SYMBOL_INDEX)) {
  for (const id of [...levels.L1, ...levels.L2, ...levels.L3]) {
    SYMBOL_LINE.set(id, lineId);
  }
}

/** 濾掉已不存在的符號（例如舊備份留下的 id） */
export const knownSymbolIds = (ids: readonly string[]) => ids.filter((id) => SYMBOL_LINE.has(id));

/** 這些符號分屬哪些路線（未知 id 略過）。 */
export function linesOfSymbols(ids: readonly (string | undefined)[]): string[] {
  const found = new Set(ids.map((id) => (id ? SYMBOL_LINE.get(id) : undefined)));
  return ALL_LINE_IDS.filter((id) => found.has(id));
}

export const TOTAL_SYMBOLS = SYMBOL_LINE.size;

/** 路線內的符號 id 與難度；不需載入課程內容即可算進度。 */
export function getLineSymbolRefs(lineId: string): Pick<SymbolItem, 'id' | 'level'>[] {
  const levels = SYMBOL_INDEX[lineId];
  if (!levels) return [];
  return (['L1', 'L2', 'L3'] as const).flatMap((level) =>
    levels[level].map((id) => ({ id, level })),
  );
}
