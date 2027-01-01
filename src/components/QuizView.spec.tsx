// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Suspense } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ALL_SYMBOLS, CODE_EXERCISES, FORMULA_EXERCISES } from '../data/all';
import { LINE_MAP } from '../data/lines';
import { BLANK, type FormulaExercise, type UserProgress } from '../types/learning';
import { PRACTICE_ROUND, pickRound } from '../utils/quizQuestions';
import { NotationText } from './NotationText';
import { QuizView } from './QuizView';
import { SymbolDisplay } from './SymbolDisplay';

afterEach(cleanup);

async function openQuiz(lineId: string, atSetup = true, progressOverrides: Partial<UserProgress> = {}) {
  const onCompleteQuiz = vi.fn();
  const progress = {
    masteredIds: [] as string[],
    mistakeIds: [] as string[],
    ...progressOverrides,
  } as UserProgress;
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
  await screen.findByText(atSetup ? /選擇測驗難度範圍/ : /第 \d+ \/ \d+ 題/);
  return onCompleteQuiz;
}

describe('程式實戰模式', () => {
  it('選對與選錯分別記到題目對應的符號', async () => {
    const onCompleteQuiz = await openQuiz('python');
    fireEvent.click(screen.getByText('預測輸出與填空'));
    const exercises = CODE_EXERCISES.filter((e) => e.symbolId.startsWith('python-'));
    const right: string[] = [];
    let wrong = '';
    for (let i = 0; i < PRACTICE_ROUND; i++) {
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

  it.each(['prog-universal', 'rattle'])('%s 只顯示程式實戰，不顯示其他說法', async (lineId) => {
    await openQuiz(lineId);
    expect(screen.getByText('預測輸出與填空')).toBeTruthy();
    expect(screen.queryByText('判讀結果與填空')).toBeNull();
    expect(screen.queryByText('求值與填空')).toBeNull();
  });
});

describe('測驗流程', () => {
  const start = () => fireEvent.click(screen.getByText('看符號 → 選名稱與意義'));
  const options = () => screen.getAllByRole('button').filter((b) => b.dataset.key);

  it('離開再回來，接續同一題；一題都沒答就結束，回到選擇畫面', async () => {
    const onCompleteQuiz = await openQuiz('morse');
    start();
    const before = options().map((b) => b.textContent);
    cleanup();
    await openQuiz('morse', false);
    expect(options().map((b) => b.textContent)).toEqual(before);
    fireEvent.click(screen.getByText('提早結束'));
    expect(screen.getByText(/選擇測驗難度範圍/)).toBeTruthy();
    expect(onCompleteQuiz).not.toHaveBeenCalled();
  });

  it('數字鍵作答後焦點移到「下一題」；提早結束只記錄已作答的題目', async () => {
    const onCompleteQuiz = await openQuiz('morse');
    start();
    fireEvent.keyDown(window, { key: '9' });
    fireEvent.keyDown(window, { key: '2', ctrlKey: true });
    expect(screen.queryByText('下一題')).toBeNull();
    fireEvent.keyDown(window, { key: '2' });
    expect(document.activeElement?.textContent).toBe('下一題');
    fireEvent.keyDown(window, { key: '1' });
    fireEvent.click(screen.getByText('提早結束'));
    expect(onCompleteQuiz).toHaveBeenCalledTimes(1);
    const [right, wrong, perfect] = onCompleteQuiz.mock.calls[0];
    expect(right.length + wrong.length).toBe(1);
    expect(perfect).toBe(false);
    fireEvent.click(screen.getByText('切換模式'));
    expect(screen.getByText(/選擇測驗難度範圍/)).toBeTruthy();
  });
});

describe('抽題順序', () => {
  it('沒答過的符號優先，其次是錯題，最後才是答對過的', () => {
    const ids = Array.from({ length: 20 }, (_, i) => `s${i}`);
    const progress = { masteredIds: ids.slice(0, 12), mistakeIds: ids.slice(10, 15) };
    for (let run = 0; run < 20; run++) {
      const picked = pickRound(ids, (id) => id, progress, 12);
      expect(new Set(picked.slice(0, 5))).toEqual(new Set(ids.slice(15)));
      expect(new Set(picked.slice(5, 10))).toEqual(new Set(ids.slice(10, 15)));
      for (const id of picked.slice(10)) expect(ids.slice(0, 10)).toContain(id);
    }
  });

  it('實戰題會抽到唯一還沒答過的符號', async () => {
    const ids = CODE_EXERCISES.filter((e) => e.symbolId.startsWith('python-')).map((e) => e.symbolId);
    const fresh = CODE_EXERCISES.find((e) => e.symbolId === 'python-yield')!;
    await openQuiz('python', true, { masteredIds: ids.filter((id) => id !== fresh.symbolId) });
    fireEvent.click(screen.getByText('預測輸出與填空'));
    const shown: string[] = [];
    for (let i = 0; i < PRACTICE_ROUND; i++) {
      shown.push(document.querySelector('pre')!.textContent!);
      fireEvent.keyDown(window, { key: '1' });
      fireEvent.click(screen.getByText(/下一題|查看結算/));
    }
    expect(shown).toContain(fresh.code);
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
    // 選項另附純文字（.sr-only），用它比對
    const option = (tex: string) => screen.queryByText(tex, { selector: 'button .sr-only' });
    const exercises = FORMULA_EXERCISES.filter((e) => e.symbolId.startsWith('fol-'));
    // 不同題可能有相同的選項，所以題目的式子也要相符
    const isShown = (e: FormulaExercise) => {
      const probe = document.createElement('div');
      const filled = e.kind === 'blank' ? e.expr.replace(BLANK, () => '\\boxed{\\;?\\;}') : e.expr;
      probe.innerHTML = renderToStaticMarkup(
        <SymbolDisplay value={filled} renderMode="katex" size="block" />,
      );
      return (
        [e.answer, ...e.wrong].every(option) &&
        document.body.textContent!.includes(probe.textContent!)
      );
    };
    expect(exercises.length).toBeGreaterThan(PRACTICE_ROUND);
    screen.getByText(/每輪 10 題/);
    fireEvent.click(screen.getByText('求值與填空'));
    const right: string[] = [];
    let wrong = '';
    for (let i = 0; i < PRACTICE_ROUND; i++) {
      const e = exercises.find(isShown);
      if (!e) throw new Error('找不到題目');
      fireEvent.click(option(i === 0 ? e.wrong[0] : e.answer)!.closest('button')!);
      expect(screen.getByText(e.why)).toBeTruthy();
      if (e.kind === 'blank') expect(document.body.innerHTML).toContain(`\\boxed{${e.answer}}`);
      if (i === 0) wrong = e.symbolId;
      else right.push(e.symbolId);
      fireEvent.click(screen.getByText(/下一題|查看結算/));
    }
    expect(right).toHaveLength(PRACTICE_ROUND - 1);
    expect(onCompleteQuiz).toHaveBeenCalledWith(right, [wrong], false);
  });
});
