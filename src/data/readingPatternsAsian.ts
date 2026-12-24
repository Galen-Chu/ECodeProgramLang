import type { ReadingPattern } from '../types/learning';

export const ASIAN_READING_PATTERNS: ReadingPattern[] = [
  {
    id: 'jianpu-pattern-song',
    lineId: 'jianpu',
    level: 'L1',
    category: '簡譜判讀',
    title: '簡譜一行判讀：小星星的開頭',
    expr: '1 = C　4/4　| 1 1 5̲ 5̲ | 6 6 5 – |',
    renderMode: 'code',
    readingZh: 'C 大調、四四拍：do do sol sol、la la sol（二拍）——人人會唱的第一句。',
    tokens: [
      { part: '1 = C', role: '調號', meaning: '主音定在 C——整份譜的座標原點' },
      { part: '4/4', role: '拍號', meaning: '每小節四拍、以四分音符為一拍' },
      { part: '| … |', role: '小節線', meaning: '小節的邊界，兩小節共八拍' },
      { part: '5̲ 5̲', role: '減時值', meaning: '底線切半：兩個半拍 sol' },
      { part: '5 –', role: '長音', meaning: 'sol 唱兩拍（本音一拍＋延線一拍）' },
    ],
    tip: '簡譜把音高（數字＋點）、時值（線）、休止（0）、調（1=）全部拆成獨立頻道——每個記號只管一件事，組合即成譜。這是「正交設計」在記譜法上的完美示範。',
  },
  {
    id: 'xiangqi-pattern-game',
    lineId: 'xiangqi',
    level: 'L2',
    category: '棋譜判讀',
    title: '象棋開局判讀：中炮過河車對屏風馬',
    expr: '1. 炮二平五　馬8進7　2. 馬二進三　車9平8　3. 車一平二',
    renderMode: 'code',
    readingZh: '紅架中炮、跳正馬、出直車；黑屏風馬、出貼身車——教科書級開局對話。',
    tokens: [
      { part: '炮二平五', role: '紅第 1 著', meaning: '紅方二線炮平移到中線（當頭炮），直攻黑方中卒' },
      { part: '馬8進7', role: '黑第 1 著', meaning: '黑 8 線馬斜進到 7 線（屏風馬），鞏固中防' },
      { part: '馬二進三', role: '紅第 2 著', meaning: '紅二線馬進到三線，開出車路兼護中兵' },
      { part: '車9平8', role: '黑第 2 著', meaning: '黑 9 線車平到 8 線，直面紅方即將出動的車' },
      { part: '車一平二', role: '紅第 3 著', meaning: '紅一線車平到二線（直車），與黑車隔線對峙' },
    ],
    tip: '每著的資訊結構＝端點（字元系統區分紅黑）＋棋子＋起線＋動詞＋訖點。對照西洋棋 SAN（1. e4 e6 2. d4 d5）——象棋記譜多了「起點」，因為同名子可能有多個且走法依環境而變。',
  },
];
