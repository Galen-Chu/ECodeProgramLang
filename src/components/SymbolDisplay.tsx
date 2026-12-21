import { useMemo } from 'react';
import katex from 'katex';
import type { RenderMode } from '../types/learning';
import { LabanSvgGlyph } from './LabanSvgGlyph';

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
            ? 'overflow-x-auto py-1'
            : 'katex-inline';
    return (
      <span
        className={`inline-block align-middle ${sizeClass} ${className}`}
        dangerouslySetInnerHTML={{ __html: katexHtml }}
      />
    );
  }

  // Code rendering with crisp monospace ligatures
  if (size === 'block') {
    return (
      <pre
        className={`font-code overflow-x-auto rounded-lg bg-slate-900 px-4 py-3 text-sm leading-relaxed text-slate-100 ${className}`}
      >
        <code>{value}</code>
      </pre>
    );
  }

  const codeSizeClass =
    size === 'hero'
      ? 'text-4xl font-bold tracking-tight'
      : size === 'tile'
        ? 'text-xl font-bold tracking-tight'
        : size === 'sm'
          ? 'text-xs font-semibold'
          : 'text-base font-semibold';

  return (
    <code className={`font-code ${codeSizeClass} ${className}`}>
      {value}
    </code>
  );
}
