import { describe, expect, it } from 'vitest';
import { READING_PATTERNS } from '../data/all';
import { LINES } from '../data/lines';
import { PATTERN_ROUND, buildPatternQuestions } from './patternQuestions';

const patternsOf = (lineId: string) => READING_PATTERNS.filter((p) => p.lineId === lineId);

describe('句型練習出題', () => {
  it.each(LINES.map((l) => l.id))('%s 的每個句型都能出題，選項不重複且含答案', (lineId) => {
    const patterns = patternsOf(lineId);
    const questions = patterns.flatMap((p) => {
      const others = patterns.filter((x) => x !== p).map((x) => x.id);
      return buildPatternQuestions(patterns, { readPatternIds: others }).filter((q) => q.pattern === p);
    });
    expect(questions.filter((q) => !q.token)).toHaveLength(patterns.length);
    for (const q of questions) {
      expect(new Set(q.options).size).toBe(q.options.length);
      expect(q.options).toContain(q.answer);
      expect(q.options.length).toBeGreaterThanOrEqual(3);
      expect(q.options.length).toBeLessThanOrEqual(4);
      if (q.token) {
        const own = q.pattern.tokens.map((t) => `${t.role}：${t.meaning}`);
        expect(new Set(own).size).toBe(own.length);
        for (const option of q.options) expect(own).toContain(option);
      } else {
        for (const option of q.options) expect(patterns.map((x) => x.readingZh)).toContain(option);
      }
    }
  });

  it('一輪最多五個句型，還沒讀通的優先', () => {
    const many = READING_PATTERNS.slice(0, 12);
    const readPatternIds = many.slice(0, 9).map((p) => p.id);
    const asked = new Set(buildPatternQuestions(many, { readPatternIds }).map((q) => q.pattern.id));
    expect(asked.size).toBe(PATTERN_ROUND);
    for (const p of many.slice(9)) expect(asked).toContain(p.id);
  });
});
