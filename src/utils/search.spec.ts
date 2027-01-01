import { describe, expect, it } from 'vitest';
import { LINES } from '../data';
import { ALL_SYMBOLS, READING_PATTERNS } from '../data/all';
import { searchLines, searchPatterns, searchSymbols } from './search';

describe('全站搜尋', () => {
  it('完全相同的記號排在最前面，合寫的記號也算', () => {
    const top = searchSymbols(ALL_SYMBOLS, '<=>')[0];
    expect(top.symbol.split(' / ')).toContain('<=>');
    expect(searchSymbols(ALL_SYMBOLS, '∀')[0].symbol).toContain('∀');
  });

  it('名稱符合的排在只有說明提到的前面', () => {
    const found = searchSymbols(ALL_SYMBOLS, '量詞').map((s) => s.nameZh.includes('量詞'));
    expect(found).toContain(true);
    expect(found.lastIndexOf(true)).toBeLessThan(found.includes(false) ? found.indexOf(false) : Infinity);
  });

  it('路線可用中文、英文與代碼搜尋，不分大小寫', () => {
    expect(searchLines(LINES, 'RUST')[0].id).toBe('rust');
    expect(searchLines(LINES, '點字').map((l) => l.id)).toContain('braille');
    const line = LINES.find((l) => l.id === 'ipa')!;
    expect(searchLines(LINES, line.code.toLowerCase())[0].id).toBe('ipa');
  });

  it('句型可用標題與內容搜尋', () => {
    expect(searchPatterns(READING_PATTERNS, '康托爾')[0].id).toBe('set-theory-pattern-cantor');
    expect(searchPatterns(READING_PATTERNS, 'srcset').map((p) => p.lineId)).toContain('html-xml');
  });

  it('空白不搜尋', () => {
    expect(searchLines(LINES, '  ')).toEqual([]);
  });
});
