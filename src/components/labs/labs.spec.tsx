// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { Suspense } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ALL_SYMBOLS } from '../../data/all';
import { ConfusableDuelLab } from './ConfusableDuelLab';
import { RegexTesterLab } from './RegexTesterLab';
import { TruthTableLab } from './TruthTableLab';
import { TypingLab } from './TypingLab';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const button = (name: string | RegExp) => screen.getByRole('button', { name });
const type = (el: HTMLElement, value: string) => fireEvent.change(el, { target: { value } });

describe('真值表', () => {
  const formula = () => screen.getByPlaceholderText(/例如/) as HTMLInputElement;
  const rows = () => within(screen.getByRole('table')).getAllByRole('row').slice(1);

  it.each([
    ['笛摩根定律', /恆真式（/, 4],
    ['逆否命題', /恆真式（/, 4],
    ['肯定前件（Modus Ponens）', /恆真式（/, 4],
    ['互斥或展開', /恆真式（/, 4],
    ['歸謬矛盾式', /矛盾式（/, 2],
    ['三段論傳遞律', /恆真式（/, 8],
    ['皮爾士定律 (Peirce)', /恆真式（/, 4],
  ])('範例「%s」的判定與說明一致', (label, verdict, count) => {
    render(<TruthTableLab />);
    fireEvent.click(screen.getByText(label));
    expect(screen.getByText(verdict)).toBeTruthy();
    expect(rows()).toHaveLength(count);
  });

  it('用按鍵組出公式，逐列算出結果', () => {
    render(<TruthTableLab />);
    fireEvent.click(button('清空'));
    for (const key of ['P', '→', 'Q']) fireEvent.click(button(key));
    expect(formula().value).toBe('P → Q');
    expect(screen.getByText('3 / 4 個模型為真（可滿足）')).toBeTruthy();
    const cells = rows().map((r) => within(r).getAllByRole('cell').map((c) => c.textContent).join(''));
    expect(cells.sort()).toEqual(['FFT', 'FTT', 'TFF', 'TTT']);
  });

  it('公式不完整時顯示錯誤，不顯示表格；改好就恢復', () => {
    render(<TruthTableLab />);
    type(formula(), 'P ∧');
    expect(screen.queryByRole('table')).toBeNull();
    type(formula(), 'P & !P');
    expect(screen.getByText(/矛盾式（/)).toBeTruthy();
  });
});

describe('Regex 測試器', () => {
  const pattern = () => screen.getByLabelText('正規表達式');
  const sample = () => screen.getByLabelText('測試文字');
  const marks = () => [...document.querySelectorAll('mark')].map((m) => m.textContent);

  it.each([
    ['日期擷取', ['2026-12-20', '2027-01-15']],
    ['金額正向先行斷言', ['120', '85', '205']],
    ['每行強密碼檢查', ['StrongPass2026', 'GoodKey99!']],
    ['URL 網址匹配', ['https://jh-learn.web.app/nippon/', 'http://localhost:5173']],
    ['非貪婪 HTML 標籤', ['<b>邏輯</b>', '<em>數學</em>']],
  ])('範例「%s」標出預期的文字', (label, expected) => {
    render(<RegexTesterLab />);
    fireEvent.click(button(new RegExp(label)));
    expect(marks()).toEqual(expected);
  });

  it('列出捕獲群組；關掉 g 只剩第一個', () => {
    render(<RegexTesterLab />);
    type(pattern(), '(\\w)(\\d)?');
    type(sample(), 'a1 b');
    expect(screen.getByText('共匹配 2 處')).toBeTruthy();
    expect(screen.getAllByText(/^\$1:/).map((e) => e.textContent)).toEqual(['$1: a', '$1: b']);
    expect(screen.getAllByText(/^\$2:/).map((e) => e.textContent)).toEqual(['$2: 1', '$2: ']);
    fireEvent.click(button('g 全域'));
    expect(screen.getByText('共匹配 1 處')).toBeTruthy();
  });

  it('空匹配不會卡住，原文完整保留', () => {
    render(<RegexTesterLab />);
    type(pattern(), 'x*');
    type(sample(), 'axb');
    expect(screen.getByText('共匹配 4 處')).toBeTruthy();
    expect(marks()).toEqual(['x']);
    expect(document.querySelector('mark')!.parentElement!.textContent).toBe('axb');
  });

  it('語法錯誤時顯示訊息，不顯示匹配', () => {
    render(<RegexTesterLab />);
    type(pattern(), '(');
    expect(screen.getByText('語法錯誤')).toBeTruthy();
    expect(marks()).toEqual([]);
  });

  it('改動範例的表達式後，不再顯示範例的說明', () => {
    render(<RegexTesterLab />);
    const note = /三個括號分別建立捕獲群組/;
    type(pattern(), 'a');
    expect(screen.queryByText(note)).toBeNull();
    fireEvent.click(button(/日期擷取/));
    expect(screen.getByText(note)).toBeTruthy();
    fireEvent.click(button(/1次以上/));
    expect(screen.queryByText(note)).toBeNull();
  });
});

describe('易混淆對決', () => {
  const options = () => [...document.querySelectorAll<HTMLButtonElement>('.grid > button')];
  const next = () => button(/下一組對決|查看總結/);

  async function open(lineId?: string) {
    const onEarnXp = vi.fn();
    await act(async () => {
      render(
        <Suspense fallback="載入中">
          <ConfusableDuelLab lineId={lineId} onEarnXp={onEarnXp} />
        </Suspense>,
      );
    });
    await screen.findByText(/第 1 \/ \d+ 題/, {}, { timeout: 10_000 });
    return onEarnXp;
  }

  it.each([undefined, 'rattle', 'fol'])('答錯不計分並標出正解，答完回報經驗值，再戰會歸零（%s）', async (lineId) => {
    const onEarnXp = await open(lineId);
    const total = Number(screen.getByText(/第 1 \/ \d+ 題/).textContent!.match(/\/ (\d+)/)![1]);
    let score = 0;
    for (let i = 0; i < total; i++) {
      expect(options()).toHaveLength(4);
      fireEvent.click(options()[0]);
      const right = screen.queryByText(/精準識破/) !== null;
      if (right) score++;
      expect(options().every((b) => b.disabled)).toBe(true);
      expect(document.activeElement).toBe(next());
      const green = options().filter((b) => b.className.includes('border-emerald-500'));
      expect(green).toHaveLength(1);
      expect(green[0] === options()[0]).toBe(right);
      expect(screen.getByText(new RegExp(`已識破 ${score} 題`))).toBeTruthy();
      expect(onEarnXp).not.toHaveBeenCalled();
      fireEvent.click(next());
    }
    expect(onEarnXp.mock.calls).toEqual([[score * 15]]);
    fireEvent.click(button(/換一輪題目再戰/));
    expect(screen.getByText(/第 1 \/ \d+ 題・已識破 0 題/)).toBeTruthy();
  });
});

describe('打字練習', () => {
  async function open() {
    const onEarnXp = vi.fn();
    await act(async () => {
      render(
        <Suspense fallback="載入中">
          <TypingLab onEarnXp={onEarnXp} />
        </Suspense>,
      );
    });
    await screen.findByRole('button', { name: '檢查' }, { timeout: 10_000 });
    return onEarnXp;
  }
  const input = () => screen.getByLabelText(/答案輸入框/);
  const current = () => {
    const name = screen.getByRole('heading', { level: 3 });
    const summary = name.nextElementSibling!.textContent;
    return ALL_SYMBOLS.find((s) => s.nameZh === name.textContent && s.summary === summary)!;
  };
  const answer = (text: string) => {
    type(input(), text);
    fireEvent.click(button('檢查'));
  };

  it('答對得 3 XP 且不能重複領；答錯中斷連對', async () => {
    const onEarnXp = await open();
    answer(`  ${current().symbol} `);
    expect(screen.getByText('答對了！')).toBeTruthy();
    fireEvent.click(button('檢查'));
    expect(onEarnXp.mock.calls).toEqual([[3]]);
    expect(screen.getByText('連對 1')).toBeTruthy();
    const before = current().id;
    fireEvent.click(button('下一題'));
    expect(current().id).not.toBe(before);
    answer('絕對不是答案');
    expect(screen.getByText('連對 0')).toBeTruthy();
    expect(screen.getByText(/命中率 50%（1\/2）/)).toBeTruthy();
    expect(onEarnXp).toHaveBeenCalledTimes(1);
  });

  it('偷看答案後，這一題完全不計分', async () => {
    const onEarnXp = await open();
    fireEvent.click(button('偷看答案'));
    expect(screen.getByText('答案：')).toBeTruthy();
    answer(current().symbol);
    expect(screen.getByText('答對了！')).toBeTruthy();
    expect(onEarnXp).not.toHaveBeenCalled();
    expect(screen.getByText('連對 0')).toBeTruthy();
    expect(screen.getByText(/（0\/0）/)).toBeTruthy();
  });

  it('LaTeX 模式只出有 LaTeX 的符號，答案可加上錢字號', async () => {
    const onEarnXp = await open();
    fireEvent.click(button('打 LaTeX 指令'));
    const { latex } = current();
    expect(latex).toBeTruthy();
    answer(`$${latex}$`);
    expect(screen.getByText('答對了！')).toBeTruthy();
    expect(onEarnXp.mock.calls).toEqual([[3]]);
  });
});
