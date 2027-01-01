import type { ReadingPattern, ReadingToken, UserProgress } from '../types/learning';
import { pickRound, shuffleArray } from './quizQuestions';

export interface PatternQuestion {
  pattern: ReadingPattern;
  /** 有 token 時考這一塊的作用；沒有時考整句的意思 */
  token?: ReadingToken;
  answer: string;
  options: string[];
}

/** 一輪最多幾個句型；每個句型最多兩題 */
export const PATTERN_ROUND = 5;

const describeToken = (t: ReadingToken) => `${t.role}：${t.meaning}`;

/**
 * 每個句型考一題整句的意思，區塊至少三個時再考其中一塊的作用。
 * 錯誤選項只用同一句的其他區塊與同一條路線的其他句型，不會剛好也對。
 */
export function buildPatternQuestions(
  patterns: ReadingPattern[],
  { readPatternIds }: Pick<UserProgress, 'readPatternIds'>,
): PatternQuestion[] {
  const round = pickRound(
    patterns,
    (p) => p.id,
    { masteredIds: readPatternIds, mistakeIds: [] },
    PATTERN_ROUND,
  );
  const withOthers = (answer: string, others: string[]) => ({
    answer,
    options: shuffleArray([answer, ...shuffleArray(others.filter((o) => o !== answer)).slice(0, 3)]),
  });
  return shuffleArray(
    round.flatMap((pattern) => {
      const questions: PatternQuestion[] = [
        { pattern, ...withOthers(pattern.readingZh, patterns.map((p) => p.readingZh)) },
      ];
      if (pattern.tokens.length >= 3) {
        const [token] = shuffleArray(pattern.tokens);
        questions.push({
          pattern,
          token,
          ...withOthers(describeToken(token), pattern.tokens.map(describeToken)),
        });
      }
      return questions;
    }),
  );
}
