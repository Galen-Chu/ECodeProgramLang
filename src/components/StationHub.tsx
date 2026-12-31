import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BarChart3,
  Code2,
  Columns2,
  Compass,
  Flame,
  FlaskConical,
  GitBranch,
  Landmark,
  Layers,
  Repeat,
  Search,
  Sparkles,
  Swords,
  Table2,
  TrainFront,
} from 'lucide-react';
import {
  ALL_LINE_IDS,
  LEARNING_TRACKS,
  LINES,
  PLATFORMS,
  PROG_SYSTEMS,
  TOTAL_SYMBOLS,
  getLineSymbolRefs,
  knownSymbolIds,
  linesOfSymbols,
  useBackgroundCurriculum,
} from '../data';
import { getDueReviewIds, getLevelInfo } from '../hooks/useProgress';
import {
  LEVEL_META,
  type LineConfig,
  type SymbolItem,
  type UserProgress,
} from '../types/learning';
import { ACCENT_STYLES } from '../utils/accent';
import type { AtlasTab, LabTabId } from '../utils/routes';
import { ThemeToggle } from './ThemeToggle';
import { SymbolDisplay } from './SymbolDisplay';

interface StationHubProps {
  progress: UserProgress;
  onSelectLine: (lineId: string) => void;
  onOpenProgress: () => void;
  onOpenReview: () => void;
  onOpenLabs: (tab: LabTabId) => void;
  onOpenAtlas: (tab: AtlasTab) => void;
  onOpenTracks: () => void;
  onSelectGlobalSymbol: (sym: SymbolItem) => void;
}

const BROADCAST_MESSAGES = [
  '📢 車站廣播：分清邏輯 ⊢（語法可證明）與 ⊨（模型語意蘊涵），就看懂完備性定理！',
  '📢 演化樹小知識：1957 年 Fortran 發明了 ** 次方；1969 年 B 語言發明了 ++ 與 += 前身；2026 年 Rattle 把系統程式與形式證明重新合流！',
  '📢 4番線導覽：HTML/XML、CSS、XPath、URL、YAML 與 Cron 是非圖靈完備的領域形式語言，專攻結構、樣式、查詢與定址！',
  '📢 硬體警示：在 Verilog (PR02) 裡 <= 不是小於等於，而是時脈邊緣同步更新的非阻塞賦值！',
  '📢 點擊上方「語言演化館」可一次看懂非形式自然語言與形式語言的演化光譜與歷史譜系！',
];

function LineCard({
  line,
  progress,
  onSelect,
  featured = false,
}: {
  line: LineConfig;
  progress: UserProgress;
  onSelect: () => void;
  featured?: boolean;
}) {
  const accent = ACCENT_STYLES[line.accent];
  const lineSymbols = getLineSymbolRefs(line.id);
  const doneCount = lineSymbols.filter(
    (s) =>
      progress.masteredIds.includes(s.id) || progress.memorizedIds.includes(s.id)
  ).length;
  const pct =
    lineSymbols.length > 0 ? Math.round((doneCount / lineSymbols.length) * 100) : 0;

  const l1 = lineSymbols.filter((s) => s.level === 'L1').length;
  const l2 = lineSymbols.filter((s) => s.level === 'L2').length;
  const l3 = lineSymbols.filter((s) => s.level === 'L3').length;

  return (
    <button
      type="button"
      onClick={onSelect}
      className={`group flex w-full flex-col justify-between rounded-2xl border bg-white p-5 text-left shadow-xs transition hover:-translate-y-0.5 hover:shadow-md ${
        featured
          ? `border-2 ${accent.softBorder} bg-gradient-to-br from-amber-50/60 via-white to-white`
          : `border-slate-200 ${accent.hoverBorder}`
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-12 min-w-12 shrink-0 items-center justify-center rounded-xl px-2.5 font-extrabold shadow-xs ${accent.badge}`}
            >
              <span
                className={
                  line.badgeGlyph.length >= 3
                    ? 'font-code text-xs tracking-tight'
                    : line.defaultRenderMode === 'code'
                      ? 'font-code text-base'
                      : 'font-math text-2xl'
                }
              >
                {line.badgeGlyph}
              </span>
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  className={`rounded-md px-1.5 py-0.5 text-[11px] font-extrabold tracking-wide ${accent.softBg} ${accent.text}`}
                >
                  {line.code}
                </span>
                {line.yearBadge && (
                  <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-600">
                    {line.yearBadge}
                  </span>
                )}
                {featured && (
                  <span className="rounded-md bg-amber-700 px-2 py-0.5 text-[10px] font-bold text-white">
                    ★ 建議先修・跨語言核心
                  </span>
                )}
              </div>
              <h3 className="mt-0.5 text-base font-extrabold text-slate-900">
                {line.name}
              </h3>
            </div>
          </div>
          <span className="text-xl" title={line.mascot.name}>
            {line.mascot.emoji}
          </span>
        </div>

        <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
          {line.tagline}
        </p>
      </div>

      <div className="mt-4 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <div className="flex items-center gap-1.5">
            {l1 > 0 && (
              <span className="rounded bg-emerald-50 px-1.5 py-0.5 font-semibold text-emerald-700">
                L1:{l1}
              </span>
            )}
            {l2 > 0 && (
              <span className="rounded bg-sky-50 px-1.5 py-0.5 font-semibold text-sky-700">
                L2:{l2}
              </span>
            )}
            {l3 > 0 && (
              <span className="rounded bg-violet-50 px-1.5 py-0.5 font-semibold text-violet-700">
                L3:{l3}
              </span>
            )}
          </div>
          <span className="font-bold text-slate-500">
            {doneCount}/{lineSymbols.length} 已掌握
          </span>
        </div>

        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full rounded-full transition-all duration-300 ${accent.bar}`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
    </button>
  );
}

const FEATURED_TRACK_COUNT = 6;

export function StationHub({
  progress,
  onSelectLine,
  onOpenProgress,
  onOpenReview,
  onOpenLabs,
  onOpenAtlas,
  onOpenTracks,
  onSelectGlobalSymbol,
}: StationHubProps) {
  const [clock, setClock] = useState(() =>
    new Date().toLocaleTimeString('zh-TW', { hour12: false })
  );
  const [globalQuery, setGlobalQuery] = useState('');

  useEffect(() => {
    const timer = window.setInterval(() => {
      setClock(new Date().toLocaleTimeString('zh-TW', { hour12: false }));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const levelInfo = getLevelInfo(progress.xp);
  const totalMastered = new Set([
    ...progress.masteredIds,
    ...progress.memorizedIds,
  ]).size;

  const dueIds = useMemo(() => knownSymbolIds(getDueReviewIds(progress)), [progress]);
  const shownDueIds = dueIds.slice(0, 12);
  const { data: dueCurriculum } = useBackgroundCurriculum(
    linesOfSymbols(shownDueIds)
  );
  const dueReviewSymbols = shownDueIds
    .map((id) => dueCurriculum?.symbolMap[id])
    .filter((s): s is SymbolItem => Boolean(s));

  // 搜尋框取得焦點或有輸入時，才載入全部路線的課程內容
  const [searchActive, setSearchActive] = useState(false);
  const { data: searchCurriculum, failed: searchFailed } = useBackgroundCurriculum(
    searchActive ? ALL_LINE_IDS : []
  );

  const searchResults = useMemo(() => {
    const q = globalQuery.trim().toLowerCase();
    if (!q || !searchCurriculum) return [];
    return searchCurriculum.symbols.filter(
      (s) =>
        s.symbol.toLowerCase().includes(q) ||
        s.nameZh.toLowerCase().includes(q) ||
        s.nameEn.toLowerCase().includes(q) ||
        s.spokenZh.toLowerCase().includes(q) ||
        s.summary.toLowerCase().includes(q) ||
        (s.latex && s.latex.toLowerCase().includes(q))
    ).slice(0, 8);
  }, [globalQuery, searchCurriculum]);

  // 首頁只列幾條路徑，已經開始的排前面；完整清單在路徑頁
  const featuredTracks = useMemo(() => {
    const learned = new Set([...progress.masteredIds, ...progress.memorizedIds]);
    const isStarted = (lineIds: string[]) =>
      lineIds.some((id) => getLineSymbolRefs(id).some((s) => learned.has(s.id)));
    const started = LEARNING_TRACKS.filter((t) => isStarted(t.lineIds));
    return [...new Set([...started, ...LEARNING_TRACKS])].slice(0, FEATURED_TRACK_COUNT);
  }, [progress.masteredIds, progress.memorizedIds]);

  return (
    <div className="min-h-screen bg-slate-50 pb-16">
      {/* Top Station Nav Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white shadow-sm">
              <TrainFront className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded bg-slate-900 px-1.5 py-0.5 text-[11px] font-extrabold text-white">
                  SL00
                </span>
                <h1 className="text-lg font-extrabold tracking-tight text-slate-900">
                  SymboLine 符號車站
                </h1>
              </div>
              <p className="text-xs text-slate-500">
                哲學邏輯・數學語言・程式語言分級互動學習網
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <span className="font-code hidden rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-600 sm:inline-block">
              🕒 {clock}
            </span>
            <div className="flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs font-bold text-amber-800">
              <Flame className="h-3.5 w-3.5 text-amber-500" />
              {progress.streakDays} 天
            </div>
            <ThemeToggle />
            <button
              type="button"
              onClick={onOpenTracks}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800 shadow-xs transition hover:bg-emerald-100"
            >
              <Compass className="h-4 w-4" />
              學習路徑
            </button>
            <button
              type="button"
              onClick={() => onOpenAtlas('spectrum')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 shadow-xs transition hover:bg-slate-50"
            >
              <Landmark className="h-4 w-4 text-indigo-600" />
              語言演化館
            </button>
            <button
              type="button"
              onClick={() => onOpenAtlas('compare')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 shadow-xs transition hover:bg-slate-50"
            >
              <Columns2 className="h-4 w-4 text-indigo-600" />
              跨語言對照
            </button>
            <button
              type="button"
              onClick={() => onOpenLabs('truth-table')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-800 shadow-xs transition hover:bg-indigo-100"
            >
              <FlaskConical className="h-4 w-4" />
              互動實驗室
            </button>
            <button
              type="button"
              onClick={onOpenProgress}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-slate-800"
            >
              <BarChart3 className="h-4 w-4" />
              我的進度 (Lv.{levelInfo.level})
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-8 px-4 pt-7 sm:px-6">
        {/* 今日複習（間隔重複排程：答對間隔倍增、答錯歸零重練） */}
        {dueIds.length > 0 && (
          <section
            className="rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-50 to-white p-4 shadow-xs sm:p-5"
            aria-label="今日複習"
          >
            <div className="flex flex-wrap items-center gap-2">
              <Repeat className="h-5 w-5 text-amber-600" aria-hidden="true" />
              <h2 className="text-sm font-extrabold text-slate-900">
                今日複習：{dueIds.length} 個符號到期
              </h2>
              <span className="text-xs text-slate-500">
                測驗答對就拉長間隔，答錯今天再考一次；也可以先點符號溫習
              </span>
              <button
                type="button"
                onClick={onOpenReview}
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-700 px-4 py-2 text-xs font-bold text-white transition hover:bg-amber-800 sm:ml-auto"
              >
                開始複習
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {dueReviewSymbols.map((sym) => (
                <button
                  key={sym.id}
                  type="button"
                  onClick={() => onSelectGlobalSymbol(sym)}
                  className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-xs transition hover:-translate-y-0.5 hover:border-amber-300 hover:shadow"
                >
                  <SymbolDisplay
                    value={sym.symbol}
                    latex={sym.latex}
                    svgKey={sym.svgKey}
                    renderMode={sym.renderMode}
                    size="sm"
                  />
                  <span className="max-w-36 truncate text-xs font-semibold text-slate-600">
                    {sym.nameZh}
                  </span>
                </button>
              ))}
              {dueIds.length > shownDueIds.length && (
                <span className="self-center text-xs font-semibold text-slate-600">
                  另有 {dueIds.length - shownDueIds.length} 個
                </span>
              )}
            </div>
          </section>
        )}

        {/* Hero Banner + Global Symbol Search */}
        <section className="relative overflow-hidden rounded-3xl bg-panel px-6 py-8 text-white shadow-lg sm:px-8">
          <div className="pointer-events-none absolute -top-16 -right-16 h-64 w-64 rounded-full bg-indigo-500/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 left-1/3 h-56 w-56 rounded-full bg-emerald-500/15 blur-3xl" />

          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl space-y-3">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-glow/10 px-3 py-1 text-xs font-semibold text-indigo-200 ring-1 ring-glow/15">
                <Sparkles className="h-3.5 w-3.5" />
                {PLATFORMS.length} 大月台・{LINES.length} 條路線・{TOTAL_SYMBOLS} 個核心符號（L1 入門 → L3 專業）
              </div>
              <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                像學外語一樣，從符號、讀法到句型讀懂形式語言
              </h2>
              <p className="text-sm leading-relaxed text-slate-300">
                點擊任一月台路線進入教室，練習符號總表、翻閱字卡、拆解複雜公式句型，並透過測驗與錯題怪獸強化記憶。
              </p>

              {/* Global Search */}
              <div className="relative pt-1">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 z-10 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={globalQuery}
                  onFocus={() => setSearchActive(true)}
                  onChange={(e) => {
                    setSearchActive(true);
                    setGlobalQuery(e.target.value);
                  }}
                  placeholder="全站即時查符號：試試輸入 ∀、⊢、∈、\nabla、:=、?.、>>= 或「借用」..."
                  className="w-full rounded-2xl border border-glow/15 bg-glow/10 py-3 pr-4 pl-10 text-sm text-white placeholder-slate-400 backdrop-blur-sm outline-none transition focus:border-indigo-400 focus:bg-glow/15"
                />

                {globalQuery.trim() && !searchCurriculum && (
                  <p className="mt-2 text-xs text-slate-300" role="status">
                    {searchFailed
                      ? '課程資料載入失敗，請檢查網路後重新整理。'
                      : '載入課程資料中……'}
                  </p>
                )}
                {searchResults.length > 0 && (
                  <div className="absolute right-0 left-0 z-20 mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-2xl">
                    {searchResults.map((sym) => (
                      <button
                        key={sym.id}
                        type="button"
                        onClick={() => {
                          onSelectGlobalSymbol(sym);
                          setGlobalQuery('');
                        }}
                        className="flex w-full items-center justify-between gap-3 border-b border-slate-100 px-4 py-2.5 text-left transition last:border-b-0 hover:bg-slate-50"
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-12 items-center justify-center rounded-lg bg-slate-100 text-slate-900">
                            <SymbolDisplay
                              value={sym.symbol}
                              latex={sym.latex}
                              svgKey={sym.svgKey}
                              renderMode={sym.renderMode}
                              size="sm"
                            />
                          </div>
                          <div>
                            <div className="text-sm font-bold text-slate-900">
                              {sym.nameZh}{' '}
                              <span className="font-normal text-slate-500">
                                ({sym.spokenZh})
                              </span>
                            </div>
                            <div className="line-clamp-1 text-xs text-slate-500">
                              {sym.summary}
                            </div>
                          </div>
                        </div>
                        <span
                          className={`shrink-0 rounded border px-1.5 py-0.5 text-[10px] font-bold ${LEVEL_META[sym.level].badgeClass}`}
                        >
                          {sym.level}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Quick Progress Card */}
            <div className="grid shrink-0 grid-cols-3 gap-3 rounded-2xl bg-glow/10 p-4 ring-1 ring-glow/15 lg:w-72 lg:grid-cols-1">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-300">目前稱號</span>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-300">
                  <Award className="h-3.5 w-3.5" />
                  Lv.{levelInfo.level} {levelInfo.title}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-300">已掌握符號</span>
                <span className="text-sm font-extrabold text-emerald-300">
                  {totalMastered} / {TOTAL_SYMBOLS}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-300">錯題怪獸</span>
                <span className="text-sm font-extrabold text-rose-300">
                  👾 {progress.mistakeIds.length} 題
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Curated Learning Tracks Quick Strip */}
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-sm font-extrabold tracking-wide text-slate-700 uppercase">
              <Compass className="h-4 w-4 text-emerald-600" />
              不知道從哪站開始？先走一條主題學習路徑
            </h2>
            <button
              type="button"
              onClick={onOpenTracks}
              className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:text-emerald-900"
            >
              查看全部 {LEARNING_TRACKS.length} 條路徑與進度
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {featuredTracks.map((track) => {
              const tAccent = ACCENT_STYLES[track.accent];
              return (
                <button
                  key={track.id}
                  type="button"
                  onClick={onOpenTracks}
                  className={`group flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-xs transition hover:-translate-y-0.5 hover:shadow-md ${tAccent.hoverBorder}`}
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-xl">
                    {track.emoji}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate text-sm font-extrabold text-slate-900">
                        {track.title}
                      </span>
                    </div>
                    <p className="mt-0.5 line-clamp-2 text-xs text-slate-600">
                      {track.subtitle}
                    </p>
                    <div className="mt-1.5 text-[11px] font-bold text-slate-500">
                      共 {track.lineIds.length} 站・{track.estimatedHours}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Interactive Labs Quick Strip */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-extrabold tracking-wide text-slate-700 uppercase">
              <FlaskConical className="h-4 w-4 text-indigo-600" />
              動手實作・形式語言互動實驗室
            </h2>
            <span className="text-xs text-slate-500">邊玩邊驗證符號語意</span>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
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
          </div>
        </section>

        {/* Level Legend */}
        <section className="grid gap-3 sm:grid-cols-3">
          {(['L1', 'L2', 'L3'] as const).map((lvl) => (
            <div
              key={lvl}
              className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-xs"
            >
              <span
                className={`mt-0.5 shrink-0 rounded-lg border px-2 py-0.5 text-xs font-extrabold ${LEVEL_META[lvl].badgeClass}`}
              >
                {lvl}
              </span>
              <div>
                <div className="text-xs font-bold text-slate-900">
                  {LEVEL_META[lvl].label}
                </div>
                <div className="text-xs text-slate-500">{LEVEL_META[lvl].desc}</div>
              </div>
            </div>
          ))}
        </section>

        {/* Platforms */}
        <div className="space-y-9">
          {PLATFORMS.map((platform) => {
            const accent = ACCENT_STYLES[platform.accent];
            const platformLines = LINES.filter((l) => l.platformId === platform.id);
            const universalLines = platformLines.filter(
              (l) => l.subGroup === 'universal'
            );
            const dialectLines = platformLines.filter(
              (l) => l.subGroup === 'dialect'
            );

            return (
              <section key={platform.id} className="space-y-4">
                <div className="flex flex-col justify-between gap-2 border-b border-slate-200 pb-3 sm:flex-row sm:items-end">
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-lg px-2.5 py-1 text-xs font-extrabold ${accent.badge}`}
                      >
                        {platform.platformNumber}
                      </span>
                      <h2 className="text-xl font-extrabold text-slate-900">
                        {platform.name}
                      </h2>
                      <span className="hidden text-xs font-semibold text-slate-500 sm:inline">
                        {platform.enName}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-slate-600">
                      {platform.description}
                    </p>
                  </div>
                </div>

                {platform.id === 'programming' ? (
                  <div className="space-y-6">
                    {/* Cross-language Universal Core */}
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-amber-800 uppercase">
                          <Layers className="h-4 w-4" />
                          第一步：跨語言通用符號總線
                        </div>
                        <button
                          type="button"
                          onClick={() => onOpenAtlas('lineage')}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-900 transition hover:bg-amber-100"
                        >
                          <GitBranch className="h-3.5 w-3.5" />
                          開啟互動演化譜系樹（含 Fortran / B / ML）
                        </button>
                      </div>
                      <div className="grid gap-4">
                        {universalLines.map((line) => (
                          <LineCard
                            key={line.id}
                            line={line}
                            progress={progress}
                            onSelect={() => onSelectLine(line.id)}
                            featured
                          />
                        ))}
                      </div>
                    </div>

                    {/* Six Evolutionary Systems */}
                    <div className="space-y-5">
                      <div className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-slate-600 uppercase">
                        <Sparkles className="h-4 w-4 text-slate-500" />
                        第二步：依程式語言發展史分組（七大演化系統）
                      </div>

                      {PROG_SYSTEMS.map((sys) => {
                        const sysAccent = ACCENT_STYLES[sys.accent];
                        const sysLines = dialectLines.filter(
                          (l) => l.progSystemId === sys.id
                        );
                        if (sysLines.length === 0) return null;
                        return (
                          <div
                            key={sys.id}
                            className="space-y-3 rounded-2xl border border-slate-200/80 bg-white/70 p-4 sm:p-5"
                          >
                            <div className="flex flex-col justify-between gap-1.5 sm:flex-row sm:items-center">
                              <div className="flex flex-wrap items-center gap-2">
                                <span
                                  className={`rounded-md px-2 py-0.5 text-[11px] font-extrabold ${sysAccent.badge}`}
                                >
                                  {sys.order}
                                </span>
                                <h3 className="text-sm font-extrabold text-slate-900">
                                  {sys.name}
                                </h3>
                              </div>
                              <span
                                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold ${sysAccent.softBg} ${sysAccent.text}`}
                              >
                                <GitBranch className="h-3 w-3 shrink-0" />
                                {sys.lineageFlow}
                              </span>
                            </div>
                            <p className="text-xs text-slate-600">
                              {sys.originSummary}
                            </p>
                            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                              {sysLines.map((line) => (
                                <LineCard
                                  key={line.id}
                                  line={line}
                                  progress={progress}
                                  onSelect={() => onSelectLine(line.id)}
                                />
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div
                    className={`grid gap-4 sm:grid-cols-2 ${
                      platform.id === 'markup' || platformLines.length >= 3
                        ? 'lg:grid-cols-3'
                        : ''
                    }`}
                  >
                    {platformLines.map((line) => (
                      <LineCard
                        key={line.id}
                        line={line}
                        progress={progress}
                        onSelect={() => onSelectLine(line.id)}
                      />
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </div>

        {/* Language Evolution Atlas Callout */}
        <section className="flex flex-col justify-between gap-4 rounded-3xl border border-indigo-200 bg-gradient-to-r from-indigo-50 via-white to-sky-50 p-6 shadow-xs sm:flex-row sm:items-center">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-indigo-700">
              <Landmark className="h-4 w-4" />
              人類語言總圖譜：非形式語言 ↔ 形式語言演化史
            </div>
            <h3 className="text-lg font-extrabold text-slate-900">
              想了解本站 1～6 番線背後的語言演化觀？
            </h3>
            <p className="text-xs leading-relaxed text-slate-600">
              探索自然語言（語系×類型×文字）如何分化出哲學邏輯、數學、程式、標記、半形式記譜（五線譜／IPA／拉邦舞譜）與人工語言（世界語／邏輯語／道本語）。
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenAtlas('spectrum')}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-3 text-xs font-bold text-white shadow-sm transition hover:bg-indigo-700"
          >
            參觀語言演化總覽館
            <ArrowRight className="h-4 w-4" />
          </button>
        </section>
      </main>

      {/* Scrolling Station Broadcast Ticker */}
      <div
        role="region"
        aria-label="車站廣播"
        tabIndex={0}
        className="fixed right-0 bottom-0 left-0 z-20 overflow-hidden border-t border-slate-200 motion-reduce:overflow-x-auto bg-panel py-2 text-xs font-medium text-slate-200"
      >
        <div className="animate-marquee">
          {[...BROADCAST_MESSAGES, ...BROADCAST_MESSAGES].map((msg, i) => (
            <span
              key={i}
              aria-hidden={i >= BROADCAST_MESSAGES.length}
              className={`mx-8 inline-block ${i >= BROADCAST_MESSAGES.length ? 'motion-reduce:hidden' : ''}`}
            >
              {msg}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
