import type { DuelQuestion } from '../utils/duelQuestions';

/** 人工編寫的情境題；lineId 是答案所屬的路線 */
export const DUEL_BANK: (DuelQuestion & { lineId: string })[] = [
  {
    lineId: 'fol',
    domain: '哲學邏輯',
    prompt: '在元邏輯中，表示「由前提集合可純粹透過形式規則『語法證明』出結論」的是哪個符號？',
    answer: '⊢',
    options: [
      { symbol: '⊢', latex: '\\vdash', renderMode: 'katex', hint: '語法可推導' },
      { symbol: '⊨', latex: '\\models', renderMode: 'katex', hint: '語意模型滿足' },
      { symbol: '⊥', latex: '\\bot', renderMode: 'katex', hint: '矛盾／恆假' },
      { symbol: '⊤', latex: '\\top', renderMode: 'katex', hint: '恆真常數' },
    ],
    explanation:
      '單橫槓 ⊢ 代表「語法可證性」（證明步數）；雙橫槓 ⊨ 代表「語意後承」（所有模型下皆為真）；倒立的 ⊥ 則是矛盾。',
  },
  {
    lineId: 'set-theory',
    domain: '數學集合論',
    prompt: '要表達「單一元素 3 是集合 {1, 2, 3} 的成員」，應該使用哪個符號？',
    answer: '∈',
    options: [
      { symbol: '∈', latex: '\\in', renderMode: 'katex', hint: '元素屬於集合' },
      { symbol: '⊆', latex: '\\subseteq', renderMode: 'katex', hint: '集合包含於集合' },
      { symbol: '∃', latex: '\\exists', renderMode: 'katex', hint: '存在量詞' },
      { symbol: 'ε', latex: '\\varepsilon', renderMode: 'katex', hint: '極小正數' },
    ],
    explanation:
      '∈ 連接「元素與集合」（3 ∈ {1,2,3}）；⊆ 連接「集合與集合」（{3} ⊆ {1,2,3}）；∃ 是開口向左的存在量詞；ε 是希臘字母。',
  },
  {
    lineId: 'typescript',
    domain: 'TypeScript / JS',
    prompt: '在 JS / TS 中想給變數預設值，但「保留 0 與空字串 ""」，只在 null 或 undefined 時才替換，該用哪個？',
    answer: '??',
    options: [
      { symbol: '??', renderMode: 'code', hint: '空值合併' },
      { symbol: '||', renderMode: 'code', hint: '邏輯或（會吞掉 0）' },
      { symbol: '?.', renderMode: 'code', hint: '可選串連' },
      { symbol: 'x!', renderMode: 'code', hint: 'TS 非空斷言' },
    ],
    explanation:
      '0 || 50 會把 0 當假值誤改成 50；0 ?? 50 只認 null / undefined，會正確保留 0！?. 則是安全存取深層屬性。',
  },
  {
    lineId: 'python',
    domain: '跨語言程式',
    prompt: '在 Python 中要計算「2 的 10 次方 (= 1024)」，而不是位元互斥或，應該使用哪個符號？',
    answer: '**',
    options: [
      { symbol: '**', renderMode: 'code', hint: '乘冪次方' },
      { symbol: '^', renderMode: 'code', hint: '位元 XOR' },
      { symbol: '⊕', latex: '\\oplus', renderMode: 'katex', hint: '邏輯互斥或' },
      { symbol: '<<', renderMode: 'code', hint: '位元左移' },
    ],
    explanation:
      '經典陷阱：在 Python / JS / C / Rust 裡 2 ^ 10 是位元 XOR (= 8)，次方在 Python/JS 應寫 2 ** 10（或用 1 << 10）。',
  },
  {
    lineId: 'set-theory',
    domain: '跨領域對照',
    prompt: '哪一個符號專用於「集合論」中取得兩個集合的共同交集元素？',
    answer: '∩',
    options: [
      { symbol: '∩', latex: '\\cap', renderMode: 'katex', hint: '集合交集' },
      { symbol: '∧', latex: '\\land', renderMode: 'katex', hint: '命題合取' },
      { symbol: '∪', latex: '\\cup', renderMode: 'katex', hint: '集合聯集' },
      { symbol: '&&', renderMode: 'code', hint: '程式短路邏輯且' },
    ],
    explanation:
      '圓頂帽子 ∩ 用在集合之間（A ∩ B）；尖角 ∧ 用在邏輯命題之間（P ∧ Q）；&& 用在程式碼布林運算；開口向上 ∪ 是聯集。',
  },
  {
    lineId: 'set-theory',
    domain: '數學與程式',
    prompt: '在數學函數定義 f: ℝ → ℝ 中，用來寫「具體輸入元素 x 對應到 x²」的帶豎槓箭頭是哪個？',
    answer: '↦',
    options: [
      { symbol: '↦', latex: '\\mapsto', renderMode: 'katex', hint: '元素映射' },
      { symbol: '→', latex: '\\to', renderMode: 'katex', hint: '集合對應／條件' },
      { symbol: '⇒', latex: '\\Rightarrow', renderMode: 'katex', hint: '邏輯推出' },
      { symbol: '<-', renderMode: 'code', hint: 'Go 通道收發' },
    ],
    explanation:
      '集合到集合用無豎槓的 →（ℝ → ℝ）；單一元素到輸出值用帶豎槓的 ↦（x ↦ x²）；雙線 ⇒ 表邏輯推出。',
  },
  {
    lineId: 'shell',
    domain: 'Shell / Bash',
    prompt: '在 Bash 終端機中，想把執行結果「安全附加到檔案尾端，不要清空覆蓋舊日誌」，該用哪個符號？',
    answer: '>>',
    options: [
      { symbol: '>>', renderMode: 'code', hint: '附加寫入' },
      { symbol: '>', renderMode: 'code', hint: '清空覆寫' },
      { symbol: '|', renderMode: 'code', hint: '管線傳給下個指令' },
      { symbol: '2>&1', renderMode: 'code', hint: '錯誤併入標準輸出' },
    ],
    explanation:
      '單大於 > 會直接截斷清空原本檔案！雙大於 >> 才會接在檔尾；| 是送給下個指令；2>&1 是合併 stderr 到 stdout。',
  },
  {
    lineId: 'prob-stat',
    domain: '矩陣與邏輯',
    prompt: '在量子計算與張量代數中，將兩個狀態 |0⟩ 與 |1⟩ 組合成複合空間的「張量積」符號是哪個？',
    answer: '⊗',
    options: [
      { symbol: '⊗', latex: '\\otimes', renderMode: 'katex', hint: '張量積' },
      { symbol: '⊕', latex: '\\oplus', renderMode: 'katex', hint: '直和／互斥或' },
      { symbol: '∘', latex: '\\circ', renderMode: 'katex', hint: '函數合成' },
      { symbol: '∝', latex: '\\propto', renderMode: 'katex', hint: '正比於' },
    ],
    explanation:
      '圈乘 ⊗ 是張量積（Tensor Product）；圈加 ⊕ 是向量空間直和或邏輯 XOR；小圓 ∘ 是函數合成；∝ 是正比於。',
  },
  {
    lineId: 'sql',
    domain: 'SQL vs 通用程式',
    prompt: '在標準 SQL（如 PostgreSQL / SQLite）的 SELECT 語句裡，雙豎線 || 代表什麼意義？',
    answer: 'a || b',
    options: [
      { symbol: 'a || b', renderMode: 'code', hint: '字串串接（如名+姓）' },
      { symbol: 'OR', renderMode: 'code', hint: 'SQL 邏輯或請用關鍵字' },
      { symbol: '<>', renderMode: 'code', hint: 'SQL 不等於' },
      { symbol: '->>', renderMode: 'code', hint: 'JSON 取純文字' },
    ],
    explanation:
      '標準 SQL 中 || 是字串拼接（first_name || \' \' || last_name），邏輯或要寫關鍵字 OR；<> 才是不等於！',
  },
  {
    lineId: 'go',
    domain: '跨語言賦值與比較',
    prompt: '在 Go 語言函式內部，一次完成「宣告新變數＋自動推斷型別＋指派初值」的是哪個符號？',
    answer: ':=',
    options: [
      { symbol: ':=', renderMode: 'code', hint: 'Go 短變數宣告' },
      { symbol: '=', renderMode: 'code', hint: '覆寫既有變數' },
      { symbol: '==', renderMode: 'code', hint: '比較值是否相等' },
      { symbol: '===', renderMode: 'code', hint: 'JS/TS 嚴格相等' },
    ],
    explanation:
      'Go 用 := 在函式內短宣告並推斷型別（同時 Python 3.8+ 則將 := 用於表達式內賦值的海象運算子）。',
  },
];
