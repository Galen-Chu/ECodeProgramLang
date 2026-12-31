import { useCallback, useMemo, useState } from 'react';
import { answerOf, type QuizMode, type QuizQuestion } from '../utils/quizQuestions';

interface QuizState {
  mode: QuizMode;
  questions: QuizQuestion[];
  index: number;
  pickedId: string | null;
  correctIds: string[];
  wrongIds: string[];
  finished: boolean;
}

export interface QuizSession extends QuizState {
  pick: (optionId: string) => void;
  next: () => void;
  /** 提早結束：已作答的照常記錄；一題都沒答就直接關閉 */
  finish: () => void;
}

/** 進行中的測驗留在記憶體：切換分頁或按返回離開後再回來，接續同一題 */
const saved = new Map<string, QuizState>();

export function useQuizSession(
  key: string,
  onComplete: (correctIds: string[], wrongIds: string[], isPerfect: boolean) => void,
) {
  const [state, setState] = useState<QuizState | null>(() => saved.get(key) ?? null);

  const update = useCallback(
    (next: QuizState | null) => {
      if (next && !next.finished) saved.set(key, next);
      else saved.delete(key);
      setState(next);
    },
    [key],
  );

  const start = useCallback(
    (mode: QuizMode, questions: QuizQuestion[]) => {
      if (questions.length === 0) return;
      update({ mode, questions, index: 0, pickedId: null, correctIds: [], wrongIds: [], finished: false });
    },
    [update],
  );
  const close = useCallback(() => update(null), [update]);

  const active = useMemo<QuizSession | null>(() => {
    if (!state) return null;
    const { questions, index, correctIds, wrongIds } = state;
    const finish = () => {
      if (state.finished) return;
      if (correctIds.length + wrongIds.length === 0) {
        update(null);
        return;
      }
      update({ ...state, finished: true });
      onComplete(correctIds, wrongIds, correctIds.length === questions.length);
    };
    return {
      ...state,
      finish,
      pick: (optionId) => {
        if (state.pickedId !== null || state.finished) return;
        const { id } = questions[index].target;
        const isCorrect = optionId === answerOf(questions[index]);
        update({
          ...state,
          pickedId: optionId,
          correctIds: isCorrect ? [...correctIds, id] : correctIds,
          wrongIds: isCorrect ? wrongIds : [...wrongIds, id],
        });
      },
      next: () => {
        if (index + 1 >= questions.length) finish();
        else update({ ...state, index: index + 1, pickedId: null });
      },
    };
  }, [state, update, onComplete]);

  return { active, start, close };
}
