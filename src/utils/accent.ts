import type { AccentTheme } from '../types/learning';

export interface AccentClasses {
  badge: string;
  softBg: string;
  softBorder: string;
  text: string;
  solidBg: string;
  hoverBorder: string;
  ring: string;
  bar: string;
  pillActive: string;
}

// 白字底色需達 WCAG AA 4.5:1：indigo／violet／fuchsia／rose 用 600，其餘色相偏亮、必須用 700。
export const ACCENT_STYLES: Record<AccentTheme, AccentClasses> = {
  indigo: {
    badge: 'bg-indigo-600 text-white',
    softBg: 'bg-indigo-50',
    softBorder: 'border-indigo-200',
    text: 'text-indigo-700',
    solidBg: 'bg-indigo-600 hover:bg-indigo-700 text-white',
    hoverBorder: 'hover:border-indigo-400',
    ring: 'focus:ring-indigo-500',
    bar: 'bg-indigo-500',
    pillActive: 'bg-indigo-600 text-white shadow-sm',
  },
  violet: {
    badge: 'bg-violet-600 text-white',
    softBg: 'bg-violet-50',
    softBorder: 'border-violet-200',
    text: 'text-violet-700',
    solidBg: 'bg-violet-600 hover:bg-violet-700 text-white',
    hoverBorder: 'hover:border-violet-400',
    ring: 'focus:ring-violet-500',
    bar: 'bg-violet-500',
    pillActive: 'bg-violet-600 text-white shadow-sm',
  },
  emerald: {
    badge: 'bg-emerald-700 text-white',
    softBg: 'bg-emerald-50',
    softBorder: 'border-emerald-200',
    text: 'text-emerald-700',
    solidBg: 'bg-emerald-700 hover:bg-emerald-800 text-white',
    hoverBorder: 'hover:border-emerald-400',
    ring: 'focus:ring-emerald-500',
    bar: 'bg-emerald-500',
    pillActive: 'bg-emerald-700 text-white shadow-sm',
  },
  teal: {
    badge: 'bg-teal-700 text-white',
    softBg: 'bg-teal-50',
    softBorder: 'border-teal-200',
    text: 'text-teal-700',
    solidBg: 'bg-teal-700 hover:bg-teal-800 text-white',
    hoverBorder: 'hover:border-teal-400',
    ring: 'focus:ring-teal-500',
    bar: 'bg-teal-500',
    pillActive: 'bg-teal-700 text-white shadow-sm',
  },
  amber: {
    badge: 'bg-amber-700 text-white',
    softBg: 'bg-amber-50',
    softBorder: 'border-amber-200',
    text: 'text-amber-800',
    solidBg: 'bg-amber-700 hover:bg-amber-800 text-white',
    hoverBorder: 'hover:border-amber-400',
    ring: 'focus:ring-amber-500',
    bar: 'bg-amber-500',
    pillActive: 'bg-amber-700 text-white shadow-sm',
  },
  sky: {
    badge: 'bg-sky-700 text-white',
    softBg: 'bg-sky-50',
    softBorder: 'border-sky-200',
    text: 'text-sky-700',
    solidBg: 'bg-sky-700 hover:bg-sky-800 text-white',
    hoverBorder: 'hover:border-sky-400',
    ring: 'focus:ring-sky-500',
    bar: 'bg-sky-500',
    pillActive: 'bg-sky-700 text-white shadow-sm',
  },
  cyan: {
    badge: 'bg-cyan-700 text-white',
    softBg: 'bg-cyan-50',
    softBorder: 'border-cyan-200',
    text: 'text-cyan-700',
    solidBg: 'bg-cyan-700 hover:bg-cyan-800 text-white',
    hoverBorder: 'hover:border-cyan-400',
    ring: 'focus:ring-cyan-500',
    bar: 'bg-cyan-500',
    pillActive: 'bg-cyan-700 text-white shadow-sm',
  },
  orange: {
    badge: 'bg-orange-700 text-white',
    softBg: 'bg-orange-50',
    softBorder: 'border-orange-200',
    text: 'text-orange-700',
    solidBg: 'bg-orange-700 hover:bg-orange-800 text-white',
    hoverBorder: 'hover:border-orange-400',
    ring: 'focus:ring-orange-500',
    bar: 'bg-orange-500',
    pillActive: 'bg-orange-700 text-white shadow-sm',
  },
  fuchsia: {
    badge: 'bg-fuchsia-600 text-white',
    softBg: 'bg-fuchsia-50',
    softBorder: 'border-fuchsia-200',
    text: 'text-fuchsia-700',
    solidBg: 'bg-fuchsia-600 hover:bg-fuchsia-700 text-white',
    hoverBorder: 'hover:border-fuchsia-400',
    ring: 'focus:ring-fuchsia-500',
    bar: 'bg-fuchsia-500',
    pillActive: 'bg-fuchsia-600 text-white shadow-sm',
  },
  rose: {
    badge: 'bg-rose-600 text-white',
    softBg: 'bg-rose-50',
    softBorder: 'border-rose-200',
    text: 'text-rose-700',
    solidBg: 'bg-rose-600 hover:bg-rose-700 text-white',
    hoverBorder: 'hover:border-rose-400',
    ring: 'focus:ring-rose-500',
    bar: 'bg-rose-500',
    pillActive: 'bg-rose-600 text-white shadow-sm',
  },
};
