import { useState } from 'react';
import { LINE_MAP } from './data';
import { useProgress } from './hooks/useProgress';
import type { SymbolItem } from './types/learning';
import { LanguageAtlasView, type AtlasTab } from './components/LanguageAtlasView';
import { LabsHubView, type LabTabId } from './components/LabsHubView';
import { LearningTracksView } from './components/LearningTracksView';
import { LineClassroom } from './components/LineClassroom';
import { ProgressView } from './components/ProgressView';
import { StationHub } from './components/StationHub';
import { SymbolModal } from './components/SymbolModal';

type AppView =
  | { type: 'hub' }
  | { type: 'line'; lineId: string }
  | { type: 'progress' }
  | { type: 'labs'; tab: LabTabId }
  | { type: 'atlas'; tab: AtlasTab }
  | { type: 'tracks' };

export default function App() {
  const [view, setView] = useState<AppView>({ type: 'hub' });
  const [activeSymbol, setActiveSymbol] = useState<SymbolItem | null>(null);

  const {
    progress,
    recordPractice,
    toggleMemorized,
    toggleReadPattern,
    recordQuizOutcome,
    addXp,
    resetProgress,
  } = useProgress();

  const handleOpenLine = (lineId: string) => {
    setView({ type: 'line', lineId });
    window.scrollTo(0, 0);
  };

  return (
    <>
      {view.type === 'hub' && (
        <StationHub
          progress={progress}
          onSelectLine={handleOpenLine}
          onOpenProgress={() => {
            setView({ type: 'progress' });
            window.scrollTo(0, 0);
          }}
          onOpenLabs={(tab) => {
            setView({ type: 'labs', tab });
            window.scrollTo(0, 0);
          }}
          onOpenAtlas={(tab) => {
            setView({ type: 'atlas', tab });
            window.scrollTo(0, 0);
          }}
          onOpenTracks={() => {
            setView({ type: 'tracks' });
            window.scrollTo(0, 0);
          }}
          onSelectGlobalSymbol={(sym) => setActiveSymbol(sym)}
        />
      )}

      {view.type === 'tracks' && (
        <LearningTracksView
          progress={progress}
          onBackToHub={() => {
            setView({ type: 'hub' });
            window.scrollTo(0, 0);
          }}
          onSelectLine={handleOpenLine}
        />
      )}

      {view.type === 'atlas' && (
        <LanguageAtlasView
          key={view.tab}
          initialTab={view.tab}
          onBackToHub={() => {
            setView({ type: 'hub' });
            window.scrollTo(0, 0);
          }}
          onSelectLine={handleOpenLine}
        />
      )}

      {view.type === 'labs' && (
        <LabsHubView
          key={view.tab}
          initialTab={view.tab}
          onBackToHub={() => {
            setView({ type: 'hub' });
            window.scrollTo(0, 0);
          }}
          onEarnXp={addXp}
        />
      )}

      {view.type === 'line' && LINE_MAP[view.lineId] && (
        <LineClassroom
          key={view.lineId}
          line={LINE_MAP[view.lineId]}
          progress={progress}
          onBackToHub={() => {
            setView({ type: 'hub' });
            window.scrollTo(0, 0);
          }}
          onSwitchLine={handleOpenLine}
          onSelectSymbol={(sym) => setActiveSymbol(sym)}
          onPractice={recordPractice}
          onToggleMemorized={toggleMemorized}
          onToggleReadPattern={toggleReadPattern}
          onCompleteQuiz={recordQuizOutcome}
          onEarnXp={addXp}
        />
      )}

      {view.type === 'progress' && (
        <ProgressView
          progress={progress}
          onBackToHub={() => {
            setView({ type: 'hub' });
            window.scrollTo(0, 0);
          }}
          onSelectLine={handleOpenLine}
          onSelectSymbol={(sym) => setActiveSymbol(sym)}
          onReset={resetProgress}
        />
      )}

      {activeSymbol && (
        <SymbolModal
          symbol={activeSymbol}
          practiceCount={progress.practiceCounts[activeSymbol.id] ?? 0}
          isMastered={progress.masteredIds.includes(activeSymbol.id)}
          isMemorized={progress.memorizedIds.includes(activeSymbol.id)}
          onClose={() => setActiveSymbol(null)}
          onPractice={recordPractice}
          onToggleMemorized={toggleMemorized}
          onJumpToSymbol={(target) => setActiveSymbol(target)}
        />
      )}
    </>
  );
}
