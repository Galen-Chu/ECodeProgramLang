import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { LINE_MAP } from './data';
import { LineNotFound } from './components/LineNotFound';
import { useProgress } from './hooks/useProgress';
import type { SymbolItem } from './types/learning';
import type { AtlasTab } from './components/LanguageAtlasView';
import type { LabTabId } from './components/LabsHubView';
import { StationHub } from './components/StationHub';
import { SymbolModal } from './components/SymbolModal';

// 大型視圖走 React.lazy 分塊，降低首屏 JS 體積（KaTeX 另由 manualChunks 獨立成塊）
const LearningTracksView = lazy(() =>
  import('./components/LearningTracksView').then((m) => ({
    default: m.LearningTracksView,
  })),
);
const LanguageAtlasView = lazy(() =>
  import('./components/LanguageAtlasView').then((m) => ({
    default: m.LanguageAtlasView,
  })),
);
const LabsHubView = lazy(() =>
  import('./components/LabsHubView').then((m) => ({ default: m.LabsHubView })),
);
const LineClassroom = lazy(() =>
  import('./components/LineClassroom').then((m) => ({
    default: m.LineClassroom,
  })),
);
const ProgressView = lazy(() =>
  import('./components/ProgressView').then((m) => ({
    default: m.ProgressView,
  })),
);

type AppView =
  | { type: 'hub' }
  | { type: 'line'; lineId: string }
  | { type: 'progress' }
  | { type: 'labs'; tab: LabTabId }
  | { type: 'atlas'; tab: AtlasTab }
  | { type: 'tracks' };

const ATLAS_TABS: AtlasTab[] = ['spectrum', 'lineage', 'domain-formal', 'compare'];
const LAB_TABS: LabTabId[] = [
  'truth-table',
  'regex',
  'confusable-duel',
  'typing',
];

// 以 location.hash 承載視圖狀態：可分享深連結、支援瀏覽器上一頁／下一頁
function parseHash(): AppView {
  const parts = window.location.hash
    .replace(/^#\/?/, '')
    .split('/')
    .filter(Boolean);
  if (parts[0] === 'tracks') return { type: 'tracks' };
  if (parts[0] === 'progress') return { type: 'progress' };
  if (parts[0] === 'atlas') {
    const tab = parts[1] as AtlasTab;
    return { type: 'atlas', tab: ATLAS_TABS.includes(tab) ? tab : 'spectrum' };
  }
  if (parts[0] === 'labs') {
    const tab = parts[1] as LabTabId;
    return { type: 'labs', tab: LAB_TABS.includes(tab) ? tab : 'truth-table' };
  }
  if (parts[0] === 'line' && parts[1]) return { type: 'line', lineId: parts[1] };
  return { type: 'hub' };
}

function viewToHash(view: AppView): string {
  switch (view.type) {
    case 'tracks':
      return '#/tracks';
    case 'progress':
      return '#/progress';
    case 'atlas':
      return `#/atlas/${view.tab}`;
    case 'labs':
      return `#/labs/${view.tab}`;
    case 'line':
      return `#/line/${view.lineId}`;
    default:
      return '';
  }
}

function ViewFallback() {
  return (
    <div
      className="flex min-h-[60vh] items-center justify-center"
      role="status"
      aria-live="polite"
    >
      <p className="animate-pulse text-sm font-bold text-slate-400">
        列車進站中……
      </p>
    </div>
  );
}

export default function App() {
  const [view, setViewState] = useState<AppView>(parseHash);
  const [activeSymbol, setActiveSymbol] = useState<SymbolItem | null>(null);

  useEffect(() => {
    const onHashChange = () => setViewState(parseHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const setView = useCallback((next: AppView) => {
    const hash = viewToHash(next);
    if (window.location.hash === hash) {
      setViewState(next);
    } else {
      window.location.hash = hash; // 觸發 hashchange → setViewState
    }
    window.scrollTo(0, 0);
  }, []);

  const {
    progress,
    recordPractice,
    toggleMemorized,
    toggleReadPattern,
    recordQuizOutcome,
    addXp,
    resetProgress,
    importProgress,
  } = useProgress();

  const handleOpenLine = (lineId: string) => {
    setView({ type: 'line', lineId });
  };

  return (
    <Suspense fallback={<ViewFallback />}>
      {view.type === 'hub' && (
        <StationHub
          progress={progress}
          onSelectLine={handleOpenLine}
          onOpenProgress={() => setView({ type: 'progress' })}
          onOpenLabs={(tab) => setView({ type: 'labs', tab })}
          onOpenAtlas={(tab) => setView({ type: 'atlas', tab })}
          onOpenTracks={() => setView({ type: 'tracks' })}
          onSelectGlobalSymbol={(sym) => setActiveSymbol(sym)}
        />
      )}

      {view.type === 'tracks' && (
        <LearningTracksView
          progress={progress}
          onBackToHub={() => setView({ type: 'hub' })}
          onSelectLine={handleOpenLine}
        />
      )}

      {view.type === 'atlas' && (
        <LanguageAtlasView
          key={view.tab}
          initialTab={view.tab}
          onBackToHub={() => setView({ type: 'hub' })}
          onSelectLine={handleOpenLine}
        />
      )}

      {view.type === 'labs' && (
        <LabsHubView
          key={view.tab}
          initialTab={view.tab}
          onBackToHub={() => setView({ type: 'hub' })}
          onEarnXp={addXp}
        />
      )}

      {view.type === 'line' && LINE_MAP[view.lineId] && (
        <LineClassroom
          key={view.lineId}
          line={LINE_MAP[view.lineId]}
          progress={progress}
          onBackToHub={() => setView({ type: 'hub' })}
          onSwitchLine={handleOpenLine}
          onSelectSymbol={(sym) => setActiveSymbol(sym)}
          onPractice={recordPractice}
          onToggleMemorized={toggleMemorized}
          onToggleReadPattern={toggleReadPattern}
          onCompleteQuiz={recordQuizOutcome}
          onEarnXp={addXp}
        />
      )}

      {view.type === 'line' && !LINE_MAP[view.lineId] && (
        <LineNotFound onBackToHub={() => setView({ type: 'hub' })} />
      )}

      {view.type === 'progress' && (
        <ProgressView
          progress={progress}
          onBackToHub={() => setView({ type: 'hub' })}
          onSelectLine={handleOpenLine}
          onSelectSymbol={(sym) => setActiveSymbol(sym)}
          onReset={resetProgress}
          onImport={importProgress}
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
    </Suspense>
  );
}
