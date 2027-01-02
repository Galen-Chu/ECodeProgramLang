export const ATLAS_TABS = {
  spectrum: '語言演化光譜',
  lineage: '程式語言譜系樹',
  'domain-formal': '標記與查詢語言',
  compare: '跨語言對照表',
} as const;
export const LAB_TABS = {
  'truth-table': '真值表產生器',
  regex: 'Regex 測試器',
  'confusable-duel': '易混淆對決',
  typing: '符號打字練習',
  morse: '摩斯電碼收發',
} as const;
export const CLASSROOM_TABS = {
  home: '',
  symbols: '符號總表',
  flashcards: '字卡練習',
  patterns: '句型拆解',
  quiz: '測驗與錯題',
  lab: '實驗室',
} as const;

export type AtlasTab = keyof typeof ATLAS_TABS;
export type LabTabId = keyof typeof LAB_TABS;
export type ClassroomTab = keyof typeof CLASSROOM_TABS;

export type AppView =
  | { type: 'hub' }
  | { type: 'line'; lineId: string; tab: ClassroomTab }
  | { type: 'progress' }
  | { type: 'review' }
  | { type: 'labs'; tab: LabTabId }
  | {
      type: 'atlas';
      tab: AtlasTab;
      /** 對照表選中的主題 */
      topic?: string;
    }
  | { type: 'tracks' };

export interface AppRoute {
  view: AppView;
  /** 開啟詳情視窗的符號 */
  symbolId: string | null;
}

/** 不認識的分頁一律回到第一個 */
function pickTab<T extends string>(tabs: Record<T, string>, value: string | undefined): T {
  const ids = Object.keys(tabs) as T[];
  return ids.find((id) => id === value) ?? ids[0];
}

function parseView([page, id, tab]: string[]): AppView {
  if (page === 'tracks' || page === 'progress' || page === 'review') return { type: page };
  if (page === 'atlas') {
    const atlasTab = pickTab(ATLAS_TABS, id);
    return { type: 'atlas', tab: atlasTab, ...(atlasTab === 'compare' && tab && { topic: tab }) };
  }
  if (page === 'labs') return { type: 'labs', tab: pickTab(LAB_TABS, id) };
  if (page === 'line' && id) return { type: 'line', lineId: id, tab: pickTab(CLASSROOM_TABS, tab) };
  return { type: 'hub' };
}

/** 以 location.hash 承載畫面狀態：可分享連結，也讓瀏覽器的上一頁／下一頁可用 */
export function parseHash(hash: string): AppRoute {
  const [path, query = ''] = hash.replace(/^#\/?/, '').split('?');
  return {
    view: parseView(path.split('/').filter(Boolean)),
    symbolId: new URLSearchParams(query).get('symbol') || null,
  };
}

function viewToHash(view: AppView): string {
  switch (view.type) {
    case 'hub':
      return '';
    case 'atlas':
      return `#/atlas/${view.tab}${view.topic ? `/${view.topic}` : ''}`;
    case 'labs':
      return `#/labs/${view.tab}`;
    case 'line':
      return `#/line/${view.lineId}${view.tab === 'home' ? '' : `/${view.tab}`}`;
    default:
      return `#/${view.type}`;
  }
}

export function routeToHash({ view, symbolId }: AppRoute): string {
  const hash = viewToHash(view);
  return symbolId ? `${hash || '#/'}?symbol=${encodeURIComponent(symbolId)}` : hash;
}
