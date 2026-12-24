import type { AccentTheme } from '../types/learning';

export interface LearningTrack {
  id: string;
  emoji: string;
  title: string;
  subtitle: string;
  audience: string;
  estimatedHours: string;
  accent: AccentTheme;
  lineIds: string[];
  outcome: string;
}

export const LEARNING_TRACKS: LearningTrack[] = [
  {
    id: 'track-logic',
    emoji: '🦉',
    title: '哲學與形式邏輯完全路徑',
    subtitle: '從亞里斯多德三段論一路打通到柯里—霍華德同構與線性資源邏輯',
    audience: '哲學系、人文跨領域、想建立嚴謹論證與證明論底氣的學習者',
    estimatedHours: '約 3–4 小時',
    accent: 'indigo',
    lineIds: ['syllogism', 'fol', 'modal', 'proof-theory', 'fuzzy-linear'],
    outcome: '能流暢閱讀哲學論文與邏輯教科書中的量詞、模態算子、推論樹與資源邏輯公式。',
  },
  {
    id: 'track-math',
    emoji: '📐',
    title: '現代數學語言七大支柱路徑',
    subtitle: '以集合論為共同文法，依現代公理化年代貫通分析、拓撲、代數、機率、量子與範疇論',
    audience: '大學理工／數學新生、跨考或自學進階數學論文的讀者',
    estimatedHours: '約 5–6 小時',
    accent: 'emerald',
    lineIds: ['set-theory', 'analysis', 'geometry', 'algebra', 'prob-stat', 'math-physics', 'category'],
    outcome: '徹底告別「看到陌生希臘字母、算子與黑板粗體就卡住」的數學閱讀障礙。',
  },
  {
    id: 'track-ai-data',
    emoji: '🤖',
    title: 'AI・機器學習與資料科學路徑',
    subtitle: '從集合、梯度下降與貝葉斯機率出發，銜接 Python、R 與 Julia 科學計算符號',
    audience: '資料分析師、AI 工程師、準備閱讀深度學習論文的學習者',
    estimatedHours: '約 4–5 小時',
    accent: 'teal',
    lineIds: ['set-theory', 'analysis', 'prob-stat', 'prog-universal', 'python', 'r-lang', 'julia'],
    outcome: '能同時讀懂論文裡的 ∇ℒ、P(θ|D) ∝、Aᵀ、⊗，以及 Python / R / Julia 實作語法。',
  },
  {
    id: 'track-fullstack',
    emoji: '🌐',
    title: '現代全端與雲端工程師路徑',
    subtitle: '從跨語言通用符號與 Regex 出發，打通 Web 標記、樣式、TS、SQL、YAML、Docker 與 GraphQL',
    audience: '前後端工程師、轉職自學者、需要讀懂各式設定檔與 API 契約的開發者',
    estimatedHours: '約 5 小時',
    accent: 'sky',
    lineIds: ['prog-universal', 'html-xml', 'url', 'css', 'typescript', 'sql', 'yaml-markdown', 'make-docker', 'schema-contract'],
    outcome: '一眼看穿現代專案中從 Regex、CSS 組合器、URL、TS 型別到 CI/CD YAML 與 API 契約的所有符號。',
  },
  {
    id: 'track-systems-verify',
    emoji: '🦀',
    title: '硬體、系統底層到 2026 形式驗證路徑',
    subtitle: '從 Verilog 電路、韌體暫存器、C/C++、Rust 一路演進至 Lean 4 與 Rattle 編譯期證明',
    audience: '系統工程師、嵌入式／IC 設計者、對記憶體安全與 AI 形式驗證有興趣的開發者',
    estimatedHours: '約 5–6 小時',
    accent: 'orange',
    lineIds: ['verilog', 'assembly', 'cpp', 'rust', 'proof-theory', 'lean', 'rattle'],
    outcome: '理解底層硬體並行與記憶體所有權，並見證 1番線邏輯如何與 3番線系統程式重新合流。',
  },
  {
    id: 'track-semiformal',
    emoji: '🎼',
    title: '跨領域半形式記譜探索路徑',
    subtitle: '以古德曼記譜哲學走訪五線譜、煉金術到週期表、棋譜、IPA 國際音標與拉邦舞譜',
    audience: '對音樂、語言學、化學史、舞蹈或人類符號學充滿好奇的跨界探索者',
    estimatedHours: '約 2.5–3 小時',
    accent: 'rose',
    lineIds: ['staff-notation', 'chemistry', 'chess-notation', 'ipa', 'labanotation'],
    outcome: '體會人類如何把聲音、物質、對局、語音與三維身體動作編碼成可重現的視覺符號。',
  },
];

/** Recommended prerequisite lineIds for guided classroom navigation */
export const LINE_PREREQUISITES: Record<string, string[]> = {
  fol: ['syllogism'],
  modal: ['fol'],
  'proof-theory': ['fol'],
  'fuzzy-linear': ['fol', 'modal'],
  analysis: ['set-theory'],
  geometry: ['set-theory', 'analysis'],
  algebra: ['set-theory'],
  'prob-stat': ['set-theory', 'analysis'],
  'math-physics': ['analysis', 'prob-stat'],
  category: ['set-theory', 'algebra'],
  python: ['prog-universal'],
  typescript: ['prog-universal'],
  rust: ['prog-universal', 'cpp'],
  haskell: ['prog-universal', 'set-theory'],
  cpp: ['prog-universal'],
  go: ['prog-universal', 'cpp'],
  sql: ['prog-universal', 'set-theory'],
  shell: ['prog-universal'],
  verilog: ['fol', 'prog-universal'],
  assembly: ['prog-universal', 'cpp'],
  'java-csharp': ['prog-universal'],
  lisp: ['prog-universal'],
  prolog: ['fol'],
  'r-lang': ['prog-universal', 'prob-stat'],
  swift: ['prog-universal', 'java-csharp'],
  rattle: ['rust', 'proof-theory', 'lean'],
  vhdl: ['fol', 'verilog'],
  ruby: ['prog-universal'],
  kotlin: ['prog-universal', 'java-csharp'],
  'erlang-elixir': ['prog-universal', 'prolog'],
  lean: ['fol', 'proof-theory'],
  julia: ['analysis', 'python'],
  zig: ['prog-universal', 'cpp'],
  dart: ['prog-universal', 'java-csharp'],
  'ocaml-fsharp': ['prog-universal', 'haskell'],
  lua: ['prog-universal'],
  php: ['prog-universal', 'html-xml'],
  css: ['html-xml'],
  xpath: ['html-xml'],
  tex: ['set-theory'],
  'schema-contract': ['yaml-markdown'],
  'make-docker': ['shell'],
};

/**
 * Curriculum expansion target per line:
 * Helps learners & contributors see whether a line is at full course depth
 * or still open for deeper expansion in future curriculum waves.
 */
export function getLineDepthBadge(symbolCount: number): {
  label: string;
  badgeClass: string;
} {
  if (symbolCount >= 8) {
    return {
      label: '完整主題課',
      badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    };
  }
  if (symbolCount >= 6) {
    return {
      label: '標準核心課',
      badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
    };
  }
  return {
    label: '精選導讀版',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
  };
}
