import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  FlaskConical,
  Gamepad2,
  Grid2x2,
  Home,
  Layers,
  TrainFront,
  Volume2,
} from 'lucide-react';
import { LINE_HISTORY, LINES, READING_PATTERNS, getSymbolsByLine } from '../data';
import {
  LEVEL_META,
  type DifficultyLevel,
  type LineConfig,
  type SymbolItem,
  type UserProgress,
} from '../types/learning';
import { ACCENT_STYLES } from '../utils/accent';
import { speakSymbolReading } from '../utils/speech';
import { FlashcardsView } from './FlashcardsView';
import { LineHistoryCard } from './LineHistoryCard';
import { QuizView } from './QuizView';
import { ReadingGuideView } from './ReadingGuideView';
import { SymbolDisplay } from './SymbolDisplay';
import { SymbolTable } from './SymbolTable';
import { ConfusableDuelLab } from './labs/ConfusableDuelLab';
import { RegexTesterLab } from './labs/RegexTesterLab';
import { TruthTableLab } from './labs/TruthTableLab';

type ClassroomTab = 'home' | 'symbols' | 'flashcards' | 'patterns' | 'quiz' | 'lab';

interface LineClassroomProps {
  line: LineConfig;
  progress: UserProgress;
  onBackToHub: () => void;
  onSwitchLine: (lineId: string) => void;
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
  const [tab, setTab] = useState<ClassroomTab>('symbols');
  const accent = ACCENT_STYLES[line.accent];

  const symbols = useMemo(() => getSymbolsByLine(line.id), [line.id]);
  const patterns = useMemo(
    () => READING_PATTERNS.filter((p) => p.lineId === line.id),
    [line.id]
  );

  const siblingLines = useMemo(
    () => LINES.filter((l) => l.platformId === line.platformId && l.id !== line.id),
    [line.platformId, line.id]
  );

  const dailySymbol = useMemo(() => {
    if (symbols.length === 0) return null;
    const dayIndex = new Date().getDate();
    return symbols[dayIndex % symbols.length];
  }, [symbols]);

  const doneCount = symbols.filter(
    (s) =>
      progress.masteredIds.includes(s.id) || progress.memorizedIds.includes(s.id)
  ).length;
  const lineMistakeCount = symbols.filter((s) =>
    progress.mistakeIds.includes(s.id)
  ).length;

  const labLabel =
    line.platformId === 'logic'
      ? '真值表實驗室'
      : line.platformId === 'programming' || line.platformId === 'markup'
        ? 'Regex 測試器'
        : '易混淆對決';

  const lineHistory = LINE_HISTORY[line.id];

  const tabs: { id: ClassroomTab; label: string; icon: typeof Home; badge?: number }[] = [
    { id: 'home', label: '首頁導覽', icon: Home },
    { id: 'symbols', label: '符號總表', icon: Grid2x2, badge: symbols.length },
    { id: 'flashcards', label: '字卡練習', icon: Layers },
    { id: 'patterns', label: '句型拆解', icon: BookOpen, badge: patterns.length },
    {
      id: 'quiz',
      label: '測驗與錯題',
      icon: Gamepad2,
      badge: lineMistakeCount > 0 ? lineMistakeCount : undefined,
    },
    { id: 'lab', label: labLabel, icon: FlaskConical },
  ];

  return (
    <div className="min-h-screen bg-slate-50 pb-16">
      {/* Top Pill Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onBackToHub}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-slate-100"
              >
                <TrainFront className="h-3.5 w-3.5" />
                返回車站
              </button>
              <span
                className={`rounded-lg px-2 py-1 text-xs font-extrabold ${accent.badge}`}
              >
                {line.code}
              </span>
              {line.yearBadge && (
                <span className="hidden rounded-lg bg-slate-100 px-2 py-1 text-xs font-bold text-slate-600 sm:inline-block">
                  {line.yearBadge}
                </span>
              )}
              <h1 className="text-base font-extrabold text-slate-900 sm:text-lg">
                {line.name}
              </h1>
            </div>

            <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
              <span>
                路線進度：{doneCount}/{symbols.length}
              </span>
              {lineMistakeCount > 0 && (
                <span className="rounded-full bg-rose-100 px-2 py-0.5 text-rose-700">
                  👾 {lineMistakeCount}
                </span>
              )}
            </div>
          </div>

          {/* Navigation Pills */}
          <nav className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {tabs.map((t) => {
              const Icon = t.icon;
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                    active
                      ? accent.pillActive
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{t.label}</span>
                  {t.badge !== undefined && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                        active
                          ? 'bg-white/25 text-white'
                          : t.id === 'quiz'
                            ? 'bg-rose-500 text-white'
                            : 'bg-white text-slate-500'
                      }`}
                    >
                      {t.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
        {tab === 'home' && (
          <div className="space-y-6">
            {/* Mascot Welcome Banner */}
            <section
              className={`rounded-3xl border p-6 sm:p-7 ${accent.softBg} ${accent.softBorder}`}
            >
              <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
                <div className="flex items-start gap-4">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white text-3xl shadow-sm ring-1 ring-slate-200">
                    {line.mascot.emoji}
                  </div>
                  <div>
                    <div className={`text-xs font-extrabold ${accent.text}`}>
                      領航員・{line.mascot.name}
                    </div>
                    <h2 className="mt-0.5 text-xl font-extrabold text-slate-900">
                      歡迎搭乘 {line.code} {line.name}
                    </h2>
                    <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-700">
                      「{line.mascot.greeting}」
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setTab('symbols')}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold shadow-xs transition ${accent.solidBg}`}
                  >
                    打開符號總表
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab('quiz')}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-800 shadow-xs transition hover:bg-slate-50"
                  >
                    我會了，直接測驗
                  </button>
                </div>
              </div>
            </section>

            {/* Evolution History Card (Programming & Markup lines) */}
            {lineHistory && (
              <LineHistoryCard history={lineHistory} accent={line.accent} />
            )}

            {/* Daily Symbol + Graded Mastery */}
            <div className="grid gap-5 lg:grid-cols-2">
              {dailySymbol && (
                <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold tracking-wide text-slate-400 uppercase">
                        今日精選符號
                      </span>
                      <span
                        className={`rounded-md border px-2 py-0.5 text-xs font-bold ${LEVEL_META[dailySymbol.level].badgeClass}`}
                      >
                        {LEVEL_META[dailySymbol.level].shortLabel}
                      </span>
                    </div>

                    <div className="mt-4 flex items-center gap-4">
                      <div className="flex h-20 min-w-20 max-w-44 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-slate-50 px-3 text-center ring-1 ring-slate-200">
                        <SymbolDisplay
                          value={dailySymbol.symbol}
                          latex={dailySymbol.latex}
                          svgKey={dailySymbol.svgKey}
                          renderMode={dailySymbol.renderMode}
                          size={
                            dailySymbol.renderMode === 'code' &&
                            !dailySymbol.svgKey &&
                            dailySymbol.symbol.length > 4
                              ? 'tile'
                              : 'hero'
                          }
                        />
                      </div>
                      <div>
                        <h3 className="text-xl font-extrabold text-slate-900">
                          {dailySymbol.nameZh}
                        </h3>
                        <p className="text-xs font-medium text-slate-500">
                          讀法：{dailySymbol.spokenZh} ({dailySymbol.spokenEn})
                        </p>
                        <p className="mt-1.5 text-sm text-slate-700">
                          {dailySymbol.summary}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        speakSymbolReading(
                          dailySymbol.spokenZh,
                          dailySymbol.spokenEn
                        );
                        onPractice(dailySymbol.id);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                      朗讀讀法
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectSymbol(dailySymbol)}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold ${accent.solidBg}`}
                    >
                      查看詳情與易混淆對比
                    </button>
                  </div>
                </div>
              )}

              {/* Graded Level Breakdown */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                <h3 className="text-base font-extrabold text-slate-900">
                  本線分級學習地圖
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  建議依序從入門 L1 建立直覺，再往進階 L2 與專業 L3 推進。
                </p>

                <div className="mt-4 space-y-3.5">
                  {(['L1', 'L2', 'L3'] as DifficultyLevel[]).map((lvl) => {
                    const lvlSyms = symbols.filter((s) => s.level === lvl);
                    if (lvlSyms.length === 0) return null;
                    const lvlDone = lvlSyms.filter(
                      (s) =>
                        progress.masteredIds.includes(s.id) ||
                        progress.memorizedIds.includes(s.id)
                    ).length;
                    const pct = Math.round((lvlDone / lvlSyms.length) * 100);
                    return (
                      <div key={lvl} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-slate-800">
                            {LEVEL_META[lvl].label}
                          </span>
                          <span className="font-semibold text-slate-500">
                            {lvlDone} / {lvlSyms.length} ({pct}%)
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                          <div
                            className={`h-full rounded-full transition-all ${accent.bar}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Quick Transfer to Sibling Lines */}
            {siblingLines.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <div className="mb-3 text-xs font-bold tracking-wide text-slate-500 uppercase">
                  同月台快速轉乘
                </div>
                <div className="flex flex-wrap gap-2">
                  {siblingLines.map((sib) => {
                    const sibAccent = ACCENT_STYLES[sib.accent];
                    return (
                      <button
                        key={sib.id}
                        type="button"
                        onClick={() => {
                          onSwitchLine(sib.id);
                          setTab('symbols');
                        }}
                        className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 transition hover:bg-white hover:shadow-xs"
                      >
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10px] font-extrabold ${sibAccent.badge}`}
                        >
                          {sib.code}
                        </span>
                        <span>{sib.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {tab === 'symbols' && (
          <SymbolTable
            line={line}
            symbols={symbols}
            progress={progress}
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
          <QuizView
            line={line}
            symbols={symbols}
            progress={progress}
            onCompleteQuiz={onCompleteQuiz}
          />
        )}

        {tab === 'lab' && (
          <>
            {line.platformId === 'logic' && <TruthTableLab />}
            {(line.platformId === 'programming' || line.platformId === 'markup') && (
              <RegexTesterLab />
            )}
            {(line.platformId === 'math' || line.platformId === 'semiformal') && (
              <ConfusableDuelLab onEarnXp={onEarnXp} />
            )}
          </>
        )}
      </main>
    </div>
  );
}
