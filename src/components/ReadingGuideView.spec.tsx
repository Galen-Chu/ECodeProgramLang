// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { READING_PATTERNS } from '../data/all';
import { LINE_MAP } from '../data/lines';
import { LEVEL_META, type UserProgress } from '../types/learning';
import { ReadingGuideView } from './ReadingGuideView';

afterEach(cleanup);

function setup(lineId: string, readPatternIds: string[] = []) {
  const patterns = READING_PATTERNS.filter((p) => p.lineId === lineId);
  const onToggleRead = vi.fn();
  function Host() {
    const [read, setRead] = useState(readPatternIds);
    return (
      <ReadingGuideView
        line={LINE_MAP[lineId]}
        patterns={patterns}
        progress={{ readPatternIds: read } as UserProgress}
        onToggleRead={(id) => {
          onToggleRead(id);
          setRead((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
        }}
      />
    );
  }
  render(<Host />);
  return { patterns, onToggleRead };
}

describe('句型拆解', () => {
  it('列出全部句型，可依級別篩選', () => {
    const { patterns } = setup('python');
    expect(screen.getAllByRole('article')).toHaveLength(patterns.length);
    for (const level of ['L1', 'L2', 'L3'] as const) {
      const expected = patterns.filter((p) => p.level === level);
      const button = screen.queryByRole('button', {
        name: `${LEVEL_META[level].shortLabel} (${expected.length})`,
      });
      if (expected.length === 0) {
        expect(button).toBeNull();
        continue;
      }
      fireEvent.click(button!);
      expect(button!.getAttribute('aria-pressed')).toBe('true');
      expect(screen.getAllByRole('article')).toHaveLength(expected.length);
    }
  });

  it('標記讀過後按鈕改變，再按一次取消', () => {
    const { patterns, onToggleRead } = setup('python');
    const first = () => within(screen.getAllByRole('article')[0]);
    fireEvent.click(first().getByText('標記讀過'));
    expect(onToggleRead).toHaveBeenCalledWith(patterns[0].id);
    fireEvent.click(first().getByText(/已讀通/));
    expect(first().getByText('標記讀過')).toBeTruthy();
  });
});

describe('句型練習', () => {
  const options = () => screen.getAllByRole('button').filter((b) => b.dataset.key);

  /** 目前題目的正確選項；整句題看選項是否為句型的讀法，再用畫面上的式子找出是哪一句 */
  function current(patterns: typeof READING_PATTERNS) {
    const texts = options().map((b) => b.textContent!);
    const isReading = !!screen.queryByText('整句是什麼意思？');
    const pattern = patterns.find((p) =>
      isReading
        ? document.querySelector('.rounded-3xl')!.textContent!.includes(p.expr)
        : p.tokens.some((t) => texts[0] === `${t.role}：${t.meaning}`),
    )!;
    const token = pattern.tokens.find((t) => screen.queryByText(t.part));
    const answer = isReading ? pattern.readingZh : `${token!.role}：${token!.meaning}`;
    return { pattern, answer, texts };
  }

  it('全部答對的句型標記為讀過，答錯的列為再讀一次；已讀過的不會被取消', () => {
    const all = READING_PATTERNS.filter((p) => p.lineId === 'sql');
    const already = all[0].id;
    const { patterns, onToggleRead } = setup('sql', [already]);
    fireEvent.click(screen.getByRole('button', { name: '句型練習' }));
    const total = Number(/\/ (\d+) 題/.exec(document.body.textContent!)![1]);
    let missed = '';
    for (let i = 0; i < total; i++) {
      const { pattern, answer, texts } = current(patterns);
      const wrong = missed === '' && pattern.id !== already;
      if (wrong) missed = pattern.id;
      const pick = wrong ? texts.find((t) => t !== answer)! : answer;
      fireEvent.click(options().find((b) => b.textContent === pick)!);
      expect(screen.getByRole('status').textContent).toContain(wrong ? answer : '答對了');
      expect(screen.getByText(pattern.tip)).toBeTruthy();
      fireEvent.click(screen.getByText(/下一題|查看結算/));
    }
    expect(screen.getByRole('status').textContent).toContain(`答對 ${total - 1} / ${total} 題`);
    expect(screen.getAllByText('再讀一次')).toHaveLength(1);
    expect(onToggleRead.mock.calls.flat().sort()).toEqual(
      patterns.map((p) => p.id).filter((id) => id !== already && id !== missed).sort(),
    );
    fireEvent.click(screen.getByText('回到句型拆解'));
    expect(screen.getAllByRole('article')).toHaveLength(patterns.length);
  });

  it('數字鍵作答後焦點移到「下一題」；中途離開不記錄', () => {
    const { onToggleRead } = setup('fol');
    fireEvent.click(screen.getByRole('button', { name: '句型練習' }));
    act(() => void fireEvent.keyDown(window, { key: '9' }));
    expect(screen.queryByText('下一題')).toBeNull();
    act(() => void fireEvent.keyDown(window, { key: '1' }));
    expect(document.activeElement?.textContent).toBe('下一題');
    fireEvent.click(screen.getByText('離開練習'));
    expect(onToggleRead).not.toHaveBeenCalled();
    expect(screen.getAllByRole('article').length).toBeGreaterThan(0);
  });
});
