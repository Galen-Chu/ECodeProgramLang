import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { PLATFORMS } from '../../data';
import type { PlatformId } from '../../types/learning';
import { ACCENT_STYLES } from '../../utils/accent';

const SHORT_NAMES: Record<PlatformId, string> = {
  logic: '邏輯',
  math: '數學',
  programming: '程式',
  markup: '標記',
  semiformal: '記譜',
  conlang: '人工語',
};

export const platformAnchor = (id: PlatformId) => `platform-${id}`;

/** 固定在畫面上方的月台選單；路由佔用 location.hash，所以用捲動而不是錨點連結 */
export function PlatformNav() {
  const [current, setCurrent] = useState<PlatformId | null>(null);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const visible = new Set<string>();
    // 只看畫面上方四分之一處的一條線：同時最多一個月台
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) visible[e.isIntersecting ? 'add' : 'delete'](e.target.id);
        setCurrent(PLATFORMS.find((p) => visible.has(platformAnchor(p.id)))?.id ?? null);
      },
      { rootMargin: '-25% 0px -74% 0px' },
    );
    for (const { id } of PLATFORMS) {
      const section = document.getElementById(platformAnchor(id));
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, []);

  const jump = (id: PlatformId) => {
    const section = document.getElementById(platformAnchor(id));
    section?.scrollIntoView();
    // 鍵盤接著按 Tab 時，從該月台的第一條路線開始
    section?.focus({ preventScroll: true });
  };

  return (
    <nav
      aria-label="月台快速跳轉"
      className="sticky top-2 z-30 flex gap-1 rounded-2xl border border-slate-200 bg-white/95 p-1 shadow-md backdrop-blur-md"
    >
      {PLATFORMS.map((p, i) => (
        <button
          key={p.id}
          type="button"
          aria-current={current === p.id ? 'location' : undefined}
          onClick={() => jump(p.id)}
          className={`flex min-h-11 flex-1 flex-col items-center justify-center rounded-xl px-1 text-xs leading-tight font-bold whitespace-nowrap transition sm:flex-row sm:gap-1.5 ${
            current === p.id ? ACCENT_STYLES[p.accent].pillActive : 'text-slate-700 hover:bg-slate-100'
          }`}
        >
          <span>{i + 1}</span>{' '}
          <span>{SHORT_NAMES[p.id]}</span>
        </button>
      ))}
      <button
        type="button"
        aria-label="回到頁首"
        onClick={() => window.scrollTo(0, 0)}
        className="flex min-h-11 w-9 shrink-0 items-center justify-center rounded-xl text-slate-600 transition hover:bg-slate-100"
      >
        <ArrowUp className="h-4 w-4" />
      </button>
    </nav>
  );
}
