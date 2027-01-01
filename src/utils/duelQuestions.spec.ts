import { describe, expect, it } from 'vitest';
import { ALL_SYMBOLS, SYMBOL_MAP } from '../data/all';
import { DUEL_BANK } from '../data/duelBank';
import { LINES, LINE_MAP } from '../data/lines';
import type { ConfusableItem } from '../types/learning';
import {
  DUEL_ROUND,
  buildClueQuestion,
  buildLineDuel,
  buildMixedDuel,
  buildNameQuestion,
  maskRival,
  type DuelQuestion,
} from './duelQuestions';

const source = { symbols: ALL_SYMBOLS, symbolMap: SYMBOL_MAP };

function expectSound(q: DuelQuestion) {
  const symbols = q.options.map((o) => o.symbol);
  expect(symbols, q.prompt).toHaveLength(4);
  expect(new Set(symbols).size, q.prompt).toBe(4);
  expect(symbols, q.prompt).toContain(q.answer);
  expect(q.explanation.length, q.prompt).toBeGreaterThan(0);
}

describe('遮住對手', () => {
  const symbol = { ...ALL_SYMBOLS[0], symbol: '∃!' };
  const rival = (text: string, diff: string): ConfusableItem => ({ symbol: text, diff });

  it('只遮單獨出現的對手，不動目標符號', () => {
    expect(maskRival(symbol, rival('∃', '∃ 可能有很多個；∃! 剛好一個。'))).toBe('【？】 可能有很多個；∃! 剛好一個。');
  });
  it('不會挖掉單字或較長運算子的一部分', () => {
    expect(maskRival(symbol, rival('e', 'e 接受詞，kili 與 me 不是。'))).toBe('【？】 接受詞，kili 與 me 不是。');
    expect(maskRival(symbol, rival('=', '= 是賦值，== 是比較。'))).toBe('【？】 是賦值，== 是比較。');
  });
  it('忽略對手後面的出處註記', () => {
    expect(maskRival(symbol, rival('-> (C++)', 'C++ 的 -> 取成員。'))).toBe('C++ 的 【？】 取成員。');
  });
  it('沒寫出對手、寫法相同或空格太多時不出題', () => {
    expect(maskRival(symbol, rival('⊢', '兩者用途不同。'))).toBeNull();
    expect(maskRival(symbol, rival('∃!', '∃! 在別處另有意思。'))).toBeNull();
    expect(maskRival(symbol, rival('5', '5 5 5 5'))).toBeNull();
  });
});

describe('對決題目', () => {
  it('情境題各有四個不同選項，並屬於現有路線', () => {
    for (const q of DUEL_BANK) {
      expectSound(q);
      expect(LINE_MAP[q.lineId], q.prompt).toBeDefined();
    }
  });

  it('所有產生的題目都只有一個正解，且題目不洩漏答案', () => {
    let clues = 0;
    for (const line of LINES) {
      const own = ALL_SYMBOLS.filter((s) => s.lineId === line.id);
      for (const s of own) {
        for (const c of s.confusables ?? []) {
          const q = buildClueQuestion(s, c, own, SYMBOL_MAP, line);
          if (!q) continue;
          clues += 1;
          expectSound(q);
          expect(q.clue).toContain('【？】');
          expect(q.options.some((o) => o.symbol === s.symbol), q.clue).toBe(false);
        }
        const name = buildNameQuestion(s, own, SYMBOL_MAP, line);
        if (name) expectSound(name);
      }
    }
    expect(clues).toBeGreaterThan(450);
  });

  it.each(LINES.map((l) => [l.id, l] as const))('%s 湊得出一輪，且題目不重複', (_, line) => {
    const round = buildLineDuel(line, source);
    expect(round.length).toBeGreaterThanOrEqual(5);
    expect(round.length).toBeLessThanOrEqual(DUEL_ROUND);
    expect(new Set(round.map((q) => q.prompt + q.clue)).size).toBe(round.length);
  });

  it('混合對決滿十題，同時有情境題與差別說明題', () => {
    const round = buildMixedDuel(LINES, source);
    expect(round).toHaveLength(DUEL_ROUND);
    expect(round.some((q) => q.clue)).toBe(true);
    expect(round.some((q) => DUEL_BANK.some((b) => b.prompt === q.prompt))).toBe(true);
  });
});
