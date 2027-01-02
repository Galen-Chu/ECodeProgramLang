/** 國際摩斯電碼的字母與數字；點劃字元與課程內容相同（· 與 —） */
export const MORSE: Record<string, string> = {
  A: '·—', B: '—···', C: '—·—·', D: '—··', E: '·', F: '··—·', G: '——·', H: '····', I: '··',
  J: '·———', K: '—·—', L: '·—··', M: '——', N: '—·', O: '———', P: '·——·', Q: '——·—', R: '·—·',
  S: '···', T: '—', U: '··—', V: '···—', W: '·——', X: '—··—', Y: '—·——', Z: '——··',
  '1': '·————', '2': '··———', '3': '···——', '4': '····—', '5': '·····',
  '6': '—····', '7': '——···', '8': '———··', '9': '————·', '0': '—————',
};

const LETTER_OF = new Map(Object.entries(MORSE).map(([letter, code]) => [code, letter]));

/** 字內、字母間的停頓，以及長音，都以「一個短音」為單位 */
const DASH = 3;
const LETTER_GAP = 3;

export const WPM_OPTIONS = [5, 8, 13, 20] as const;
export type Wpm = (typeof WPM_OPTIONS)[number];

export const PRACTICE_SETS = {
  basic: { label: '入門 8 字', items: [...'ETANIMSO'] },
  letters: { label: '全部字母', items: [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'] },
  digits: { label: '數字', items: [...'0123456789'] },
  words: {
    label: '短字與簡語',
    items: ['CQ', 'DE', 'QTH', 'QRZ', 'QSL', 'RST', '73', '599', 'TEA', 'TEN', 'MAN', 'TEST', 'RADIO', 'PARIS'],
  },
} as const;
export type PracticeSetId = keyof typeof PRACTICE_SETS;

export function pickItem(set: PracticeSetId, avoid?: string): string {
  const pool = PRACTICE_SETS[set].items.filter((item) => item !== avoid);
  return pool[Math.floor(Math.random() * pool.length)];
}

/** 每個字母之間以空白分開 */
export function encodeMorse(text: string): string {
  return [...text].map((c) => MORSE[c] ?? '').filter(Boolean).join(' ');
}

/** 不是任何字母或數字時回傳 null */
export function decodeLetter(code: string): string | null {
  return LETTER_OF.get(code) ?? null;
}

/** 以 PARIS（50 單位）為標準字：每分鐘 w 個字時，一單位是 1200 / w 毫秒 */
export function unitMs(wpm: number): number {
  return 1200 / wpm;
}

/** 發報的判讀標準（毫秒）：短音 1 單位、長音 3 單位，取中間的 2 單位為界 */
export function keyingLimits(wpm: number): { dash: number; letterEnd: number } {
  return { dash: 2 * unitMs(wpm), letterEnd: LETTER_GAP * unitMs(wpm) };
}

export interface Tone {
  /** 距離開頭的毫秒數 */
  start: number;
  duration: number;
}

/** 依標準間隔排出每個音的起點與長度 */
export function toneTimeline(text: string, wpm: number): { tones: Tone[]; total: number } {
  const unit = unitMs(wpm);
  const tones: Tone[] = [];
  let at = 0;
  for (const code of encodeMorse(text).split(' ')) {
    for (const mark of code) {
      const units = mark === '—' ? DASH : 1;
      tones.push({ start: at * unit, duration: units * unit });
      at += units + 1;
    }
    at += LETTER_GAP - 1;
  }
  const last = tones.at(-1);
  return { tones, total: last ? last.start + last.duration : 0 };
}

/** 抄收的答案：全形、小寫與空白都接受 */
export function normalizeCopy(input: string): string {
  return input.normalize('NFKC').replace(/\s+/g, '').toUpperCase();
}
