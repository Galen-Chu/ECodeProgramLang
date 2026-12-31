// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Suspense } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ALL_SYMBOLS } from '../data/all';
import { CODE_EXERCISES } from '../data/codeExercises';
import { LINE_MAP } from '../data/lines';
import type { UserProgress } from '../types/learning';
import { QuizView } from './QuizView';

afterEach(cleanup);

async function openQuiz(lineId: string) {
  const onCompleteQuiz = vi.fn();
  const progress = { mistakeIds: [] as string[] } as UserProgress;
  await act(async () => {
    render(
      <Suspense fallback="載入中">
        <QuizView
          line={LINE_MAP[lineId]}
          symbols={ALL_SYMBOLS.filter((s) => s.lineId === lineId)}
          progress={progress}
          onCompleteQuiz={onCompleteQuiz}
        />
      </Suspense>
    );
  });
  await screen.findByText(/選擇測驗難度範圍/);
  return onCompleteQuiz;
}

describe('程式實戰模式', () => {
  it('選對與選錯分別記到題目對應的符號', async () => {
    const onCompleteQuiz = await openQuiz('python');
    fireEvent.click(screen.getByText('預測輸出與填空'));
    const exercises = CODE_EXERCISES.filter((e) => e.symbolId.startsWith('python-'));
    const right: string[] = [];
    let wrong = '';
    for (let i = 0; i < exercises.length; i++) {
      const code = document.querySelector('pre')?.textContent ?? '';
      const e = exercises.find((x) => code.startsWith(x.code.split('▢')[0]));
      if (!e) throw new Error(`找不到題目：${code}`);
      const pick = i === 0 ? e.wrong[0] : e.answer;
      const button = screen.getAllByRole('button').find((b) => b.textContent === pick);
      fireEvent.click(button!);
      expect(screen.getByText(e.why)).toBeTruthy();
      if (i === 0) wrong = e.symbolId;
      else right.push(e.symbolId);
      fireEvent.click(screen.getByText(/下一題|查看結算/));
    }
    expect(onCompleteQuiz).toHaveBeenCalledWith(right, [wrong], false);
  });

  it('沒有程式題的路線不顯示這個模式', async () => {
    await openQuiz('fol');
    expect(screen.queryByText('預測輸出與填空')).toBeNull();
  });
});
