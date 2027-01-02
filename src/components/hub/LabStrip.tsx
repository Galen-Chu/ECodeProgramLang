import { Code2, FlaskConical, Radio, Swords, Table2 } from 'lucide-react';
import type { LabTabId } from '../../utils/routes';

interface LabStripProps {
  onOpenLabs: (tab: LabTabId) => void;
}

export function LabStrip({ onOpenLabs }: LabStripProps) {
  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-sm font-extrabold tracking-wide text-slate-700 uppercase">
          <FlaskConical className="h-4 w-4 text-indigo-600" />
          動手實作・形式語言互動實驗室
        </h2>
        <span className="text-xs text-slate-500">邊玩邊驗證符號語意</span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => onOpenLabs('truth-table')}
          className="group flex items-start gap-3.5 rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50/70 to-white p-4 text-left shadow-xs transition hover:-translate-y-0.5 hover:border-indigo-400 hover:shadow-md"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs">
            <Table2 className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-extrabold text-slate-900">
              邏輯真值表產生器
            </div>
            <p className="mt-0.5 text-xs text-slate-600">
              輸入 ¬ ∧ ∨ → ↔ ⊕ 即時展開子公式，自動判定恆真式或矛盾式。
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onOpenLabs('regex')}
          className="group flex items-start gap-3.5 rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50/70 to-white p-4 text-left shadow-xs transition hover:-translate-y-0.5 hover:border-amber-400 hover:shadow-md"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-700 text-white shadow-xs">
            <Code2 className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-extrabold text-slate-900">
              Regex 即時測試器
            </div>
            <p className="mt-0.5 text-xs text-slate-600">
              實測 ^ $ \d (?=...) 與群組擷取，即時高亮每個匹配片段。
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onOpenLabs('confusable-duel')}
          className="group flex items-start gap-3.5 rounded-2xl border border-rose-200 bg-gradient-to-br from-rose-50/70 to-white p-4 text-left shadow-xs transition hover:-translate-y-0.5 hover:border-rose-400 hover:shadow-md"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-600 text-white shadow-xs">
            <Swords className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-extrabold text-slate-900">
              跨領域易混淆對決
            </div>
            <p className="mt-0.5 text-xs text-slate-600">
              直球對決 ⊢ vs ⊨、∈ vs ⊆、?? vs ||、** vs ^ 等經典陷阱。
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onOpenLabs('morse')}
          className="group flex items-start gap-3.5 rounded-2xl border border-teal-200 bg-gradient-to-br from-teal-50/70 to-white p-4 text-left shadow-xs transition hover:-translate-y-0.5 hover:border-teal-400 hover:shadow-md"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-700 text-white shadow-xs">
            <Radio className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-extrabold text-slate-900">
              摩斯電碼收發
            </div>
            <p className="mt-0.5 text-xs text-slate-600">
              聽長短音抄收字母，或按住電鍵自己發報。
            </p>
          </div>
        </button>
      </div>
    </section>
  );
}
