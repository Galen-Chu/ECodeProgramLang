import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  CODE_EXERCISES,
  FORMULA_EXERCISES,
  MARKUP_EXERCISES,
  NOTATION_EXERCISES,
  SYMBOL_MAP,
} from './all';
import { COMPARISON_CONCEPTS, COMPARISON_LANGUAGES } from './codeComparison';
import katex from 'katex';
import { LEARNING_TRACKS, LINE_PREREQUISITES } from './learningTracks';
import { LINE_MAP, LINES } from './lines';
import { BLANK } from '../types/learning';

describe('程式實戰題', () => {
  it('每題對應到程式語言路線的符號，且同一符號只出一題', () => {
    const ids = CODE_EXERCISES.map((e) => e.symbolId);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) {
      expect(SYMBOL_MAP[id], id).toBeDefined();
      expect(LINE_MAP[SYMBOL_MAP[id]!.lineId].platformId, id).toBe('programming');
    }
  });

  it('四個選項互不相同；填空題恰有一個空格，並說明目標或填對後的輸出', () => {
    for (const e of CODE_EXERCISES) {
      expect(new Set([e.answer, ...e.wrong]).size, e.symbolId).toBe(4);
      expect(e.code.split(BLANK).length - 1, e.symbolId).toBe(e.kind === 'blank' ? 1 : 0);
      if (e.kind === 'blank') expect(e.ask ?? e.output, e.symbolId).toBeTruthy();
    }
  });

  it('每條程式語言路線至少兩題，兩種題型都有', () => {
    const lines = LINES.filter((l) => l.platformId === 'programming').map((l) => l.id);
    for (const id of lines) {
      const kinds = CODE_EXERCISES.filter((e) => SYMBOL_MAP[e.symbolId]?.lineId === id).map((e) => e.kind);
      expect(new Set(kinds).size, id).toBe(2);
    }
  });
});

describe.each([
  { name: '語法實戰題', all: MARKUP_EXERCISES, platforms: ['markup'] },
  { name: '判讀實戰題', all: NOTATION_EXERCISES, platforms: ['semiformal', 'conlang'] },
])('$name', ({ all, platforms }) => {
  it('每條路線至少四題、兩種題型都有，且同一符號只出一題', () => {
    const ids = all.map((e) => e.symbolId);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(SYMBOL_MAP[id], id).toBeDefined();
    const lines = LINES.filter((l) => platforms.includes(l.platformId)).map((l) => l.id);
    expect(new Set(ids.map((id) => SYMBOL_MAP[id]!.lineId))).toEqual(new Set(lines));
    for (const id of lines) {
      const own = all.filter((e) => SYMBOL_MAP[e.symbolId]!.lineId === id);
      expect(own.length, id).toBeGreaterThanOrEqual(4);
      expect(new Set(own.map((e) => e.kind)).size, id).toBe(2);
    }
  });

  it('四個選項互不相同；每題都說明要看什麼，填空題恰有一個空格', () => {
    for (const e of all) {
      expect(new Set([e.answer, ...e.wrong]).size, e.symbolId).toBe(4);
      expect(e.code.split(BLANK).length - 1, e.symbolId).toBe(e.kind === 'blank' ? 1 : 0);
      expect(e.ask ?? e.output, e.symbolId).toBeTruthy();
    }
  });
});

it('README 與 CLAUDE.md 的題數與資料一致', () => {
  const [code, markup, notation, formula] = [
    CODE_EXERCISES,
    MARKUP_EXERCISES,
    NOTATION_EXERCISES,
    FORMULA_EXERCISES,
  ].map((all) => all.length);
  const readme = readFileSync('README.md', 'utf8');
  expect(readme).toContain(
    `程式實戰 ${code} 題、標記語言的語法實戰 ${markup} 題、專門記號與人工語言的判讀實戰 ${notation} 題、邏輯與數學線的演算實戰 ${formula} 題`
  );
  const claude = readFileSync('CLAUDE.md', 'utf8');
  expect(claude).toContain(`(${code} programming, ${markup} markup, ${notation} notation/conlang)`);
  expect(claude).toContain(`(${formula} logic/math, KaTeX)`);
});

describe('演算實戰題', () => {
  it('每題對應到邏輯或數學路線的符號，同一符號只出一題，每條路線至少四題', () => {
    const ids = FORMULA_EXERCISES.map((e) => e.symbolId);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(SYMBOL_MAP[id], id).toBeDefined();
    const lineOf = ids.map((id) => SYMBOL_MAP[id]!.lineId);
    const lines = LINES.filter((l) => l.platformId === 'logic' || l.platformId === 'math').map((l) => l.id);
    expect(new Set(lineOf)).toEqual(new Set(lines));
    for (const id of lines) expect(lineOf.filter((l) => l === id).length, id).toBeGreaterThanOrEqual(4);
  });

  it('選項互不相同、填空題恰有一個空格，且題目、選項與填入後的式子都能顯示', () => {
    for (const e of FORMULA_EXERCISES) {
      expect(new Set([e.answer, ...e.wrong]).size, e.symbolId).toBe(4);
      expect(e.expr.split(BLANK).length - 1, e.symbolId).toBe(e.kind === 'blank' ? 1 : 0);
      const shown = [e.answer, ...e.wrong, e.expr.replace(BLANK, () => `\\boxed{${e.answer}}`)];
      for (const tex of shown) {
        expect(() => katex.renderToString(tex, { throwOnError: true, strict: false }), e.symbolId).not.toThrow();
      }
    }
  });
});

describe('跨語言對照表', () => {
  it('每個主題都涵蓋所有語言，且語言對應到實際路線', () => {
    const ids = COMPARISON_LANGUAGES.map((l) => l.id).sort();
    for (const l of COMPARISON_LANGUAGES) expect(LINE_MAP[l.lineId], l.id).toBeDefined();
    for (const c of COMPARISON_CONCEPTS) {
      expect(Object.keys(c.code).sort(), c.id).toEqual(ids);
      for (const code of Object.values(c.code)) expect(code.trim(), c.id).not.toBe('');
    }
  });
});

describe('學習路徑', () => {
  it('id 唯一，各站都存在且不重複', () => {
    expect(new Set(LEARNING_TRACKS.map((t) => t.id)).size).toBe(LEARNING_TRACKS.length);
    for (const t of LEARNING_TRACKS) {
      expect(new Set(t.lineIds).size, t.id).toBe(t.lineIds.length);
      for (const id of t.lineIds) expect(LINE_MAP[id], `${t.id} → ${id}`).toBeDefined();
    }
  });

  it('每條路線至少屬於一條路徑', () => {
    const covered = new Set(LEARNING_TRACKS.flatMap((t) => t.lineIds));
    expect(LINES.filter((l) => !covered.has(l.id)).map((l) => l.id)).toEqual([]);
  });

  it('先修路線都存在；同一條路徑內，先修一定排在前面', () => {
    for (const [id, prereqs] of Object.entries(LINE_PREREQUISITES)) {
      for (const p of [id, ...prereqs]) expect(LINE_MAP[p], `${id} ← ${p}`).toBeDefined();
    }
    for (const t of LEARNING_TRACKS) {
      t.lineIds.forEach((id, i) => {
        const late = (LINE_PREREQUISITES[id] ?? []).filter((p) => t.lineIds.indexOf(p) > i);
        expect(late, `${t.id}：${id}`).toEqual([]);
      });
    }
  });
});
