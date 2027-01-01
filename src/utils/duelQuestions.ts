import { DUEL_BANK } from '../data/duelBank';
import type { ConfusableItem, LineConfig, RenderMode, SymbolItem } from '../types/learning';
import { shuffleArray } from './quizQuestions';

/** 一輪對決的題數 */
export const DUEL_ROUND = 10;
/** 不用方框，以免和模態邏輯的 □ 混淆 */
const BLANK = '【？】';
/** 空格再多就讀不懂了 */
const MAX_BLANKS = 3;

export interface DuelOption {
  symbol: string;
  latex?: string;
  svgKey?: string;
  renderMode: RenderMode;
  /** 作答後顯示在選項下方 */
  hint?: string;
}

export interface DuelQuestion {
  domain: string;
  prompt: string;
  /** 對手被遮住的差別說明 */
  clue?: string;
  /** 正確選項的 symbol；同一題的選項 symbol 不重複 */
  answer: string;
  options: DuelOption[];
  explanation: string;
}

type SymbolMap = Record<string, SymbolItem | undefined>;

/** 結尾的出處註記，如「-> (C++)」「e（自然常數）」；程式碼本身的括號不算 */
const NOTE = /\s*（[^（）]*）$|\s+\((?=[A-Z]|\p{Script=Han})[^():;=,.|&]*\)$/u;
const withoutNote = (text: string) => text.replace(NOTE, '');

/** 「lo / le」「· 與 —」這類合寫的記號拆成個別寫法，並去掉「(C++)」這類註記 */
function spellings(text: string): string[] {
  const bare = withoutNote(text);
  return [...new Set([bare, ...bare.split(/\s+(?:\/|與|或|vs|、)\s+|、/)].map((p) => p.trim()))].filter(Boolean);
}

const WORD = /[\p{Script=Latin}\p{Script=Greek}\p{N}_]/u;
const OPERATOR = /[!%&*+\-/:<=>?@^|~#$]/;

/** 記號在句子裡單獨出現的位置；屬於更長的字詞或運算子時不算（e 不算在 kili 裡，= 不算在 == 裡） */
function findAlone(text: string, mark: string): number[] {
  const glued = (edge: string, next: string | undefined) =>
    next !== undefined && ((WORD.test(edge) && WORD.test(next)) || (OPERATOR.test(edge) && OPERATOR.test(next)));
  const found: number[] = [];
  for (let i = text.indexOf(mark); i >= 0; i = text.indexOf(mark, i + mark.length)) {
    if (!glued(mark[0], text[i - 1]) && !glued(mark[mark.length - 1], text[i + mark.length])) found.push(i);
  }
  return found;
}

/** 把差別說明裡的對手換成空格；說明沒有直接寫出對手，或兩者寫法相同時回 null */
export function maskRival(symbol: SymbolItem, rival: ConfusableItem): string | null {
  const own = spellings(symbol.symbol);
  const marks = spellings(rival.symbol)
    .filter((m) => !/^\p{Script=Han}$/u.test(m))
    .sort((a, b) => b.length - a.length);
  if (marks.some((m) => own.includes(m))) return null;
  let clue = rival.diff;
  for (const mark of marks) {
    // ∃ 不可以從 ∃! 裡挖走
    const ownSpans = own
      .filter((o) => o.includes(mark))
      .flatMap((o) => findAlone(clue, o).map((start) => [start, start + o.length]));
    for (const i of findAlone(clue, mark).reverse()) {
      if (ownSpans.some(([from, to]) => i >= from && i < to)) continue;
      clue = clue.slice(0, i) + BLANK + clue.slice(i + mark.length);
    }
  }
  const blanks = clue.split(BLANK).length - 1;
  return blanks === 0 || blanks > MAX_BLANKS ? null : clue;
}

/** 意思相近、同一句說明可能都說得通的記號，不同時當選項 */
const NEAR_SYNONYMS = [
  ['F', '◇'],
  ['G', '□'],
  ['≡', '↔', '→', '⇒'],
];

/** 兩個選項是否其實是同一個寫法，例如 p->field 與 -> */
const overlaps = (a: string, b: string) => {
  const contains = (x: string, y: string) => spellings(x).some((mark) => findAlone(y, mark).length > 0);
  return contains(a, b) || contains(b, a) || NEAR_SYNONYMS.some((g) => g.includes(a) && g.includes(b));
};
const domainOf = (line: LineConfig) => `${line.code} ${line.name}`;
const toOption = (s: SymbolItem): DuelOption => ({
  symbol: s.symbol,
  latex: s.latex,
  svgKey: s.svgKey,
  renderMode: s.renderMode,
  hint: s.nameZh,
});

/** 對手的選項；寫法與目標符號完全相同時才沿用它的排版與名稱 */
function rivalOption(rival: ConfusableItem, symbolMap: SymbolMap): DuelOption {
  const target = rival.targetId ? symbolMap[rival.targetId] : undefined;
  // 註記會直接說出答案是哪個語言的寫法
  const symbol = withoutNote(rival.symbol);
  return target?.symbol === symbol ? toOption(target) : { symbol, renderMode: 'code' };
}

/** 依序挑三個誘答，略過與答案或彼此寫法重疊的 */
function withDistractors(answer: DuelOption, candidates: DuelOption[], banned: string[]): DuelOption[] | null {
  const options = [answer];
  for (const c of candidates) {
    if (options.length === 4) break;
    if (![...banned, ...options.map((o) => o.symbol)].some((b) => overlaps(b, c.symbol))) options.push(c);
  }
  return options.length === 4 ? shuffleArray(options) : null;
}

/** 看差別說明，選出被遮住的對手 */
export function buildClueQuestion(
  symbol: SymbolItem,
  rival: ConfusableItem,
  lineSymbols: SymbolItem[],
  symbolMap: SymbolMap,
  line: LineConfig,
): DuelQuestion | null {
  const clue = maskRival(symbol, rival);
  if (!clue) return null;
  const rivalLine = rival.targetId ? symbolMap[rival.targetId]?.lineId : undefined;
  const fromLine = lineSymbols.flatMap((s) => (s.confusables ?? []).map((c) => ({ c, own: s.id === symbol.id })));
  const usable = fromLine.filter(({ c }) => {
    if (c === rival || (c.targetId && c.targetId === rival.targetId)) return false;
    // 與對手同屬另一條線的符號可能同樣符合說明（例如 ∧ 與 ∨ 都用在命題之間）
    const otherLine = c.targetId ? symbolMap[c.targetId]?.lineId : undefined;
    return !(rivalLine && rivalLine !== symbol.lineId && otherLine === rivalLine);
  });
  const isPhrase = (text: string) => /\p{Script=Han}/u.test(text);
  const candidates = [
    ...shuffleArray(usable.filter((u) => u.own)).map((u) => rivalOption(u.c, symbolMap)),
    ...shuffleArray([
      ...usable.filter((u) => !u.own).map((u) => rivalOption(u.c, symbolMap)),
      ...lineSymbols.map(toOption),
    ]),
  ]
    // 說明裡還看得到的記號一看就知道不是答案
    .filter((o) => !spellings(o.symbol).some((m) => findAlone(clue, m).length > 0))
    // 答案是記號就先放記號、是詞語就先放詞語，避免從外形猜出來
    .sort((a, b) =>
      Number(isPhrase(a.symbol) !== isPhrase(rival.symbol)) - Number(isPhrase(b.symbol) !== isPhrase(rival.symbol)));
  const answer = rivalOption(rival, symbolMap);
  const options = withDistractors(answer, candidates, [symbol.symbol]);
  return options && {
    domain: domainOf(line),
    prompt: `和「${symbol.symbol}」比較，${BLANK}是哪一個？`,
    clue,
    answer: answer.symbol,
    options,
    explanation: rival.diff,
  };
}

/** 看名稱，從容易混淆的符號裡選出正確的 */
export function buildNameQuestion(
  symbol: SymbolItem,
  lineSymbols: SymbolItem[],
  symbolMap: SymbolMap,
  line: LineConfig,
): DuelQuestion | null {
  if (spellings(symbol.symbol).some((m) => findAlone(symbol.nameZh, m).length > 0)) return null;
  const rivals = symbol.confusables ?? [];
  const candidates = [
    ...rivals.flatMap((c) => (c.targetId && symbolMap[c.targetId]) || []),
    ...shuffleArray(lineSymbols),
  ].map(toOption);
  const options = withDistractors(toOption(symbol), candidates, []);
  return options && {
    domain: domainOf(line),
    prompt: `本線的哪一個符號是「${symbol.nameZh}」？`,
    answer: symbol.symbol,
    options,
    explanation: [symbol.summary, rivals[0] && `和「${rivals[0].symbol}」比較：${rivals[0].diff}`]
      .filter(Boolean)
      .join('\n'),
  };
}

interface DuelSource {
  symbols: SymbolItem[];
  symbolMap: SymbolMap;
}

/** 單一路線的一輪：差別說明題優先，每個符號最多一題，不足時以名稱題補滿 */
export function buildLineDuel(line: LineConfig, { symbols, symbolMap }: DuelSource): DuelQuestion[] {
  const own = shuffleArray(symbols.filter((s) => s.lineId === line.id));
  const clues: DuelQuestion[] = [];
  const rest: SymbolItem[] = [];
  for (const s of own) {
    const q = shuffleArray(s.confusables ?? [])
      .map((c) => buildClueQuestion(s, c, own, symbolMap, line))
      .find((found) => found !== null);
    if (q) clues.push(q);
    else rest.push(s);
  }
  const curated = DUEL_BANK.filter((q) => q.lineId === line.id);
  const names = rest.flatMap((s) => buildNameQuestion(s, own, symbolMap, line) ?? []);
  const round = [...shuffleArray(curated), ...clues, ...names].slice(0, DUEL_ROUND);
  return shuffleArray(round).map((q) => ({ ...q, options: shuffleArray(q.options) }));
}

/** 跨領域的一輪：一部分情境題，其餘從不同路線各抽一題差別說明題 */
export function buildMixedDuel(lines: LineConfig[], { symbols, symbolMap }: DuelSource): DuelQuestion[] {
  const curated = shuffleArray(DUEL_BANK).slice(0, 4);
  const round: DuelQuestion[] = [...curated];
  for (const line of shuffleArray(lines)) {
    if (round.length === DUEL_ROUND) break;
    if (curated.some((q) => q.lineId === line.id)) continue;
    const own = symbols.filter((s) => s.lineId === line.id);
    const q = shuffleArray(own.flatMap((s) => (s.confusables ?? []).map((c) => [s, c] as const)))
      .map(([s, c]) => buildClueQuestion(s, c, own, symbolMap, line))
      .find((found) => found !== null);
    if (q) round.push(q);
  }
  return shuffleArray(round).map((q) => ({ ...q, options: shuffleArray(q.options) }));
}
