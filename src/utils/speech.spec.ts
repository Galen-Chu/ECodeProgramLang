// @vitest-environment happy-dom
import { afterEach, expect, it, vi } from 'vitest';
import { speakSymbolReading } from './speech';

afterEach(() => vi.unstubAllGlobals());

it('先念中文再念英文，只念第一種讀法，並中斷上一次朗讀', () => {
  const speech = { cancel: vi.fn(), speak: vi.fn() };
  vi.stubGlobal('speechSynthesis', speech);
  vi.stubGlobal(
    'SpeechSynthesisUtterance',
    class {
      lang = '';
      text: string;
      constructor(text: string) {
        this.text = text;
      }
    },
  );
  speakSymbolReading('對所有（全稱量詞）、任意', 'for all / for every');
  expect(speech.cancel).toHaveBeenCalledOnce();
  expect(speech.speak.mock.calls.map(([u]) => [u.lang, u.text])).toEqual([
    ['zh-TW', '對所有'],
    ['en-US', 'for all'],
  ]);
});

it('朗讀失敗時不影響操作', () => {
  vi.stubGlobal('speechSynthesis', {
    cancel: () => {
      throw new Error('blocked');
    },
  });
  expect(() => speakSymbolReading('且', 'and')).not.toThrow();
});
