import { useMemo } from 'react';
import katex from 'katex';
import type { RenderMode } from '../types/learning';
import { LabanSvgGlyph } from './LabanSvgGlyph';
import { NotationText } from './NotationText';

interface SymbolDisplayProps {
  value: string;
  latex?: string;
  svgKey?: string;
  renderMode: RenderMode;
  size?: 'sm' | 'md' | 'tile' | 'hero' | 'block';
  className?: string;
}

export function SymbolDisplay({
  value,
  latex,
  svgKey,
  renderMode,
  size = 'md',
  className = '',
}: SymbolDisplayProps) {
  const katexHtml = useMemo(() => {
    if (svgKey || renderMode !== 'katex') return null;
    const expr = latex ?? value;
    try {
      return katex.renderToString(expr, {
        throwOnError: false,
        displayMode: size === 'block',
        strict: 'ignore',
      });
    } catch {
      return null;
    }
  }, [value, latex, svgKey, renderMode, size]);

  if (svgKey) {
    return <LabanSvgGlyph svgKey={svgKey} size={size} className={className} />;
  }

  if (renderMode === 'katex' && katexHtml) {
    const sizeClass =
      size === 'hero'
        ? 'katex-hero'
        : size === 'tile'
          ? 'katex-tile'
          : size === 'block'
            ? 'max-w-full overflow-x-auto py-1'
            : 'katex-inline';
    const math = (
      <span
        tabIndex={size === 'block' ? 0 : undefined}
        className={`inline-block align-middle ${sizeClass} ${className}`}
        dangerouslySetInnerHTML={{ __html: katexHtml }}
      />
    );
    // 按鈕的名稱不會採用 MathML：以符號當題目選項時，另附純文字供報讀
    return size === 'tile' ? (
      <>
        {math}
        <span className="sr-only">{latex ?? value}</span>
      </>
    ) : (
      math
    );
  }

  // Code rendering with crisp monospace ligatures
  if (size === 'block') {
    return (
      <pre
        tabIndex={0}
        className={`font-code overflow-x-auto rounded-lg bg-slate-900 px-4 py-3 text-sm leading-relaxed text-slate-100 ${className}`}
      >
        <code>
          <NotationText value={value} />
        </code>
      </pre>
    );
  }

  // 長語法（如 foreach (T x in xs)）縮小字級，並允許在任意處換行，避免超出卡片
  const heroSizeClass =
    value.length > 18 ? 'text-xl' : value.length > 8 ? 'text-2xl' : 'text-4xl';
  const codeSizeClass =
    size === 'hero'
      ? `${heroSizeClass} font-bold tracking-tight [overflow-wrap:anywhere]`
      : size === 'tile'
        ? 'text-xl font-bold tracking-tight [overflow-wrap:anywhere]'
        : size === 'sm'
          ? 'text-xs font-semibold'
          : 'text-base font-semibold';

  return (
    <code className={`font-code ${codeSizeClass} ${className}`}>
      <NotationText value={value} />
    </code>
  );
}
