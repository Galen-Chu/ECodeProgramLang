import type { LabTabId } from '../utils/routes';
import { Suspense, useEffect, useRef } from 'react';
import {
  Code2,
  FlaskConical,
  Keyboard,
  Radio,
  Swords,
  Table2,
  TrainFront,
} from 'lucide-react';
import { ConfusableDuelLab } from './labs/ConfusableDuelLab';
import { MorseLab } from './labs/MorseLab';
import { RegexTesterLab } from './labs/RegexTesterLab';
import { TruthTableLab } from './labs/TruthTableLab';
import { TypingLab } from './labs/TypingLab';

interface LabsHubViewProps {
  tab: LabTabId;
  onTabChange: (tab: LabTabId) => void;
  onBackToHub: () => void;
  onEarnXp?: (xp: number) => void;
}

export function LabsHubView({
  tab,
  onTabChange: setTab,
  onBackToHub,
  onEarnXp,
}: LabsHubViewProps) {
  const navRef = useRef<HTMLElement>(null);

  // 手機上分頁列放不下，把目前的分頁捲到看得見的位置
  useEffect(() => {
    const nav = navRef.current;
    const active = nav?.querySelector<HTMLElement>('[aria-current]');
    if (nav && active) nav.scrollLeft = active.offsetLeft - (nav.clientWidth - active.clientWidth) / 2;
  }, [tab]);

  const tabs: { id: LabTabId; label: string; desc: string; icon: typeof Table2 }[] = [
    {
      id: 'truth-table',
      label: '邏輯真值表產生器',
      desc: '展開命題公式與恆真判斷',
      icon: Table2,
    },
    {
      id: 'regex',
      label: 'Regex 即時測試器',
      desc: '即時高亮匹配與群組',
      icon: Code2,
    },
    {
      id: 'confusable-duel',
      label: '易混淆符號對決',
      desc: '跨領域近親符號專項測驗',
      icon: Swords,
    },
    {
      id: 'typing',
      label: '符號打字練習室',
      desc: '打 Unicode 符號或 LaTeX 指令',
      icon: Keyboard,
    },
    {
      id: 'morse',
      label: '摩斯電碼收發',
      desc: '聽電碼抄收，或自己按鍵發報',
      icon: Radio,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 pb-16">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onBackToHub}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
              >
                <TrainFront className="h-3.5 w-3.5" />
                返回車站
              </button>
              <span className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2 py-1 text-xs font-extrabold text-white">
                <FlaskConical className="h-3.5 w-3.5" />
                LAB
              </span>
              <h1 className="text-base font-extrabold text-slate-900 sm:text-lg">
                形式語言互動實驗室
              </h1>
            </div>
          </div>

          <nav ref={navRef} className="relative flex items-center gap-2 overflow-x-auto pb-0.5">
            {tabs.map((t) => {
              const Icon = t.icon;
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => setTab(t.id)}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
                    active
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 pt-6 sm:px-6">
        {tab === 'truth-table' && <TruthTableLab />}
        {tab === 'regex' && <RegexTesterLab />}
        {tab === 'morse' && <MorseLab onEarnXp={onEarnXp} />}
        {(tab === 'confusable-duel' || tab === 'typing') && (
          <Suspense
            fallback={
              <p className="py-10 text-center text-sm text-slate-500" role="status">
                載入題庫中……
              </p>
            }
          >
            {tab === 'typing' ? (
              <TypingLab onEarnXp={onEarnXp} />
            ) : (
              <ConfusableDuelLab onEarnXp={onEarnXp} />
            )}
          </Suspense>
        )}
      </main>
    </div>
  );
}
