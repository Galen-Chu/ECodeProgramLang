import { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  RotateCcw,
  Swords,
  Trophy,
  XCircle,
} from 'lucide-react';
import type { RenderMode } from '../../types/learning';
import { SymbolDisplay } from '../SymbolDisplay';

interface DuelOption {
  id: string;
  symbol: string;
  latex?: string;
  renderMode: RenderMode;
  hint: string;
}

interface DuelQuestion {
  id: string;
  domain: string;
  prompt: string;
  answerId: string;
  options: DuelOption[];
  explanation: string;
}

const DUEL_BANK: DuelQuestion[] = [
  {
    id: 'duel-turnstile',
    domain: '哲學邏輯',
    prompt: '在元邏輯中，表示「由前提集合可純粹透過形式規則『語法證明』出結論」的是哪個符號？',
    answerId: 'vdash',
    options: [
      { id: 'vdash', symbol: '⊢', latex: '\\vdash', renderMode: 'katex', hint: '語法可推導' },
      { id: 'models', symbol: '⊨', latex: '\\models', renderMode: 'katex', hint: '語意模型滿足' },
      { id: 'bot', symbol: '⊥', latex: '\\bot', renderMode: 'katex', hint: '矛盾／恆假' },
      { id: 'top', symbol: '⊤', latex: '\\top', renderMode: 'katex', hint: '恆真常數' },
    ],
    explanation:
      '單橫槓 ⊢ 代表「語法可證性」（證明步數）；雙橫槓 ⊨ 代表「語意後承」（所有模型下皆為真）；倒立的 ⊥ 則是矛盾。',
  },
  {
    id: 'duel-in-subset',
    domain: '數學集合論',
    prompt: '要表達「單一元素 3 是集合 {1, 2, 3} 的成員」，應該使用哪個符號？',
    answerId: 'in',
    options: [
      { id: 'in', symbol: '∈', latex: '\\in', renderMode: 'katex', hint: '元素屬於集合' },
      { id: 'subseteq', symbol: '⊆', latex: '\\subseteq', renderMode: 'katex', hint: '集合包含於集合' },
      { id: 'exists', symbol: '∃', latex: '\\exists', renderMode: 'katex', hint: '存在量詞' },
      { id: 'eps', symbol: 'ε', latex: '\\varepsilon', renderMode: 'katex', hint: '極小正數' },
    ],
    explanation:
      '∈ 連接「元素與集合」（3 ∈ {1,2,3}）；⊆ 連接「集合與集合」（{3} ⊆ {1,2,3}）；∃ 是開口向左的存在量詞；ε 是希臘字母。',
  },
  {
    id: 'duel-nullish',
    domain: 'TypeScript / JS',
    prompt: '在 JS / TS 中想給變數預設值，但「保留 0 與空字串 ""」，只在 null 或 undefined 時才替換，該用哪個？',
    answerId: 'nullish',
    options: [
      { id: 'nullish', symbol: '??', renderMode: 'code', hint: '空值合併' },
      { id: 'or', symbol: '||', renderMode: 'code', hint: '邏輯或（會吞掉 0）' },
      { id: 'opt', symbol: '?.', renderMode: 'code', hint: '可選串連' },
      { id: 'nonnull', symbol: 'x!', renderMode: 'code', hint: 'TS 非空斷言' },
    ],
    explanation:
      '0 || 50 會把 0 當假值誤改成 50；0 ?? 50 只認 null / undefined，會正確保留 0！?. 則是安全存取深層屬性。',
  },
  {
    id: 'duel-xor-pow',
    domain: '跨語言程式',
    prompt: '在 Python 中要計算「2 的 10 次方 (= 1024)」，而不是位元互斥或，應該使用哪個符號？',
    answerId: 'pow',
    options: [
      { id: 'pow', symbol: '**', renderMode: 'code', hint: '乘冪次方' },
      { id: 'caret', symbol: '^', renderMode: 'code', hint: '位元 XOR' },
      { id: 'oplus', symbol: '⊕', latex: '\\oplus', renderMode: 'katex', hint: '邏輯互斥或' },
      { id: 'shift', symbol: '<<', renderMode: 'code', hint: '位元左移' },
    ],
    explanation:
      '經典陷阱：在 Python / JS / C / Rust 裡 2 ^ 10 是位元 XOR (= 8)，次方在 Python/JS 應寫 2 ** 10（或用 1 << 10）。',
  },
  {
    id: 'duel-and-family',
    domain: '跨領域對照',
    prompt: '哪一個符號專用於「集合論」中取得兩個集合的共同交集元素？',
    answerId: 'cap',
    options: [
      { id: 'cap', symbol: '∩', latex: '\\cap', renderMode: 'katex', hint: '集合交集' },
      { id: 'land', symbol: '∧', latex: '\\land', renderMode: 'katex', hint: '命題合取' },
      { id: 'cup', symbol: '∪', latex: '\\cup', renderMode: 'katex', hint: '集合聯集' },
      { id: 'amp', symbol: '&&', renderMode: 'code', hint: '程式短路邏輯且' },
    ],
    explanation:
      '圓頂帽子 ∩ 用在集合之間（A ∩ B）；尖角 ∧ 用在邏輯命題之間（P ∧ Q）；&& 用在程式碼布林運算；開口向上 ∪ 是聯集。',
  },
  {
    id: 'duel-arrows',
    domain: '數學與程式',
    prompt: '在數學函數定義 f: ℝ → ℝ 中，用來寫「具體輸入元素 x 對應到 x²」的帶豎槓箭頭是哪個？',
    answerId: 'mapsto',
    options: [
      { id: 'mapsto', symbol: '↦', latex: '\\mapsto', renderMode: 'katex', hint: '元素映射' },
      { id: 'to', symbol: '→', latex: '\\to', renderMode: 'katex', hint: '集合對應／條件' },
      { id: 'imp', symbol: '⇒', latex: '\\Rightarrow', renderMode: 'katex', hint: '邏輯推出' },
      { id: 'gochan', symbol: '<-', renderMode: 'code', hint: 'Go 通道收發' },
    ],
    explanation:
      '集合到集合用無豎槓的 →（ℝ → ℝ）；單一元素到輸出值用帶豎槓的 ↦（x ↦ x²）；雙線 ⇒ 表邏輯推出。',
  },
  {
    id: 'duel-shell-redirect',
    domain: 'Shell / Bash',
    prompt: '在 Bash 終端機中，想把執行結果「安全附加到檔案尾端，不要清空覆蓋舊日誌」，該用哪個符號？',
    answerId: 'append',
    options: [
      { id: 'append', symbol: '>>', renderMode: 'code', hint: '附加寫入' },
      { id: 'over', symbol: '>', renderMode: 'code', hint: '清空覆寫' },
      { id: 'pipe', symbol: '|', renderMode: 'code', hint: '管線傳給下個指令' },
      { id: 'merge', symbol: '2>&1', renderMode: 'code', hint: '錯誤併入標準輸出' },
    ],
    explanation:
      '單大於 > 會直接截斷清空原本檔案！雙大於 >> 才會接在檔尾；| 是送給下個指令；2>&1 是合併 stderr 到 stdout。',
  },
  {
    id: 'duel-tensor-xor',
    domain: '矩陣與邏輯',
    prompt: '在量子計算與張量代數中，將兩個狀態 |0⟩ 與 |1⟩ 組合成複合空間的「張量積」符號是哪個？',
    answerId: 'otimes',
    options: [
      { id: 'otimes', symbol: '⊗', latex: '\\otimes', renderMode: 'katex', hint: '張量積' },
      { id: 'oplus', symbol: '⊕', latex: '\\oplus', renderMode: 'katex', hint: '直和／互斥或' },
      { id: 'circ', symbol: '∘', latex: '\\circ', renderMode: 'katex', hint: '函數合成' },
      { id: 'propto', symbol: '∝', latex: '\\propto', renderMode: 'katex', hint: '正比於' },
    ],
    explanation:
      '圈乘 ⊗ 是張量積（Tensor Product）；圈加 ⊕ 是向量空間直和或邏輯 XOR；小圓 ∘ 是函數合成；∝ 是正比於。',
  },
  {
    id: 'duel-sql-pipe',
    domain: 'SQL vs 通用程式',
    prompt: '在標準 SQL（如 PostgreSQL / SQLite）的 SELECT 語句裡，雙豎線 || 代表什麼意義？',
    answerId: 'concat',
    options: [
      { id: 'concat', symbol: "a || b", renderMode: 'code', hint: '字串串接（如名+姓）' },
      { id: 'or', symbol: 'OR', renderMode: 'code', hint: 'SQL 邏輯或請用關鍵字' },
      { id: 'neq', symbol: '<>', renderMode: 'code', hint: 'SQL 不等於' },
      { id: 'json', symbol: '->>', renderMode: 'code', hint: 'JSON 取純文字' },
    ],
    explanation:
      '標準 SQL 中 || 是字串拼接（first_name || \' \' || last_name），邏輯或要寫關鍵字 OR；<> 才是不等於！',
  },
  {
    id: 'duel-assign-family',
    domain: '跨語言賦值與比較',
    prompt: '在 Go 語言函式內部，一次完成「宣告新變數＋自動推斷型別＋指派初值」的是哪個符號？',
    answerId: 'walrus',
    options: [
      { id: 'walrus', symbol: ':=', renderMode: 'code', hint: 'Go 短變數宣告' },
      { id: 'assign', symbol: '=', renderMode: 'code', hint: '覆寫既有變數' },
      { id: 'eq', symbol: '==', renderMode: 'code', hint: '比較值是否相等' },
      { id: 'seq', symbol: '===', renderMode: 'code', hint: 'JS/TS 嚴格相等' },
    ],
    explanation:
      'Go 用 := 在函式內短宣告並推斷型別（同時 Python 3.8+ 則將 := 用於表達式內賦值的海象運算子）。',
  },
];

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

interface ConfusableDuelLabProps {
  onEarnXp?: (xp: number) => void;
}

export function ConfusableDuelLab({ onEarnXp }: ConfusableDuelLabProps) {
  const [questions, setQuestions] = useState<DuelQuestion[]>(() =>
    shuffle(DUEL_BANK).map((q) => ({ ...q, options: shuffle(q.options) }))
  );
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const q = questions[idx];

  const handlePick = (optId: string) => {
    if (picked !== null) return;
    setPicked(optId);
    if (optId === q.answerId) {
      setScore((s) => s + 1);
    }
  };

  const handleNext = () => {
    if (idx + 1 >= questions.length) {
      setDone(true);
      onEarnXp?.(score * 15);
    } else {
      setIdx((i) => i + 1);
      setPicked(null);
    }
  };

  const handleRestart = () => {
    setQuestions(
      shuffle(DUEL_BANK).map((item) => ({ ...item, options: shuffle(item.options) }))
    );
    setIdx(0);
    setPicked(null);
    setScore(0);
    setDone(false);
  };

  if (done) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-xs">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-100 text-rose-600">
          <Trophy className="h-8 w-8" />
        </div>
        <h3 className="text-2xl font-extrabold text-slate-900">
          跨領域易混淆對決完成！
        </h3>
        <p className="mt-2 text-sm text-slate-600">
          你成功識破了{' '}
          <span className="font-extrabold text-emerald-600">{score}</span> /{' '}
          {questions.length} 個長相極相似的跨領域陷阱符號！
        </p>
        <button
          type="button"
          onClick={handleRestart}
          className="mt-6 inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-slate-800"
        >
          <RotateCcw className="h-4 w-4" />
          重新洗牌再戰一次
        </button>
      </div>
    );
  }

  const isAnswered = picked !== null;
  const isCorrect = picked === q.answerId;

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-rose-200 bg-rose-50/70 px-5 py-3.5">
        <div className="flex items-center gap-2 text-xs font-extrabold text-rose-900">
          <Swords className="h-4 w-4 text-rose-600" />
          互動實驗室 C・跨領域易混淆符號專項特訓
        </div>
        <div className="text-xs font-bold text-rose-800">
          第 {idx + 1} / {questions.length} 題・已識破 {score} 題
        </div>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <span className="inline-block rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700">
          {q.domain}
        </span>
        <h3 className="mt-3 text-lg font-extrabold leading-relaxed text-slate-900">
          {q.prompt}
        </h3>

        <div className="mt-6 grid grid-cols-2 gap-3">
          {q.options.map((opt) => {
            const isRight = opt.id === q.answerId;
            const isPicked = picked === opt.id;
            let style =
              'border-slate-200 bg-white hover:border-slate-400 hover:bg-slate-50';
            if (isAnswered) {
              if (isRight) {
                style = 'border-emerald-500 bg-emerald-50 ring-1 ring-emerald-500';
              } else if (isPicked) {
                style = 'border-rose-500 bg-rose-50 ring-1 ring-rose-500';
              } else {
                style = 'border-slate-200 bg-slate-50 opacity-55';
              }
            }
            return (
              <button
                key={opt.id}
                type="button"
                disabled={isAnswered}
                onClick={() => handlePick(opt.id)}
                className={`flex min-h-24 flex-col items-center justify-center gap-1.5 rounded-2xl border-2 p-4 transition ${style}`}
              >
                <div className="text-slate-900">
                  <SymbolDisplay
                    value={opt.symbol}
                    latex={opt.latex}
                    renderMode={opt.renderMode}
                    size="tile"
                  />
                </div>
                {isAnswered && (
                  <span className="text-[11px] font-semibold text-slate-500">
                    {opt.hint}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {isAnswered && (
          <div
            className={`mt-5 rounded-2xl border p-4 ${
              isCorrect
                ? 'border-emerald-200 bg-emerald-50'
                : 'border-rose-200 bg-rose-50'
            }`}
          >
            <div className="flex items-center gap-2 text-sm font-extrabold">
              {isCorrect ? (
                <>
                  <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                  <span className="text-emerald-900">精準識破！完全沒掉進陷阱</span>
                </>
              ) : (
                <>
                  <XCircle className="h-5 w-5 text-rose-600" />
                  <span className="text-rose-900">這組符號超像！看看它們的關鍵差異：</span>
                </>
              )}
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-700">
              {q.explanation}
            </p>
            <div className="mt-3 flex justify-end">
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800"
              >
                {idx + 1 >= questions.length ? '查看總結' : '下一組對決'}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
