/** 小燈號：面積刻意保持很小，快速閃爍時也在光敏感的安全範圍內 */
export function MorseLamp({ lit }: { lit: boolean }) {
  return (
    <span
      data-lit={lit}
      aria-hidden="true"
      className={`inline-block h-8 w-8 shrink-0 rounded-full border-2 ${
        lit ? 'border-amber-500 bg-amber-400' : 'border-slate-300 bg-slate-100'
      }`}
    />
  );
}
