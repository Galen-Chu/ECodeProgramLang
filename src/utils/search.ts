import type { LineConfig, ReadingPattern, SymbolItem } from '../types/learning';

/** 符合程度：數字越小越前面；不符合回 null。合寫的記號（?? / ??=）拆開後各自比對 */
function rank(query: string, titles: string[], details: string[]): number | null {
  const names = titles.map((t) => t.toLowerCase());
  const parts = names.flatMap((n) => n.split(/\s+\/\s+|[、（）()]/)).map((p) => p.trim());
  if ([...names, ...parts].includes(query)) return 0;
  if (parts.some((p) => p.startsWith(query))) return 1;
  if (names.some((n) => n.includes(query))) return 2;
  return details.some((d) => d.toLowerCase().includes(query)) ? 3 : null;
}

/** 依符合程度排序；同分維持課程原本的順序 */
function search<T>(items: T[], query: string, texts: (item: T) => [titles: string[], details: string[]]): T[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return items
    .map((item) => ({ item, score: rank(q, ...texts(item)) }))
    .filter((r): r is { item: T; score: number } => r.score !== null)
    .sort((a, b) => a.score - b.score)
    .map((r) => r.item);
}

export const searchLines = (lines: LineConfig[], query: string) =>
  search(lines, query, (l) => [[l.name, l.enName, l.id, l.code], [l.tagline]]);

export const searchSymbols = (symbols: SymbolItem[], query: string) =>
  search(symbols, query, (s) => [[s.symbol, s.nameZh, s.nameEn, s.latex ?? ''], [s.spokenZh, s.summary]]);

export const searchPatterns = (patterns: ReadingPattern[], query: string) =>
  search(patterns, query, (p) => [[p.title, p.category], [p.expr, p.readingZh]]);
