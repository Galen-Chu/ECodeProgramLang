import { useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Delete, Sparkles, Table2 } from 'lucide-react';
import { buildTruthTable } from '../../utils/logicParser';
import { SymbolDisplay } from '../SymbolDisplay';

const PRESETS = [
  {
    label: '笛摩根定律',
    level: 'L1',
    formula: '¬(P ∧ Q) ↔ (¬P ∨ ¬Q)',
    note: '恆真式：驗證「非(P且Q)」等價於「非P或非Q」',
  },
  {
    label: '逆否命題',
    level: 'L1',
    formula: '(P → Q) ↔ (¬Q → ¬P)',
    note: '恆真式：原命題與逆否命題真值完全相同',
  },
  {
    label: '肯定前件（Modus Ponens）',
    level: 'L1',
    formula: '((P → Q) ∧ P) → Q',
    note: '恆真式：最核心的古典推論規則',
  },
  {
    label: '互斥或展開',
    level: 'L2',
    formula: '(P ⊕ Q) ↔ ((P ∨ Q) ∧ ¬(P ∧ Q))',
    note: '驗證 XOR 的等價展開式',
  },
  {
    label: '歸謬矛盾式',
    level: 'L1',
    formula: 'P ∧ ¬P',
    note: '矛盾式（⊥）：無論 P 真假永遠為假',
  },
  {
    label: '三段論傳遞律',
    level: 'L2',
    formula: '(P → Q) ∧ (Q → R) → (P → R)',
    note: '恆真式：三個變數，真值表共 8 列',
  },
  {
    label: '皮爾士定律 (Peirce)',
    level: 'L3',
    formula: '((P → Q) → P) → P',
    note: '古典邏輯恆真式，但在直覺主義邏輯中不可證！',
  },
];

const KEYPAD = [
  { label: 'P', insert: 'P', kind: 'var' },
  { label: 'Q', insert: 'Q', kind: 'var' },
  { label: 'R', insert: 'R', kind: 'var' },
  { label: '¬', insert: '¬', kind: 'op' },
  { label: '∧', insert: ' ∧ ', kind: 'op' },
  { label: '∨', insert: ' ∨ ', kind: 'op' },
  { label: '→', insert: ' → ', kind: 'op' },
  { label: '↔', insert: ' ↔ ', kind: 'op' },
  { label: '⊕', insert: ' ⊕ ', kind: 'op' },
  { label: '(', insert: '(', kind: 'paren' },
  { label: ')', insert: ')', kind: 'paren' },
  { label: '⊤', insert: '⊤', kind: 'const' },
  { label: '⊥', insert: '⊥', kind: 'const' },
];

export function TruthTableLab() {
  const [formula, setFormula] = useState('¬(P ∧ Q) ↔ (¬P ∨ ¬Q)');

  const parsed = useMemo(() => {
    try {
      return { ok: true as const, data: buildTruthTable(formula) };
    } catch (err) {
      return {
        ok: false as const,
        error: err instanceof Error ? err.message : '公式解析錯誤',
      };
    }
  }, [formula]);

  const appendToken = (tok: string) => {
    setFormula((prev) => prev + tok);
  };

  return (
    <div className="space-y-5">
      {/* Header + Presets */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-indigo-700">
              <Table2 className="h-4 w-4" />
              互動實驗室 A・哲學邏輯工具
            </div>
            <h3 className="mt-1 text-lg font-extrabold text-slate-900">
              命題邏輯真值表產生器
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              輸入或點擊按鈕組合任意命題公式（也支援 ASCII 快捷鍵：
              <code className="font-code mx-1 rounded bg-slate-100 px-1">!</code>
              <code className="font-code mx-1 rounded bg-slate-100 px-1">&amp;</code>
              <code className="font-code mx-1 rounded bg-slate-100 px-1">|</code>
              <code className="font-code mx-1 rounded bg-slate-100 px-1">-&gt;</code>
              <code className="font-code mx-1 rounded bg-slate-100 px-1">&lt;-&gt;</code>
              ），即時展開所有子公式真值並判斷恆真／矛盾！
            </p>
          </div>
        </div>

        {/* Preset Buttons */}
        <div className="mt-4 flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => setFormula(p.formula)}
              title={p.note}
              className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                formula === p.formula
                  ? 'border-indigo-500 bg-indigo-50 text-indigo-800'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <span className="mr-1 text-[10px]">{p.level}</span>
              {p.label}
            </button>
          ))}
        </div>

        {/* Formula Input */}
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            value={formula}
            onChange={(e) => setFormula(e.target.value)}
            aria-label="命題公式"
            placeholder="例如：(P → Q) ↔ (¬P ∨ Q)"
            className="font-code flex-1 rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-base font-semibold text-slate-900 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100"
          />
          <button
            type="button"
            onClick={() => setFormula('')}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
          >
            <Delete className="h-4 w-4" />
            清空
          </button>
        </div>

        {/* Clickable Logic Symbol Keypad */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {KEYPAD.map((k) => (
            <button
              key={k.label}
              type="button"
              onClick={() => appendToken(k.insert)}
              className={`font-math min-w-9 rounded-lg border px-2.5 py-1.5 text-sm font-bold shadow-2xs transition active:scale-95 ${
                k.kind === 'op'
                  ? 'border-indigo-200 bg-indigo-50 text-indigo-800 hover:bg-indigo-100'
                  : k.kind === 'var'
                    ? 'border-slate-300 bg-white text-slate-900 hover:bg-slate-100'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {k.label}
            </button>
          ))}
        </div>
      </div>

      {/* Output / Error */}
      {!parsed.ok ? (
        <div className="flex items-center gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm font-semibold text-rose-800">
          <AlertCircle className="h-5 w-5 shrink-0 text-rose-600" />
          <span>{parsed.error}</span>
        </div>
      ) : (
        <div className="space-y-4">
          {/* KaTeX Rendered Formula + Classification Banner */}
          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center">
            <div className="space-y-1">
              <div className="text-xs font-bold text-slate-500">
                標準化形式公式（KaTeX 即時排版）
              </div>
              <div className="text-slate-900">
                <SymbolDisplay
                  value={parsed.data.formulaLatex}
                  latex={parsed.data.formulaLatex}
                  renderMode="katex"
                  size="tile"
                />
              </div>
            </div>

            <div className="shrink-0">
              {parsed.data.classification === 'tautology' && (
                <div className="inline-flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-emerald-900">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                  <div>
                    <div className="text-sm font-extrabold">恆真式（Tautology ⊤）</div>
                    <div className="text-[11px] text-emerald-700">
                      全部 {parsed.data.rows.length} 種賦值皆為真（永真命題）
                    </div>
                  </div>
                </div>
              )}
              {parsed.data.classification === 'contradiction' && (
                <div className="inline-flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-rose-900">
                  <AlertCircle className="h-5 w-5 text-rose-600" />
                  <div>
                    <div className="text-sm font-extrabold">矛盾式（Contradiction ⊥）</div>
                    <div className="text-[11px] text-rose-700">
                      全部 {parsed.data.rows.length} 種賦值皆為假（不可滿足）
                    </div>
                  </div>
                </div>
              )}
              {parsed.data.classification === 'contingent' && (
                <div className="inline-flex items-center gap-2 rounded-2xl border border-sky-200 bg-sky-50 px-4 py-2.5 text-sky-900">
                  <Sparkles className="h-5 w-5 text-sky-600" />
                  <div>
                    <div className="text-sm font-extrabold">偶真式（Contingent）</div>
                    <div className="text-[11px] text-sky-700">
                      {parsed.data.trueCount} / {parsed.data.rows.length} 個模型為真（可滿足）
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Truth Table Grid */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
            <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="真值表">
              <table className="w-full border-collapse text-center text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50">
                    {parsed.data.variables.map((v) => (
                      <th
                        key={v}
                        className="border-r border-slate-200 px-4 py-3 font-extrabold text-slate-700"
                      >
                        <SymbolDisplay value={v} latex={v} renderMode="katex" size="md" />
                      </th>
                    ))}
                    {parsed.data.subExpressions.map((sub, idx) => (
                      <th
                        key={idx}
                        className={`px-4 py-3 font-bold ${
                          sub.isFinal
                            ? 'bg-indigo-50 text-indigo-900'
                            : 'text-slate-600'
                        }`}
                      >
                        <SymbolDisplay
                          value={sub.latex}
                          latex={sub.latex}
                          renderMode="katex"
                          size="sm"
                        />
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {parsed.data.rows.map((row, rIdx) => (
                    <tr key={rIdx} className="hover:bg-slate-50/80">
                      {parsed.data.variables.map((v) => {
                        const val = row.env[v];
                        return (
                          <td
                            key={v}
                            className="border-r border-slate-200 px-4 py-2.5 font-bold"
                          >
                            <span
                              className={`inline-flex h-6 w-6 items-center justify-center rounded-md text-xs font-extrabold ${
                                val
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-slate-100 text-slate-500'
                              }`}
                            >
                              {val ? 'T' : 'F'}
                            </span>
                          </td>
                        );
                      })}
                      {row.values.map((val, cIdx) => {
                        const isFinal = parsed.data.subExpressions[cIdx]?.isFinal;
                        return (
                          <td
                            key={cIdx}
                            className={`px-4 py-2.5 ${isFinal ? 'bg-indigo-50/40' : ''}`}
                          >
                            <span
                              className={`inline-flex h-6 min-w-7 items-center justify-center rounded-md px-1.5 text-xs font-extrabold ${
                                isFinal
                                  ? val
                                    ? 'bg-emerald-700 text-white shadow-2xs'
                                    : 'bg-rose-600 text-white shadow-2xs'
                                  : val
                                    ? 'bg-emerald-50 text-emerald-700'
                                    : 'bg-rose-50 text-rose-700'
                              }`}
                            >
                              {val ? 'T' : 'F'}
                            </span>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
