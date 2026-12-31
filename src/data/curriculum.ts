import { use, useEffect, useState } from 'react';
import type {
  LineContent,
  PlatformId,
  ReadingPattern,
  SymbolItem,
} from '../types/learning';
import { LINE_MAP, PLATFORMS } from './lines';
import { SYMBOL_INDEX } from './symbolIndex';

/** 已載入月台的課程內容。未載入月台的符號查不到（symbolMap 回 undefined）。 */
export interface Curriculum {
  symbols: SymbolItem[];
  patterns: ReadingPattern[];
  symbolMap: Record<string, SymbolItem | undefined>;
}

const LOADERS: Record<PlatformId, () => Promise<{ LINE_CONTENTS: LineContent[] }>> = {
  logic: () => import('./content/logic'),
  math: () => import('./content/math'),
  programming: () => import('./content/programming'),
  markup: () => import('./content/markup'),
  semiformal: () => import('./content/semiformal'),
  conlang: () => import('./content/conlang'),
};

export const ALL_PLATFORM_IDS: PlatformId[] = PLATFORMS.map((p) => p.id);

const cache = new Map<string, Promise<Curriculum>>();

function cacheKey(platformIds: readonly PlatformId[]): string {
  return ALL_PLATFORM_IDS.filter((id) => platformIds.includes(id)).join('+');
}

/** 載入指定月台；同一組合只載入一次，回傳的 Promise 參照穩定，可交給 React use()。
 * 失敗的結果也保留：若清掉，use() 重繪時會一直重試；改由 ErrorBoundary 的「重新載入」處理。 */
export function loadCurriculum(platformIds: readonly PlatformId[]): Promise<Curriculum> {
  const key = cacheKey(platformIds);
  const cached = cache.get(key);
  if (cached) return cached;
  const ids = ALL_PLATFORM_IDS.filter((id) => platformIds.includes(id));
  const promise = Promise.all(ids.map((id) => LOADERS[id]())).then((modules) => {
    const contents = modules.flatMap((m) => m.LINE_CONTENTS);
    const symbols = contents.flatMap((c) => c.symbols);
    return {
      symbols,
      patterns: contents.flatMap((c) => c.patterns),
      symbolMap: Object.fromEntries(symbols.map((s) => [s.id, s])),
    };
  });
  cache.set(key, promise);
  return promise;
}

/** 取得課程內容；載入中會觸發最近的 Suspense。 */
export function useCurriculum(platformIds: readonly PlatformId[]): Curriculum {
  return use(loadCurriculum(platformIds));
}

/** 背景載入、不擋畫面：載入完成前（或 platformIds 為空）data 為 null。 */
export function useBackgroundCurriculum(platformIds: readonly PlatformId[]): {
  data: Curriculum | null;
  failed: boolean;
} {
  const key = cacheKey(platformIds);
  const [state, setState] = useState<{
    key: string;
    data: Curriculum | null;
    failed: boolean;
  }>({ key: '', data: null, failed: false });

  useEffect(() => {
    if (!key) return;
    let active = true;
    loadCurriculum(key.split('+') as PlatformId[]).then(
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

const SYMBOL_PLATFORM = new Map<string, PlatformId>();
for (const [lineId, levels] of Object.entries(SYMBOL_INDEX)) {
  const platformId = LINE_MAP[lineId]?.platformId;
  if (!platformId) continue;
  for (const id of [...levels.L1, ...levels.L2, ...levels.L3]) {
    SYMBOL_PLATFORM.set(id, platformId);
  }
}

/** 這些符號分屬哪些月台（未知 id 略過）。 */
export function platformsOfSymbols(ids: readonly (string | undefined)[]): PlatformId[] {
  const found = new Set(ids.map((id) => (id ? SYMBOL_PLATFORM.get(id) : undefined)));
  return ALL_PLATFORM_IDS.filter((id) => found.has(id));
}

export const TOTAL_SYMBOLS = SYMBOL_PLATFORM.size;

/** 路線內的符號 id 與難度；不需載入課程內容即可算進度。 */
export function getLineSymbolRefs(lineId: string): Pick<SymbolItem, 'id' | 'level'>[] {
  const levels = SYMBOL_INDEX[lineId];
  if (!levels) return [];
  return (['L1', 'L2', 'L3'] as const).flatMap((level) =>
    levels[level].map((id) => ({ id, level })),
  );
}
