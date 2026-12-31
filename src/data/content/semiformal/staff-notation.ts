import type { LineContent } from '../../../types/learning';

// NF01 西洋音樂五線譜與和聲記號線
export const content: LineContent = {
  symbols: [
    {
      id: 'staff-notation-clefs',
      lineId: 'staff-notation',
      symbol: '𝄞 / 𝄢',
      unicode: 'U+1D11E / U+1D122',
      renderMode: 'code',
      nameZh: '高音譜號（G 譜號）與低音譜號（F 譜號）',
      nameEn: 'Treble (G) Clef & Bass (F) Clef',
      spokenZh: '高音譜號錨定第二線為 G4；低音譜號兩點夾住第四線為 F3',
      spokenEn: 'treble clef / bass clef',
      level: 'L1',
      category: '五線譜音高系統',
      summary: '譜號像座標原點：沒有譜號，五條線只是空線；放上 𝄞 或 𝄢 後，每條線與間才獲得精確音高。',
      explanation:
        '高音譜號 𝄞 源自古花體字母 G（捲心正圍繞第二線的 G 音）；低音譜號 𝄢 源自字母 F（兩點正夾著第四線的 F 音）。',
      example: {
        expr: '𝄞 (第二線 = G4)  |  𝄢 (第四線 = F3)  |  大譜表中央夾 C4',
        renderMode: 'code',
        readingZh: '高音譜表與低音譜表組合成鋼琴大譜表，正中央加線即為中央 C（C4）。',
      },
    },
    {
      id: 'staff-notation-accidentals',
      lineId: 'staff-notation',
      symbol: '♯ / ♭ / ♮',
      unicode: 'U+266F / U+266D / U+266E',
      renderMode: 'code',
      nameZh: '升記號（♯）、降記號（♭）與還原記號（♮）',
      nameEn: 'Sharp, Flat & Natural Accidentals',
      spokenZh: '升高半音（♯）、降低半音（♭）、取消先前的升降還原白鍵（♮）',
      spokenEn: 'sharp / flat / natural',
      level: 'L1',
      category: '五線譜音高系統',
      summary: '控制半音微調的三個核心符號；寫在譜號旁成為全域「調號」，寫在音符前成為單小節「臨時記號」。',
      explanation:
        '注意細節：音樂升記號 ♯ 橫線微向上傾斜，與鍵盤井字號 # 不同（微軟 C# 語言名字的靈感正是來自音樂升半音 C♯！）。',
      example: {
        expr: 'F♯ = G♭ (異名同音)  |  ♮ 取消同小節內先前的 ♯ 或 ♭',
        renderMode: 'code',
        readingZh: '十二平均律下 F♯ 與 G♭ 鍵位相同，還原記號 ♮ 將音高拉回本位音。',
      },
      confusables: [
        { symbol: '# (井字號)', diff: 'CSS 的 #id 與 Markdown 的 # 標題是直橫正交的井字號；音樂升記號 ♯ 橫槓斜向上揚。' },
      ],
    },
    {
      id: 'staff-notation-chords',
      lineId: 'staff-notation',
      symbol: 'Cmaj7 / Dm7 / G7 / C°',
      unicode: 'U+00B0',
      renderMode: 'code',
      nameZh: '爵士與流行和聲代數記號',
      nameEn: 'Chord Symbol Notation',
      spokenZh: '根音＋性質（大三／小 m／減 °／增 +）＋延伸音（7, 9, sus4）',
      spokenEn: 'C major seven / D minor seven / diminished',
      level: 'L2',
      category: '和聲與曲式記號',
      summary: '把同時按下的三至五個音符壓縮成精簡代數公式：大寫字母表根音，m 表小三和弦，maj7 表大七，° 表減七，斜線 C/G 表指定低音 G。',
      explanation:
        '這套記法讓樂手不必逐顆讀五線譜音符就能即時即興伴奏，同時保留「半形式」的詮釋自由度（如排列轉位 Voicing）。',
      example: {
        expr: '| Dm7  | G7   | Cmaj7 | A7alt |  (經典 ii-V-I 爵士進行)',
        renderMode: 'code',
        readingZh: '依序演奏 D 小七、G 屬七、C 大七與變化延伸的 A 屬七和弦。',
      },
    },
    {
      id: 'staff-notation-repeat',
      lineId: 'staff-notation',
      symbol: '𝄆 ... 𝄇 / 𝄋 / 𝄌',
      unicode: 'U+1D106 / U+1D10B / U+1D10C',
      renderMode: 'code',
      nameZh: '反覆記號與曲式跳轉（Segno 𝄋 / Coda 𝄌）',
      nameEn: 'Repeat Barlines, Segno & Coda',
      spokenZh: '區段反覆（𝄆...𝄇）；D.S. 跳回記號 𝄋；To Coda 跳入尾聲 𝄌',
      spokenEn: 'repeat / dal segno / coda',
      level: 'L2',
      category: '和聲與曲式記號',
      summary: '樂譜裡的「流程控制跳躍指令（類似程式的 Loop 與 GOTO）」，大幅省去重複印刷相同段落的紙張！',
      explanation:
        'D.C.（Da Capo）代表回到全曲最開頭；D.S.（Dal Segno）代表跳回 𝄋 記號處；演奏到 To 𝄌 時直接跳往曲尾 𝄌 尾奏結束。',
      example: {
        expr: '𝄆 A段 𝄇  B段 (𝄋) → 遇 D.S. al Coda 跳回 𝄋 → 跳至 𝄌 尾奏',
        renderMode: 'code',
        readingZh: '先反覆 A 段兩次，經過 B 段後依 D.S. 跳回記號 𝄋，最後跳進尾聲 𝄌 結束。',
      },
    },
  ],
  patterns: [
    {
      id: 'pat-nf02-1',
      lineId: 'staff-notation',
      level: 'L1',
      category: '爵士和聲進行閱讀',
      title: '解構一組經典 ii–V–I 和弦進行',
      expr: '| Dm7 | G7(♭9) | Cmaj7/E | A7 |',
      renderMode: 'code',
      readingZh: '依序演奏 D 小七、帶降九音的 G 屬七、以 E 為最低轉位音的 C 大七，最後以 A 屬七導回反覆。',
      tokens: [
        { part: 'Dm7', role: '二級小七', meaning: 'D 根音＋小三度＋純五度＋小七度' },
        { part: 'G7(♭9)', role: '五級變化屬七', meaning: '加入降半音 ♭9 增強解決張力' },
        { part: 'Cmaj7/E', role: '斜線轉位和弦', meaning: '右手彈 C 大七，左手貝斯指定踩 E 音' },
      ],
      tip: '和弦記號裡的斜線 A/B 不是分數，而是「上方彈 A 和弦、最底層低音彈 B」！',
    },
  ],
};
