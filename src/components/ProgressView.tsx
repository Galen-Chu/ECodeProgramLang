import { useRef } from 'react';
import {
  Award,
  Download,
  Flame,
  RotateCcw,
  TrainFront,
  Trophy,
  Upload,
} from 'lucide-react';
import {
  LINES,
  TOTAL_SYMBOLS,
  getLineSymbolRefs,
  platformsOfSymbols,
  useBackgroundCurriculum,
} from '../data';
import { getLevelInfo } from '../hooks/useProgress';
import type { SymbolItem, UserProgress } from '../types/learning';
import { ACCENT_STYLES } from '../utils/accent';
import { SymbolDisplay } from './SymbolDisplay';

interface ProgressViewProps {
  progress: UserProgress;
  onBackToHub: () => void;
  onSelectLine: (lineId: string) => void;
  onSelectSymbol: (sym: SymbolItem) => void;
  onReset: () => void;
  onImport: (data: UserProgress) => void;
}

export function ProgressView({
  progress,
  onBackToHub,
  onSelectLine,
  onSelectSymbol,
  onReset,
  onImport,
}: ProgressViewProps) {
  const importInputRef = useRef<HTMLInputElement>(null);
  const levelInfo = getLevelInfo(progress.xp);
  const totalMastered = new Set([
    ...progress.masteredIds,
    ...progress.memorizedIds,
  ]).size;

  const { data: mistakeCurriculum } = useBackgroundCurriculum(
    platformsOfSymbols(progress.mistakeIds)
  );
  const mistakeSymbols = progress.mistakeIds
    .map((id) => mistakeCurriculum?.symbolMap[id])
    .filter((s): s is SymbolItem => Boolean(s));

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(progress, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `symboline-progress-${new Date().toISOString().slice(0, 10)}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (file: File) => {
    let parsed: Partial<UserProgress>;
    try {
      parsed = JSON.parse(await file.text()) as Partial<UserProgress>;
    } catch {
      window.alert('匯入失敗：檔案不是有效的 JSON。');
      return;
    }
    if (
      typeof parsed !== 'object' ||
      parsed === null ||
      typeof parsed.xp !== 'number' ||
      typeof parsed.practiceCounts !== 'object' ||
      parsed.practiceCounts === null
    ) {
      window.alert('檔案格式不符：不是 SymboLine 的進度備份。');
      return;
    }
    if (!window.confirm('匯入會覆蓋目前所有本機學習紀錄，確定嗎？')) {
      return;
    }
    onImport({
      practiceCounts: parsed.practiceCounts ?? {},
      masteredIds: parsed.masteredIds ?? [],
      memorizedIds: parsed.memorizedIds ?? [],
      readPatternIds: parsed.readPatternIds ?? [],
      mistakeIds: parsed.mistakeIds ?? [],
      xp: parsed.xp ?? 0,
      quizzesCompleted: parsed.quizzesCompleted ?? 0,
      perfectQuizzes: parsed.perfectQuizzes ?? 0,
      streakDays: parsed.streakDays ?? 1,
      lastActiveDate: parsed.lastActiveDate ?? new Date().toISOString().slice(0, 10),
      review: parsed.review ?? {},
    });
  };

  const badges = [
    {
      emoji: '🎫',
      title: '首班車啟程',
      desc: '累積獲得 10 XP 以上',
      unlocked: progress.xp >= 10,
    },
    {
      emoji: '🦉',
      title: '形式符號入門',
      desc: '掌握至少 5 個符號',
      unlocked: totalMastered >= 5,
    },
    {
      emoji: '💯',
      title: '零失誤通關',
      desc: '完成至少 1 次滿分測驗',
      unlocked: progress.perfectQuizzes >= 1,
    },
    {
      emoji: '📖',
      title: '句型解讀師',
      desc: '讀通至少 3 個公式句型拆解',
      unlocked: progress.readPatternIds.length >= 3,
    },
    {
      emoji: '🚀',
      title: '跨領域旅人',
      desc: '掌握超過 20 個符號',
      unlocked: totalMastered >= 20,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 pb-16">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBackToHub}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
            >
              <TrainFront className="h-3.5 w-3.5" />
              返回車站
            </button>
            <h1 className="text-lg font-extrabold text-slate-900">
              📊 我的學習進度與徽章
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExport}
              title="將學習進度匯出為 JSON 備份檔"
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              匯出備份
            </button>
            <button
              type="button"
              onClick={() => importInputRef.current?.click()}
              title="從 JSON 備份檔匯入學習進度"
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              匯入備份
            </button>
            <input
              ref={importInputRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              aria-label="選擇進度備份檔"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void handleImportFile(file);
                e.target.value = '';
              }}
            />
            <button
              type="button"
              onClick={() => {
                if (window.confirm('確定要重設所有本機學習紀錄嗎？')) {
                  onReset();
                }
              }}
              className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              重設進度
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-6 px-4 pt-6 sm:px-6">
        {/* Level & XP Summary */}
        <section className="rounded-3xl bg-slate-900 p-6 text-white shadow-md">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-amber-300">
                <Award className="h-3.5 w-3.5" />
                Lv.{levelInfo.level} {levelInfo.title}
              </div>
              <div className="mt-2 text-3xl font-extrabold">
                {progress.xp}{' '}
                <span className="text-base font-semibold text-slate-400">XP</span>
              </div>
              <div className="mt-2 w-64 max-w-full">
                <div className="h-2 overflow-hidden rounded-full bg-white/15">
                  <div
                    className="h-full rounded-full bg-amber-400 transition-all"
                    style={{
                      width: `${(levelInfo.currentXpInLevel / levelInfo.nextLevelXp) * 100}%`,
                    }}
                  />
                </div>
                <div className="mt-1 text-xs text-slate-400">
                  距離下一級還差 {levelInfo.nextLevelXp - levelInfo.currentXpInLevel} XP
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-2xl bg-white/10 px-4 py-3">
                <div className="text-xl font-extrabold text-emerald-300">
                  {totalMastered}/{TOTAL_SYMBOLS}
                </div>
                <div className="text-[11px] text-slate-300">已掌握符號</div>
              </div>
              <div className="rounded-2xl bg-white/10 px-4 py-3">
                <div className="text-xl font-extrabold text-sky-300">
                  {progress.quizzesCompleted}
                </div>
                <div className="text-[11px] text-slate-300">完成測驗</div>
              </div>
              <div className="rounded-2xl bg-white/10 px-4 py-3">
                <div className="inline-flex items-center justify-center gap-1 text-xl font-extrabold text-amber-300">
                  <Flame className="h-4 w-4" />
                  {progress.streakDays}
                </div>
                <div className="text-[11px] text-slate-300">連續天數</div>
              </div>
            </div>
          </div>
        </section>

        {/* Badges */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 className="mb-3 flex items-center gap-2 text-base font-extrabold text-slate-900">
            <Trophy className="h-4 w-4 text-amber-500" />
            成就徽章
          </h2>
          <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {badges.map((b) => (
              <div
                key={b.title}
                className={`rounded-2xl border p-3.5 text-center transition ${
                  b.unlocked
                    ? 'border-amber-200 bg-amber-50/60'
                    : 'border-slate-200 bg-slate-50'
                }`}
              >
                <div className={`text-2xl ${b.unlocked ? '' : 'opacity-40 grayscale'}`}>
                  {b.emoji}
                </div>
                <div className="mt-1.5 text-xs font-extrabold text-slate-900">
                  {b.title}
                  {!b.unlocked && <span className="text-slate-500">（未解鎖）</span>}
                </div>
                <div className="mt-0.5 text-[11px] text-slate-500">{b.desc}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Mistake Monster Pool */}
        <section className="rounded-2xl border border-rose-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-slate-900">
              👾 全站錯題怪獸池 ({mistakeSymbols.length})
            </h2>
          </div>
          {mistakeSymbols.length === 0 ? (
            <p className="mt-2 text-xs text-slate-500">
              目前沒有累積錯題，做得太棒了！去各路線挑戰測驗看看吧。
            </p>
          ) : (
            <div className="mt-3 flex flex-wrap gap-2">
              {mistakeSymbols.map((sym) => (
                <button
                  key={sym.id}
                  type="button"
                  onClick={() => onSelectSymbol(sym)}
                  className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-900 transition hover:bg-rose-100"
                >
                  <SymbolDisplay
                    value={sym.symbol}
                    latex={sym.latex}
                    svgKey={sym.svgKey}
                    renderMode={sym.renderMode}
                    size="sm"
                  />
                  <span>{sym.nameZh}</span>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Per-Line Progress */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 className="mb-4 text-base font-extrabold text-slate-900">
            各路線掌握進度
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {LINES.map((line) => {
              const accent = ACCENT_STYLES[line.accent];
              const syms = getLineSymbolRefs(line.id);
              const done = syms.filter(
                (s) =>
                  progress.masteredIds.includes(s.id) ||
                  progress.memorizedIds.includes(s.id)
              ).length;
              const pct = syms.length > 0 ? Math.round((done / syms.length) * 100) : 0;

              return (
                <button
                  key={line.id}
                  type="button"
                  onClick={() => onSelectLine(line.id)}
                  className="flex flex-col gap-2 rounded-xl border border-slate-200 p-3.5 text-left transition hover:border-slate-300 hover:bg-slate-50"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-extrabold ${accent.badge}`}
                      >
                        {line.code}
                      </span>
                      <span className="text-sm font-bold text-slate-900">
                        {line.name}
                      </span>
                    </div>
                    <span className="text-xs font-bold text-slate-500">
                      {done}/{syms.length} ({pct}%)
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${accent.bar}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
