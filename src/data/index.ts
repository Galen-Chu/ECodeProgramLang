// 畫面共用的輕量資料入口：課程內容（content/）一律經 curriculum 按路線載入，
// 不要在這裡匯出，也不要由元件直接匯入 all.ts。
export { PLATFORMS, LINES, LINE_MAP } from './lines';
export { PROG_SYSTEMS } from './progSystems';
export {
  LEARNING_TRACKS,
  LINE_PREREQUISITES,
  getLineDepthBadge,
  type LearningTrack,
} from './learningTracks';
export {
  ALL_LINE_IDS,
  TOTAL_SYMBOLS,
  getLineSymbolRefs,
  knownSymbolIds,
  linesOfSymbols,
  useBackgroundCurriculum,
  useCurriculum,
  type Curriculum,
} from './curriculum';
