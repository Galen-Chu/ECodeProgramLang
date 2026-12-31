// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { ALL_SYMBOLS } from '../data/all';
import type { UserProgress } from '../types/learning';
import { ReviewView } from './ReviewView';

afterEach(cleanup);

function setup(ids: string[]) {
  const onCompleteQuiz = vi.fn();
  const review = Object.fromEntries(ids.map((id) => [id, { interval: 1, due: '2020-01-01' }]));
  render(
    <ReviewView
      progress={{ review } as unknown as UserProgress}
      onBackToHub={() => {}}
      onCompleteQuiz={onCompleteQuiz}
    />,
  );
  return onCompleteQuiz;
}

it('沒有到期的符號時說明原因；已不存在的符號不計入', () => {
  setup(['no-longer-here']);
  expect(screen.getByText('今天沒有到期的符號')).toBeTruthy();
});

it('一輪十題、混合不同路線，每個到期符號只考一次', async () => {
  const ids = ['python', 'fol', 'tex', 'morse'].flatMap((line) =>
    ALL_SYMBOLS.filter((s) => s.lineId === line).slice(0, 3).map((s) => s.id),
  );
  const onCompleteQuiz = setup(ids);
  fireEvent.click(await screen.findByText('開始複習（10 題）'));
  for (let i = 0; i < 10; i++) {
    act(() => void fireEvent.keyDown(window, { key: '1' }));
    fireEvent.click(screen.getByText(/下一題|查看結算/));
  }
  const [right, wrong] = onCompleteQuiz.mock.calls[0];
  expect([...right, ...wrong].sort()).toEqual(ids.slice(0, 10).sort());
  expect(screen.getByText('繼續複習（還有 12 個）')).toBeTruthy();
});
