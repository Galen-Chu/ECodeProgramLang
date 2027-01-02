import { useCallback, useEffect, useRef, useState } from 'react';
import { decodeLetter, keyingLimits } from '../utils/morse';

export interface SentLetter {
  code: string;
  letter: string | null;
}

/** 把按住與停頓的時間判讀成點劃和字母 */
export function useMorseKeyer(wpm: number, onLetter: (letters: SentLetter[]) => void) {
  const pressedAt = useRef<number | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const code = useRef('');
  const letters = useRef<SentLetter[]>([]);
  const [view, setView] = useState<{ code: string; letters: SentLetter[] }>({ code: '', letters: [] });

  const show = () => setView({ code: code.current, letters: letters.current });

  const reset = useCallback(() => {
    window.clearTimeout(timer.current);
    pressedAt.current = null;
    code.current = '';
    letters.current = [];
    setView({ code: '', letters: [] });
  }, []);

  const endLetter = () => {
    window.clearTimeout(timer.current);
    if (!code.current) return;
    letters.current = [...letters.current, { code: code.current, letter: decodeLetter(code.current) }];
    code.current = '';
    show();
    onLetter(letters.current);
  };

  const addMark = (mark: '·' | '—') => {
    window.clearTimeout(timer.current);
    code.current += mark;
    show();
  };

  const press = () => {
    window.clearTimeout(timer.current);
    pressedAt.current = performance.now();
  };

  /** 回傳是否真的放開了電鍵；沒有按住時不會有作用 */
  const release = () => {
    if (pressedAt.current === null) return false;
    const held = performance.now() - pressedAt.current;
    pressedAt.current = null;
    const limits = keyingLimits(wpm);
    addMark(held < limits.dash ? '·' : '—');
    timer.current = window.setTimeout(endLetter, limits.letterEnd);
    return true;
  };

  useEffect(() => () => window.clearTimeout(timer.current), []);

  return { ...view, press, release, addMark, endLetter, reset };
}
