import { Suspense, lazy, useState } from 'react';
import { useCurriculum } from '../data';
import { isLearned } from '../hooks/useProgress';
import type {
  DifficultyLevel,
  LineConfig,
  SymbolItem,
  UserProgress,
} from '../types/learning';
import type { ClassroomTab } from '../utils/routes';
import { FlashcardsView } from './FlashcardsView';
import { ReadingGuideView } from './ReadingGuideView';
import { SymbolTable } from './SymbolTable';
import { ClassroomHeader } from './classroom/ClassroomHeader';
import { ClassroomHome } from './classroom/ClassroomHome';
import { PLATFORM_LAB } from './classroom/platformLab';
import { ConfusableDuelLab } from './labs/ConfusableDuelLab';
import { RegexTesterLab } from './labs/RegexTesterLab';
import { TruthTableLab } from './labs/TruthTableLab';

// 測驗含題庫，點開測驗頁才下載
const QuizView = lazy(() => import('./QuizView').then((m) => ({ default: m.QuizView })));

interface LineClassroomProps {
  line: LineConfig;
  tab: ClassroomTab;
  onTabChange: (tab: ClassroomTab) => void;
  progress: UserProgress;
  onBackToHub: () => void;
  onSwitchLine: (lineId: string, tab?: ClassroomTab) => void;
  onSelectSymbol: (sym: SymbolItem) => void;
  onPractice: (id: string) => void;
  onToggleMemorized: (id: string) => void;
  onToggleReadPattern: (patternId: string) => void;
  onCompleteQuiz: (
    correctIds: string[],
    wrongIds: string[],
    isPerfect: boolean
  ) => void;
  onEarnXp?: (xp: number) => void;
}

export function LineClassroom({
  line,
  tab,
  onTabChange: setTab,
  progress,
  onBackToHub,
  onSwitchLine,
  onSelectSymbol,
  onPractice,
  onToggleMemorized,
  onToggleReadPattern,
  onCompleteQuiz,
  onEarnXp,
}: LineClassroomProps) {
  const [symbolLevelPreset, setSymbolLevelPreset] = useState<'ALL' | DifficultyLevel>('ALL');
  const { symbols, patterns } = useCurriculum([line.id]);

  const doneCount = symbols.filter((s) => isLearned(progress, s.id)).length;
  const mistakeCount = symbols.filter((s) => progress.mistakeIds.includes(s.id)).length;
  const lab = PLATFORM_LAB[line.platformId];

  const selectTab = (next: ClassroomTab, level: 'ALL' | DifficultyLevel = 'ALL') => {
    if (next === 'symbols') setSymbolLevelPreset(level);
    setTab(next);
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-16">
      <ClassroomHeader
        line={line}
        tab={tab}
        symbolCount={symbols.length}
        patternCount={patterns.length}
        doneCount={doneCount}
        mistakeCount={mistakeCount}
        onSelectTab={selectTab}
        onBackToHub={onBackToHub}
      />

      <main className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
        {tab === 'home' && (
          <ClassroomHome
            line={line}
            symbols={symbols}
            patterns={patterns}
            progress={progress}
            doneCount={doneCount}
            mistakeCount={mistakeCount}
            onOpenLevel={(level) => selectTab('symbols', level)}
            onSelectTab={selectTab}
            onSwitchLine={onSwitchLine}
            onSelectSymbol={onSelectSymbol}
            onPractice={onPractice}
          />
        )}

        {tab === 'symbols' && (
          <SymbolTable
            key={symbolLevelPreset}
            line={line}
            symbols={symbols}
            progress={progress}
            initialLevel={symbolLevelPreset}
            onSelectSymbol={onSelectSymbol}
            onPractice={onPractice}
          />
        )}

        {tab === 'flashcards' && (
          <FlashcardsView
            line={line}
            symbols={symbols}
            progress={progress}
            onPractice={onPractice}
            onToggleMemorized={onToggleMemorized}
          />
        )}

        {tab === 'patterns' && (
          <ReadingGuideView
            line={line}
            patterns={patterns}
            progress={progress}
            onToggleRead={onToggleReadPattern}
          />
        )}

        {tab === 'quiz' && (
          <Suspense
            fallback={
              <p className="py-10 text-center text-sm text-slate-500" role="status">
                出題中……
              </p>
            }
          >
            <QuizView
              line={line}
              symbols={symbols}
              progress={progress}
              onCompleteQuiz={onCompleteQuiz}
            />
          </Suspense>
        )}

        {tab === 'lab' && lab === 'truth-table' && <TruthTableLab />}
        {tab === 'lab' && lab === 'regex' && <RegexTesterLab />}
        {tab === 'lab' && lab === 'confusable-duel' && <ConfusableDuelLab onEarnXp={onEarnXp} />}
      </main>
    </div>
  );
}
