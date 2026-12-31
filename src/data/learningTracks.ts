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
    subtitle: '從 Verilog 電路、C/C++、韌體暫存器、Rust 一路演進至 Lean 4 與 Rattle 編譯期證明',
    audience: '系統工程師、嵌入式／IC 設計者、對記憶體安全與 AI 形式驗證有興趣的開發者',
    estimatedHours: '約 5–6 小時',
    accent: 'orange',
    lineIds: ['verilog', 'cpp', 'assembly', 'rust', 'proof-theory', 'lean', 'rattle'],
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
  {
    id: 'track-functional',
    emoji: '🧮',
    title: '函數式思維路徑',
    subtitle: '從 Lisp 的串列與 lambda 出發，走過樣式比對、管線與不可變資料，最後看懂背後的範疇論',
    audience: '寫過命令式語言，想理解 map、管線、Option 與 Monad 從哪裡來的開發者',
    estimatedHours: '約 4 小時',
    accent: 'violet',
    lineIds: ['lisp', 'ocaml-fsharp', 'erlang-elixir', 'haskell', 'category'],
    outcome: '看到 |>、>>=、<$> 與樣式比對時，能說出資料怎麼流動，也能把同樣的想法帶回日常使用的語言。',
  },
  {
    id: 'track-mobile',
    emoji: '📱',
    title: '行動應用開發路徑',
    subtitle: '先掌握 Java 與 C# 的物件語法，再比較 Swift、Kotlin 與 Dart 如何處理空值與非同步',
    audience: '想開發 iOS、Android 或 Flutter 應用程式，或需要在三者之間切換的開發者',
    estimatedHours: '約 3–4 小時',
    accent: 'fuchsia',
    lineIds: ['prog-universal', 'java-csharp', 'swift', 'kotlin', 'dart'],
    outcome: '分得清 ?.、??、?:、! 與 !! 在各語言的差別，能讀懂三大行動平台的範例程式。',
  },
  {
    id: 'track-scripting',
    emoji: '🧰',
    title: '腳本與自動化路徑',
    subtitle: '從 Shell 管線開始，銜接 Python、Ruby、Lua 與 PHP，再用 Make 與 Docker 串成流程',
    audience: '需要處理檔案、批次工作、遊戲模組或網站後端腳本的工程師與維運人員',
    estimatedHours: '約 4 小時',
    accent: 'amber',
    lineIds: ['prog-universal', 'shell', 'python', 'ruby', 'lua', 'php', 'make-docker'],
    outcome: '能讀懂並修改常見的自動化腳本，知道引號、真假值與字串串接在各語言有什麼不同。',
  },
  {
    id: 'track-concurrency',
    emoji: '🚦',
    title: '並行程式設計路徑',
    subtitle: '比較 Go 的通道、Elixir 的行程訊息與 Rust 的所有權，再看硬體天生就同時運作的電路',
    audience: '寫過單執行緒程式，想弄懂「同時進行」有哪些做法與陷阱的開發者',
    estimatedHours: '約 4 小時',
    accent: 'cyan',
    lineIds: ['prog-universal', 'go', 'erlang-elixir', 'rust', 'verilog', 'vhdl'],
    outcome: '能分辨共享記憶體與傳遞訊息兩種思路，也理解電路裡的 <= 為什麼會同時更新。',
  },
  {
    id: 'track-array',
    emoji: '🧊',
    title: '整批資料運算路徑',
    subtitle: '不寫迴圈，一次處理整張表或整個矩陣：APL、Wolfram、SQL、R 與 Julia 的共同想法',
    audience: '常處理表格、矩陣或統計資料，想寫得更短、更清楚的分析者',
    estimatedHours: '約 4 小時',
    accent: 'teal',
    lineIds: ['prog-universal', 'apl', 'wolfram', 'sql', 'r-lang', 'julia'],
    outcome: '能讀懂化約、遮罩、廣播與分組，並看出不同語言其實在做同一件事。',
  },
  {
    id: 'track-lowlevel',
    emoji: '⚙️',
    title: '記憶體管理路徑',
    subtitle: '從 C/C++ 的指標出發，看組合語言怎麼存取記憶體，再比較 Zig 的明確配置與 Rust 的所有權',
    audience: '會寫有垃圾回收的語言，想弄懂記憶體由誰配置、由誰釋放的開發者',
    estimatedHours: '約 3–4 小時',
    accent: 'orange',
    lineIds: ['prog-universal', 'cpp', 'assembly', 'zig', 'rust'],
    outcome: '看到 *、&、[]T、defer 與 &mut 時，能說出資料放在哪裡、什麼時候釋放。',
  },
  {
    id: 'track-parsing',
    emoji: '🌳',
    title: '文法、剖析與語法樹路徑',
    subtitle: '用 BNF 描述文法，看 Lisp 直接把樹寫出來、Prolog 用規則剖析句子，再用 XPath 在樹裡找資料',
    audience: '想讀懂語言規格書、寫小型剖析器，或常處理巢狀資料的開發者',
    estimatedHours: '約 4 小時',
    accent: 'emerald',
    lineIds: ['prog-universal', 'bnf', 'lisp', 'prolog', 'html-xml', 'xpath'],
    outcome: '能讀懂規格書裡的文法規則，知道優先順序怎麼寫進文法，也能用一行路徑取出樹裡的節點。',
  },
  {
    id: 'track-technical-writing',
    emoji: '✍️',
    title: '論文與技術文件寫作路徑',
    subtitle: '從 Markdown 開始，用 TeX 打出公式，再用純文字畫流程圖、時序圖與 ER 圖',
    audience: '要寫作業、論文、技術文件或 README，想把公式和圖表放進版本控制的人',
    estimatedHours: '約 3 小時',
    accent: 'sky',
    lineIds: ['yaml-markdown', 'set-theory', 'tex', 'html-xml', 'graph-syntax'],
    outcome: '能自己打出有公式、有編號、有圖表的文件，不必截圖貼圖。',
  },
  {
    id: 'track-codes',
    emoji: '📡',
    title: '編碼與訊號路徑',
    subtitle: '同樣是傳遞訊息：盲文用六個點、摩斯用長短、鐵路用燈色與角度、網址用百分號編碼',
    audience: '好奇資訊怎麼變成點、聲音與燈號的人，不需要程式或數學基礎',
    estimatedHours: '約 2 小時',
    accent: 'amber',
    lineIds: ['braille', 'morse', 'railway-signalling', 'url'],
    outcome: '能說出固定長度與變動長度編碼的差別，也理解號誌為什麼要在故障時自動顯示停止。',
  },
  {
    id: 'track-scores-games',
    emoji: '🎲',
    title: '樂譜與棋譜對照路徑',
    subtitle: '同一件事的兩種寫法：五線譜對簡譜，西洋棋譜對象棋譜',
    audience: '會看其中一種譜、想看懂另一種的音樂或棋類愛好者',
    estimatedHours: '約 2 小時',
    accent: 'rose',
    lineIds: ['staff-notation', 'jianpu', 'chess-notation', 'xiangqi'],
    outcome: '能在五線譜與簡譜之間對照音高和時值，也能照著棋譜把一盤棋擺出來。',
  },
  {
    id: 'track-conlang',
    emoji: '🗣️',
    title: '人造語言路徑',
    subtitle: '先用國際音標學會標示發音，再比較規則構詞的世界語、極簡的道本語與像邏輯式的邏輯語',
    audience: '喜歡語言學、想看看人類語言可以怎麼設計的人',
    estimatedHours: '約 3 小時',
    accent: 'fuchsia',
    lineIds: ['ipa', 'esperanto', 'toki-pona', 'fol', 'lojban'],
    outcome: '能拆解世界語單字、讀懂道本語短句，並看出邏輯語的句子怎麼對應到述詞邏輯。',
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
  'ocaml-fsharp': ['prog-universal', 'lisp'],
  lua: ['prog-universal'],
  php: ['prog-universal', 'html-xml'],
  css: ['html-xml'],
  xpath: ['html-xml'],
  tex: ['set-theory'],
  bnf: ['prog-universal'],
  'graph-syntax': ['html-xml'],
  lojban: ['fol'],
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
