import { describe, expect, it } from 'vitest';
import { ALL_SYMBOLS } from '../data/all';
import {
  MORSE,
  PRACTICE_SETS,
  WPM_OPTIONS,
  decodeLetter,
  encodeMorse,
  keyingLimits,
  normalizeCopy,
  pickItem,
  toneTimeline,
  unitMs,
  type PracticeSetId,
} from './morse';

describe('摩斯電碼', () => {
  it('36 個字元的電碼都不同，編碼後能還原', () => {
    expect(Object.keys(MORSE)).toHaveLength(36);
    for (const [letter, code] of Object.entries(MORSE)) {
      expect(code).toMatch(/^[·—]{1,5}$/);
      expect(decodeLetter(code)).toBe(letter);
    }
    expect(decodeLetter('·······')).toBeNull();
  });

  it('和課程內容寫的電碼一致', () => {
    const exprs = ALL_SYMBOLS.filter((s) => s.lineId === 'morse').flatMap((s) => [s.symbol, s.example.expr]);
    const pairs = exprs.flatMap((e) => [...e.matchAll(/(?<![A-Z0-9])([A-Z0-9]) *= *([·—]+)/g)]);
    expect(pairs.length).toBeGreaterThan(6);
    for (const [, letter, code] of pairs) expect(`${letter} ${MORSE[letter]}`).toBe(`${letter} ${code}`);
  });

  it('PARIS 加上字後的 7 單位共 50 單位，所以每分鐘正好 w 個字', () => {
    for (const wpm of WPM_OPTIONS) {
      const { total } = toneTimeline('PARIS', wpm);
      expect(total / unitMs(wpm) + 7).toBeCloseTo(50);
      expect((total + 7 * unitMs(wpm)) * wpm).toBeCloseTo(60_000);
    }
  });

  it('點劃相隔 1 單位，字母相隔 3 單位', () => {
    // 20 WPM 的一單位是 60 毫秒
    expect(toneTimeline('AE', 20)).toEqual({
      tones: [
        { start: 0, duration: 60 },
        { start: 120, duration: 180 },
        { start: 480, duration: 60 },
      ],
      total: 540,
    });
    expect(toneTimeline('', 20)).toEqual({ tones: [], total: 0 });
  });

  it('標準長度的短音與長音分居判讀界線的兩側', () => {
    for (const wpm of WPM_OPTIONS) {
      const { dash, letterEnd } = keyingLimits(wpm);
      expect(unitMs(wpm)).toBeLessThan(dash);
      expect(3 * unitMs(wpm)).toBeGreaterThan(dash);
      expect(letterEnd).toBe(3 * unitMs(wpm));
    }
  });

  it('練習題都能編碼，換題不重複', () => {
    for (const id of Object.keys(PRACTICE_SETS) as PracticeSetId[]) {
      const { items } = PRACTICE_SETS[id];
      expect(new Set(items).size).toBe(items.length);
      for (const item of items) {
        expect(encodeMorse(item).split(' ')).toHaveLength(item.length);
        expect(pickItem(id, item)).not.toBe(item);
      }
    }
  });

  it('抄收的答案接受小寫、全形與空白', () => {
    expect(normalizeCopy(' c q ')).toBe('CQ');
    expect(normalizeCopy('ＱＴＨ７')).toBe('QTH7');
  });
});
