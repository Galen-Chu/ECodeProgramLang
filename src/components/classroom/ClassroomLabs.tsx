import { Suspense, useState } from 'react';
import type { LineConfig } from '../../types/learning';
import { ACCENT_STYLES } from '../../utils/accent';
import { ConfusableDuelLab } from '../labs/ConfusableDuelLab';
import { MorseLab } from '../labs/MorseLab';
import { RegexTesterLab } from '../labs/RegexTesterLab';
import { TruthTableLab } from '../labs/TruthTableLab';
import { LAB_LABEL, labsForLine } from './platformLab';

interface ClassroomLabsProps {
  line: LineConfig;
  onEarnXp?: (xp: number) => void;
}

export function ClassroomLabs({ line, onEarnXp }: ClassroomLabsProps) {
  const labs = labsForLine(line);
  const [lab, setLab] = useState(labs[0]);

  return (
    <div className="space-y-5">
      {labs.length > 1 && (
        <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="選擇實驗室">
          {labs.map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={lab === id}
              onClick={() => setLab(id)}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                lab === id
                  ? ACCENT_STYLES[line.accent].pillActive
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {LAB_LABEL[id]}
            </button>
          ))}
        </div>
      )}

      {lab === 'truth-table' && <TruthTableLab />}
      {lab === 'regex' && <RegexTesterLab />}
      {lab === 'morse' && <MorseLab onEarnXp={onEarnXp} />}
      {lab === 'confusable-duel' && (
        <Suspense
          fallback={
            <p className="py-10 text-center text-sm text-slate-500" role="status">
              出題中……
            </p>
          }
        >
          <ConfusableDuelLab lineId={line.id} onEarnXp={onEarnXp} />
        </Suspense>
      )}
    </div>
  );
}
