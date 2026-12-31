// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Suspense } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ALL_SYMBOLS } from '../data/all';
import { CODE_EXERCISES } from '../data/codeExercises';
import { FORMULA_EXERCISES } from '../data/formulaExercises';
import { LINE_MAP } from '../data/lines';
import type { UserProgress } from '../types/learning';
import { NotationText } from './NotationText';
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

  it('沒有實戰題的路線不顯示這個模式', async () => {
    await openQuiz('prog-universal');
    expect(screen.queryByText('預測輸出與填空')).toBeNull();
    expect(screen.queryByText('判讀結果與填空')).toBeNull();
    expect(screen.queryByText('求值與填空')).toBeNull();
  });
});

describe('語法實戰模式', () => {
  it('標記語言路線顯示對應的說法與題目', async () => {
    await openQuiz('css');
    expect(screen.queryByText('預測輸出與填空')).toBeNull();
    fireEvent.click(screen.getByText('判讀結果與填空'));
    expect(screen.getByText(/^(判讀結果|填空)/)).toBeTruthy();
    expect(document.querySelector('pre')).toBeTruthy();
  });
});

describe('判讀實戰模式', () => {
  it('專門記號與人工語言路線都有題目', async () => {
    await openQuiz('morse');
    fireEvent.click(screen.getByText('讀記號與填空'));
    expect(document.querySelector('pre')).toBeTruthy();
    cleanup();
    await openQuiz('esperanto');
    fireEvent.click(screen.getByText('讀句子與填空'));
    expect(document.querySelector('pre')).toBeTruthy();
  });
});

describe('簡譜選項的報讀', () => {
  it('只差加點或底線的選項，報讀文字各不相同', () => {
    const spoken = ['1̇', '1̣', '1̲', '1 –'].map((value) => {
      const { container } = render(<NotationText value={value} spoken />);
      return container.textContent;
    });
    expect(new Set(spoken).size).toBe(4);
  });
});

describe('演算實戰模式', () => {
  it('選對與選錯分別記到題目對應的符號，填空題作答後顯示答案', async () => {
    const onCompleteQuiz = await openQuiz('fol');
    fireEvent.click(screen.getByText('求值與填空'));
    // 選項另附純文字（.sr-only），用它比對
    const option = (tex: string) => screen.queryByText(tex, { selector: 'button .sr-only' });
    const exercises = FORMULA_EXERCISES.filter((e) => e.symbolId.startsWith('fol-'));
    const right: string[] = [];
    let wrong = '';
    for (let i = 0; i < exercises.length; i++) {
      const e = exercises.find((x) => [x.answer, ...x.wrong].every(option));
      if (!e) throw new Error('找不到題目');
      fireEvent.click(option(i === 0 ? e.wrong[0] : e.answer)!.closest('button')!);
      expect(screen.getByText(e.why)).toBeTruthy();
      if (e.kind === 'blank') expect(document.body.innerHTML).toContain(`\\boxed{${e.answer}}`);
      if (i === 0) wrong = e.symbolId;
      else right.push(e.symbolId);
      fireEvent.click(screen.getByText(/下一題|查看結算/));
    }
    expect(onCompleteQuiz).toHaveBeenCalledWith(right, [wrong], false);
  });
});
