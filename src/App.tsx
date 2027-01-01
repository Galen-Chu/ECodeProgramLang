import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { LINE_MAP, linesOfSymbols, useBackgroundCurriculum } from './data';
import { LineNotFound } from './components/LineNotFound';
import { useProgress } from './hooks/useProgress';
import type { SymbolItem } from './types/learning';
import { StationHub } from './components/StationHub';
import {
  ATLAS_TABS,
  CLASSROOM_TABS,
  LAB_TABS,
  parseHash,
  routeToHash,
  type AppView,
  type ClassroomTab,
} from './utils/routes';

// 大型視圖走 React.lazy 分塊，降低首屏 JS 體積（KaTeX 另由 manualChunks 獨立成塊）
const SymbolModal = lazy(() =>
  import('./components/SymbolModal').then((m) => ({ default: m.SymbolModal })),
);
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

const ReviewView = lazy(() =>
  import('./components/ReviewView').then((m) => ({ default: m.ReviewView })),
);

const SITE = 'SymboLine 符號車站';

function pageName(view: AppView): string {
  switch (view.type) {
    case 'line': {
      const line = LINE_MAP[view.lineId];
      return [line?.name ?? '找不到路線', line && CLASSROOM_TABS[view.tab]].filter(Boolean).join('・');
    }
    case 'atlas':
      return ATLAS_TABS[view.tab];
    case 'labs':
      return LAB_TABS[view.tab];
    case 'tracks':
      return '學習路徑';
    case 'progress':
      return '我的進度';
    case 'review':
      return '今日複習';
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
      <p className="animate-pulse text-sm font-bold text-slate-500">
        列車進站中……
      </p>
    </div>
  );
}

export default function App() {
  const [{ view, symbolId }, setRoute] = useState(() => parseHash(window.location.hash));
  const { data: symbolCurriculum } = useBackgroundCurriculum(symbolId ? linesOfSymbols([symbolId]) : []);
  const activeSymbol = (symbolId && symbolCurriculum?.symbolMap[symbolId]) || null;

  const syncRoute = useCallback(() => setRoute(parseHash(window.location.hash)), []);

  useEffect(() => {
    window.addEventListener('hashchange', syncRoute);
    return () => window.removeEventListener('hashchange', syncRoute);
  }, [syncRoute]);

  const title = activeSymbol?.nameZh ?? pageName(view);
  useEffect(() => {
    document.title = title ? `${title}｜${SITE}` : `${SITE} — 哲學邏輯・數學・程式語言學習站`;
  }, [title]);

  const setView = useCallback((next: AppView) => {
    window.location.hash = routeToHash({ view: next, symbolId: null }); // 觸發 hashchange
    window.scrollTo(0, 0);
  }, []);

  // 詳情視窗佔一筆瀏覽紀錄，按返回鍵就關閉；在視窗內跳到別的符號則取代同一筆
  const openSymbol = (sym: SymbolItem) => {
    const hash = routeToHash({ view, symbolId: sym.id });
    if (symbolId) window.history.replaceState(window.history.state, '', hash);
    else window.history.pushState({ symbolModal: true }, '', hash);
    syncRoute();
  };
  const closeSymbol = useCallback(() => {
    if (window.history.state?.symbolModal) {
      window.history.back();
      return;
    }
    // 直接以連結開啟，沒有上一筆可退
    const { view: current } = parseHash(window.location.hash);
    window.history.replaceState(null, '', routeToHash({ view: current, symbolId: null }) || '#/');
    syncRoute();
  }, [syncRoute]);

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

  const handleOpenLine = (lineId: string, tab: ClassroomTab = 'home') => {
    setView({ type: 'line', lineId, tab });
  };

  return (
    <Suspense fallback={<ViewFallback />}>
      {view.type === 'hub' && (
        <StationHub
          progress={progress}
          onSelectLine={handleOpenLine}
          onOpenReview={() => setView({ type: 'review' })}
          onOpenProgress={() => setView({ type: 'progress' })}
          onOpenLabs={(tab) => setView({ type: 'labs', tab })}
          onOpenAtlas={(tab) => setView({ type: 'atlas', tab })}
          onOpenTracks={() => setView({ type: 'tracks' })}
          onSelectGlobalSymbol={openSymbol}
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
          tab={view.tab}
          onTabChange={(tab) => setView({ type: 'atlas', tab })}
          topic={view.topic}
          onTopicChange={(topic) => {
            // 網址跟著主題走，但不為每次切換留一筆瀏覽紀錄
            const next = routeToHash({ view: { ...view, topic }, symbolId: null });
            window.history.replaceState(window.history.state, '', next);
            syncRoute();
          }}
          onBackToHub={() => setView({ type: 'hub' })}
          onSelectLine={handleOpenLine}
        />
      )}

      {view.type === 'labs' && (
        <LabsHubView
          tab={view.tab}
          onTabChange={(tab) => setView({ type: 'labs', tab })}
          onBackToHub={() => setView({ type: 'hub' })}
          onEarnXp={addXp}
        />
      )}

      {view.type === 'line' && LINE_MAP[view.lineId] && (
        <LineClassroom
          key={view.lineId}
          line={LINE_MAP[view.lineId]}
          tab={view.tab}
          onTabChange={(tab) => setView({ type: 'line', lineId: view.lineId, tab })}
          progress={progress}
          onBackToHub={() => setView({ type: 'hub' })}
          onSwitchLine={handleOpenLine}
          onSelectSymbol={openSymbol}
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

      {view.type === 'review' && (
        <ReviewView
          progress={progress}
          onBackToHub={() => setView({ type: 'hub' })}
          onCompleteQuiz={recordQuizOutcome}
        />
      )}

      {view.type === 'progress' && (
        <ProgressView
          progress={progress}
          onBackToHub={() => setView({ type: 'hub' })}
          onSelectLine={handleOpenLine}
          onSelectSymbol={openSymbol}
          onReset={resetProgress}
          onImport={importProgress}
        />
      )}

      {/* 視窗的程式載入時，不要把底下的畫面換成載入提示 */}
      <Suspense fallback={null}>
        {activeSymbol && (
          <SymbolModal
            key={activeSymbol.id}
            symbol={activeSymbol}
            practiceCount={progress.practiceCounts[activeSymbol.id] ?? 0}
            isMastered={progress.masteredIds.includes(activeSymbol.id)}
            isMemorized={progress.memorizedIds.includes(activeSymbol.id)}
            onClose={closeSymbol}
            onPractice={recordPractice}
            onToggleMemorized={toggleMemorized}
            onJumpToSymbol={openSymbol}
          />
        )}
      </Suspense>
    </Suspense>
  );
}
