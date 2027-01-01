import { describe, expect, it } from 'vitest';
import { parseHash, routeToHash, type AppRoute, type AppView } from './routes';

const views: AppView[] = [
  { type: 'hub' },
  { type: 'tracks' },
  { type: 'progress' },
  { type: 'review' },
  { type: 'atlas', tab: 'compare' },
  { type: 'atlas', tab: 'compare', topic: 'lambda' },
  { type: 'labs', tab: 'typing' },
  { type: 'line', lineId: 'chess-notation', tab: 'home' },
  { type: 'line', lineId: 'python', tab: 'quiz' },
];

describe('網址與畫面', () => {
  it('每種畫面轉成網址再讀回來都相同，開著符號詳情時也是', () => {
    for (const view of views) {
      for (const symbolId of [null, 'python-slice']) {
        const route: AppRoute = { view, symbolId };
        expect(parseHash(routeToHash(route))).toEqual(route);
      }
    }
  });

  it('舊網址照常可用', () => {
    expect(parseHash('').view).toEqual({ type: 'hub' });
    expect(parseHash('#/').view).toEqual({ type: 'hub' });
    expect(parseHash('#/line/fol').view).toEqual({ type: 'line', lineId: 'fol', tab: 'home' });
    expect(parseHash('#/atlas').view).toEqual({ type: 'atlas', tab: 'spectrum' });
  });

  it('不認識的頁面回首頁，不認識的分頁回第一個分頁', () => {
    expect(parseHash('#/nope').view).toEqual({ type: 'hub' });
    expect(parseHash('#/line').view).toEqual({ type: 'hub' });
    expect(parseHash('#/line/fol/nope').view).toEqual({ type: 'line', lineId: 'fol', tab: 'home' });
    expect(parseHash('#/labs/toString').view).toEqual({ type: 'labs', tab: 'truth-table' });
  });
});
