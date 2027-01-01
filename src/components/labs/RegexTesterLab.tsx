import { useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Code2, Sparkles } from 'lucide-react';

interface RegexPreset {
  label: string;
  level: 'L1' | 'L2' | 'L3';
  pattern: string;
  flags: string;
  sample: string;
  explain: string;
}

const REGEX_PRESETS: RegexPreset[] = [
  {
    label: '日期擷取 (群組)',
    level: 'L1',
    pattern: '(\\d{4})-(\\d{2})-(\\d{2})',
    flags: 'g',
    sample: '活動日期：2026-12-20，截止日 2027-01-15（錯誤格式 26-1-5 不會被抓到）',
    explain: '三個括號分別建立捕獲群組 $1(年)、$2(月)、$3(日)。',
  },
  {
    label: '金額正向先行斷言',
    level: 'L3',
    pattern: '\\d+(?=元)',
    flags: 'g',
    sample: '拿鐵 120元、司康 85元、總計 2 項商品共 205元。',
    explain: '(?=元) 往前偷看後方必須是「元」，但匹配結果不包含「元」字本身！',
  },
  {
    label: '每行強密碼檢查',
    level: 'L3',
    pattern: '^(?=.*[A-Z])(?=.*\\d).{8,}$',
    flags: 'gm',
    sample: 'weakpass\nShort1A\nStrongPass2026\nno_upper_1234\nGoodKey99!',
    explain: '開啟多行 m 旗標，^ 與 $ 鎖定每一整行，兩組先行斷言同時要求大寫與數字。',
  },
  {
    label: 'URL 網址匹配',
    level: 'L2',
    pattern: 'https?://[\\w.-]+(?::\\d+)?(?:/[\\w./-]*)?',
    flags: 'g',
    sample: '參考站點 https://jh-learn.web.app/nippon/ 與 http://localhost:5173 都能測試！',
    explain: 's? 表示 http 或 https 皆可，(?:...) 是不佔編號的非捕獲群組。',
  },
  {
    label: '非貪婪 HTML 標籤',
    level: 'L2',
    pattern: '<([a-z]+)>(.*?)</\\1>',
    flags: 'gi',
    sample: '請強調 <b>邏輯</b> 與 <em>數學</em> 符號的差異。',
    explain: '.*? 是非貪婪匹配，\\1 是反向參考，確保結尾標籤名稱與開頭一致！',
  },
];

const QUICK_TOKENS = [
  { tok: '^', tip: '開頭' },
  { tok: '$', tip: '結尾' },
  { tok: '\\d', tip: '數字' },
  { tok: '\\w', tip: '英數底線' },
  { tok: '+', tip: '1次以上' },
  { tok: '*', tip: '0次以上' },
  { tok: '?', tip: '0或1次' },
  { tok: '.*?', tip: '非貪婪' },
  { tok: '(?=...)', tip: '正向先行' },
  { tok: '(?!...)', tip: '負向先行' },
];

interface MatchRecord {
  index: number;
  end: number;
  text: string;
  groups: string[];
}

export function RegexTesterLab() {
  const [pattern, setPattern] = useState(REGEX_PRESETS[0].pattern);
  const [flags, setFlags] = useState(REGEX_PRESETS[0].flags);
  const [sample, setSample] = useState(REGEX_PRESETS[0].sample);
  const [activeNote, setActiveNote] = useState(REGEX_PRESETS[0].explain);

  const toggleFlag = (f: string) => {
    setFlags((prev) => (prev.includes(f) ? prev.replace(f, '') : prev + f));
  };

  const result = useMemo(() => {
    if (!pattern) {
      return { ok: true as const, matches: [] as MatchRecord[] };
    }
    try {
      const re = new RegExp(pattern, flags);
      const matches: MatchRecord[] = [];

      if (flags.includes('g')) {
        let m: RegExpExecArray | null;
        let guard = 0;
        while ((m = re.exec(sample)) !== null && guard < 200) {
          guard++;
          matches.push({
            index: m.index,
            end: m.index + m[0].length,
            text: m[0],
            groups: m.slice(1).map((g) => g ?? ''),
          });
          if (m[0].length === 0) {
            re.lastIndex += 1;
          }
        }
      } else {
        const m = re.exec(sample);
        if (m) {
          matches.push({
            index: m.index,
            end: m.index + m[0].length,
            text: m[0],
            groups: m.slice(1).map((g) => g ?? ''),
          });
        }
      }
      return { ok: true as const, matches };
    } catch (err) {
      return {
        ok: false as const,
        error: err instanceof Error ? err.message : 'Regex 語法錯誤',
      };
    }
  }, [pattern, flags, sample]);

  // Build highlighted text segments
  const segments = useMemo(() => {
    if (!result.ok || result.matches.length === 0) {
      return [{ text: sample, matched: false, matchIdx: -1 }];
    }
    const out: { text: string; matched: boolean; matchIdx: number }[] = [];
    let cursor = 0;
    result.matches.forEach((m, idx) => {
      if (m.index > cursor) {
        out.push({ text: sample.slice(cursor, m.index), matched: false, matchIdx: -1 });
      }
      if (m.end > m.index) {
        out.push({ text: sample.slice(m.index, m.end), matched: true, matchIdx: idx });
      }
      cursor = Math.max(cursor, m.end);
    });
    if (cursor < sample.length) {
      out.push({ text: sample.slice(cursor), matched: false, matchIdx: -1 });
    }
    return out;
  }, [result, sample]);

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-amber-700">
          <Code2 className="h-4 w-4" />
          互動實驗室 B・程式語言通用工具
        </div>
        <h3 className="mt-1 text-lg font-extrabold text-slate-900">
          Regex 正規表達式即時測試器
        </h3>
        <p className="mt-0.5 text-xs text-slate-500">
          把 <code className="font-code">^ $ \d + * ? (?=...)</code> 等抽象符號直接套到文字上，即時高亮每個匹配與捕獲群組！
        </p>

        {/* Presets */}
        <div className="mt-4 flex flex-wrap gap-2">
          {REGEX_PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => {
                setPattern(p.pattern);
                setFlags(p.flags);
                setSample(p.sample);
                setActiveNote(p.explain);
              }}
              className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                pattern === p.pattern
                  ? 'border-amber-500 bg-amber-50 text-amber-900'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <span className="mr-1 text-[10px]">{p.level}</span>
              {p.label}
            </button>
          ))}
        </div>

        {/* Pattern + Flags Input */}
        <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="flex flex-1 items-center rounded-xl border border-slate-300 bg-slate-50 px-3 focus-within:border-amber-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-amber-100">
            <span className="font-code text-base font-bold text-slate-500">/</span>
            <input
              type="text"
              aria-label="正規表達式"
              value={pattern}
              onChange={(e) => {
                setPattern(e.target.value);
                setActiveNote('');
              }}
              placeholder="輸入正規表達式..."
              className="font-code w-full bg-transparent px-2 py-2.5 text-sm font-semibold text-slate-900 outline-none"
            />
            <span className="font-code text-base font-bold text-slate-500">
              /{flags}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {[
              { f: 'g', name: 'g 全域' },
              { f: 'i', name: 'i 忽略大小寫' },
              { f: 'm', name: 'm 多行' },
            ].map((item) => {
              const on = flags.includes(item.f);
              return (
                <button
                  key={item.f}
                  type="button"
                  onClick={() => toggleFlag(item.f)}
                  className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${
                    on
                      ? 'border-amber-500 bg-amber-700 text-white'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {item.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Quick Insert Tokens */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {QUICK_TOKENS.map((item) => (
            <button
              key={item.tok}
              type="button"
              onClick={() => {
                setPattern((prev) => prev + item.tok);
                setActiveNote('');
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs transition hover:border-amber-300 hover:bg-amber-50"
            >
              <code className="font-code font-bold text-slate-900">{item.tok}</code>
              <span className="text-[11px] text-slate-500">{item.tip}</span>
            </button>
          ))}
        </div>

        {activeNote && (
          <div className="mt-3 flex items-center gap-1.5 rounded-xl bg-amber-50/80 px-3.5 py-2 text-xs font-medium text-amber-900 ring-1 ring-amber-200/70">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-600" />
            <span>{activeNote}</span>
          </div>
        )}
      </div>

      {/* Test Text + Live Highlighting */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="mb-2 text-xs font-bold text-slate-500">
            測試文字（可自由編輯）
          </div>
          <textarea
            rows={5}
            aria-label="測試文字"
            value={sample}
            onChange={(e) => setSample(e.target.value)}
            className="font-code w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm leading-relaxed text-slate-800 outline-none focus:border-amber-500 focus:bg-white"
          />
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">即時高亮結果</span>
            {result.ok ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                <CheckCircle2 className="h-3.5 w-3.5" />
                共匹配 {result.matches.length} 處
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-bold text-rose-800">
                <AlertCircle className="h-3.5 w-3.5" />
                語法錯誤
              </span>
            )}
          </div>

          {!result.ok ? (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-800">
              {result.error}
            </div>
          ) : (
            <div className="font-code min-h-32 whitespace-pre-wrap break-words rounded-xl border border-slate-200 bg-panel p-3.5 text-sm leading-relaxed text-slate-100">
              {segments.map((seg, i) =>
                seg.matched ? (
                  <mark
                    key={i}
                    className={`rounded px-0.5 font-bold text-slate-950 ${
                      seg.matchIdx % 2 === 0 ? 'bg-amber-300' : 'bg-emerald-300'
                    }`}
                  >
                    {seg.text}
                  </mark>
                ) : (
                  <span key={i}>{seg.text}</span>
                )
              )}
            </div>
          )}
        </div>
      </div>

      {/* Match Details & Capture Groups */}
      {result.ok && result.matches.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="mb-2.5 text-xs font-bold text-slate-500">
            匹配明細與捕獲群組（Capture Groups）
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {result.matches.map((m, idx) => (
              <div
                key={idx}
                className="flex flex-col gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-500">
                    Match #{idx + 1} (index {m.index}–{m.end})
                  </span>
                  <code className="font-code rounded bg-amber-100 px-2 py-0.5 font-bold text-amber-950">
                    {m.text || '(空匹配)'}
                  </code>
                </div>
                {m.groups.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {m.groups.map((g, gIdx) => (
                      <span
                        key={gIdx}
                        className="rounded bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-700 ring-1 ring-slate-200"
                      >
                        ${gIdx + 1}: <code className="font-code font-bold">{g}</code>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
