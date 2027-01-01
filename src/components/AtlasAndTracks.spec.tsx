// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LEARNING_TRACKS, LINES, LINE_MAP, PROG_SYSTEMS, getLineSymbolRefs } from '../data';
import { COMPARISON_CONCEPTS, COMPARISON_LANGUAGES } from '../data/codeComparison';
import { HISTORICAL_ANCESTORS } from '../data/lineage';
import type { UserProgress } from '../types/learning';
import { CodeComparisonPanel } from './CodeComparisonPanel';
import { OtherLanguages } from './OtherLanguages';
import { EvolutionTreePanel } from './EvolutionTreePanel';
import { LanguageAtlasView } from './LanguageAtlasView';
import { LearningTracksView } from './LearningTracksView';

afterEach(cleanup);

describe('演化總覽館', () => {
  const setup = (tab: 'spectrum' | 'lineage' | 'domain-formal' | 'compare') => {
    const props = { onTopicChange: vi.fn(), onTabChange: vi.fn(), onBackToHub: vi.fn(), onSelectLine: vi.fn() };
    render(<LanguageAtlasView tab={tab} {...props} />);
    return props;
  };

  it('標出目前分頁，切換與返回交給上層處理', () => {
    const props = setup('spectrum');
    const nav = within(screen.getByRole('navigation'));
    const current = nav.getAllByRole('button').filter((b) => b.getAttribute('aria-current'));
    expect(current.map((b) => b.textContent)).toEqual(['非形式 ↔ 形式演化光譜']);
    fireEvent.click(nav.getByText('跨語言對照表'));
    expect(props.onTabChange).toHaveBeenCalledWith('compare');
    fireEvent.click(screen.getByText('返回車站'));
    expect(props.onBackToHub).toHaveBeenCalled();
  });

  it('光譜列出的路線數與實際相符', () => {
    setup('spectrum');
    const count = (id: string) => LINES.filter((l) => l.platformId === id).length;
    expect(screen.getByText(`★ 已上線（5番線 ${count('semiformal')} 條路線）`)).toBeTruthy();
    expect(screen.getByText(`★ 已上線（6番線 ${count('conlang')} 條路線）`)).toBeTruthy();
  });

  it('4 番線盤點列出每一條標記路線，點了進入教室', () => {
    const { onSelectLine } = setup('domain-formal');
    for (const line of LINES.filter((l) => l.platformId === 'markup')) {
      fireEvent.click(screen.getByText(line.name).closest('button')!);
      expect(onSelectLine).toHaveBeenLastCalledWith(line.id);
    }
  });
});

describe('演化譜系樹', () => {
  it('點里程碑顯示內容，再點一次或按收合會關閉；後代教室都能進入', () => {
    const onSelectLine = vi.fn();
    render(<EvolutionTreePanel onSelectLine={onSelectLine} />);
    for (const ancestor of HISTORICAL_ANCESTORS.slice(1)) {
      fireEvent.click(screen.getByText(ancestor.name, { selector: 'button span' }));
      expect(screen.getByText(ancestor.motive)).toBeTruthy();
      const links = within(screen.getByText('直達後代教室：').parentElement!).getAllByRole('button');
      expect(links).toHaveLength(ancestor.descendantLineIds.length);
      links.forEach((link, i) => {
        fireEvent.click(link);
        expect(onSelectLine).toHaveBeenLastCalledWith(ancestor.descendantLineIds[i]);
      });
    }
    const last = HISTORICAL_ANCESTORS.at(-1)!;
    fireEvent.click(screen.getByLabelText('收合'));
    expect(screen.queryByText(last.motive)).toBeNull();
  });

  it('七大系統涵蓋每一條有系統的程式線', () => {
    const onSelectLine = vi.fn();
    render(<EvolutionTreePanel onSelectLine={onSelectLine} />);
    for (const system of PROG_SYSTEMS) expect(screen.getByText(system.name)).toBeTruthy();
    for (const line of LINES.filter((l) => l.progSystemId)) {
      fireEvent.click(screen.getByText(line.name));
      expect(onSelectLine).toHaveBeenLastCalledWith(line.id);
    }
  });
});

describe('跨語言對照表', () => {
  const cards = () => screen.queryAllByRole('article');

  it('切換主題時換成該主題的說明與程式碼', () => {
    const onTopicChange = vi.fn();
    const panel = (topic?: string) => (
      <CodeComparisonPanel topic={topic} onTopicChange={onTopicChange} onSelectLine={vi.fn()} />
    );
    const { rerender } = render(panel('不存在的主題'));
    expect(document.body.textContent).toContain(COMPARISON_CONCEPTS[0].note);
    for (const concept of COMPARISON_CONCEPTS) {
      fireEvent.click(screen.getByRole('button', { name: concept.title }));
      expect(onTopicChange).toHaveBeenLastCalledWith(concept.id);
      rerender(panel(concept.id));
      expect(document.body.textContent).toContain(concept.note);
      expect(cards()[0].querySelector('code')!.textContent).toBe(concept.code.python);
    }
  });

  it('可增減語言、全部顯示與恢復預設；全部取消時提示', () => {
    const onSelectLine = vi.fn();
    render(<CodeComparisonPanel onTopicChange={vi.fn()} onSelectLine={onSelectLine} />);
    const initial = cards().length;
    fireEvent.click(screen.getByText('全部顯示'));
    expect(cards()).toHaveLength(COMPARISON_LANGUAGES.length);
    COMPARISON_LANGUAGES.forEach((language, i) => {
      fireEvent.click(within(cards()[i]).getByText('進入教室'));
      expect(onSelectLine).toHaveBeenLastCalledWith(language.lineId);
    });
    for (const language of COMPARISON_LANGUAGES) {
      fireEvent.click(screen.getByRole('button', { name: language.label }));
    }
    expect(cards()).toHaveLength(0);
    expect(screen.getByText('請至少選一種語言。')).toBeTruthy();
    fireEvent.click(screen.getByText('全部顯示'));
    fireEvent.click(screen.getByText('恢復預設'));
    expect(cards()).toHaveLength(initial);
  });

  it('符號視窗列出其他語言的寫法，不含自己的語言，並連到同一個主題', () => {
    render(<OtherLanguages topic="lambda" lineId="python" />);
    const concept = COMPARISON_CONCEPTS.find((c) => c.id === 'lambda')!;
    const buttons = screen.getAllByRole('button');
    expect(buttons.map((b) => b.textContent)).not.toContain('Python');
    expect(buttons).toHaveLength(COMPARISON_LANGUAGES.length - 1);
    fireEvent.click(screen.getByRole('button', { name: 'Haskell' }));
    expect(document.querySelector('code')!.textContent).toBe(concept.code.haskell);
    expect(screen.getByRole('link').getAttribute('href')).toBe('#/atlas/compare/lambda');
  });
});

describe('學習路徑', () => {
  const setup = (masteredIds: string[]) => {
    const onSelectLine = vi.fn();
    render(
      <LearningTracksView
        progress={{ masteredIds, memorizedIds: [] as string[] } as UserProgress}
        onBackToHub={vi.fn()}
        onSelectLine={onSelectLine}
      />,
    );
    return { onSelectLine, cards: screen.getAllByRole('article') };
  };

  it('沒有進度時，每條路徑都從第 1 站開始', () => {
    const { cards, onSelectLine } = setup([]);
    expect(cards).toHaveLength(LEARNING_TRACKS.length);
    LEARNING_TRACKS.forEach((track, i) => {
      fireEvent.click(within(cards[i]).getByText('從第 1 站開始'));
      expect(onSelectLine).toHaveBeenLastCalledWith(track.lineIds[0]);
    });
  });

  it('第 1 站學完後，建議第 2 站並更新進度', () => {
    const [track] = LEARNING_TRACKS;
    const done = getLineSymbolRefs(track.lineIds[0]).map((s) => s.id);
    const total = track.lineIds.reduce((n, id) => n + getLineSymbolRefs(id).length, 0);
    const { cards, onSelectLine } = setup(done);
    const card = within(cards[0]);
    expect(card.getByText(`${done.length} / ${total} 符號`)).toBeTruthy();
    fireEvent.click(card.getByText('繼續建議下一站'));
    expect(onSelectLine).toHaveBeenLastCalledWith(track.lineIds[1]);
    fireEvent.click(card.getByText(LINE_MAP[track.lineIds[0]].name));
    expect(onSelectLine).toHaveBeenLastCalledWith(track.lineIds[0]);
  });
});
