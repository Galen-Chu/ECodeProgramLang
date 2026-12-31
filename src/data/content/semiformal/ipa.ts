import type { LineContent } from '../../../types/learning';

// NF07 國際音標（IPA）語音記譜線
export const content: LineContent = {
  symbols: [
    {
      id: 'ipa-brackets',
      lineId: 'ipa',
      symbol: '/p/ vs [pʰ]',
      unicode: 'U+02B0',
      renderMode: 'code',
      nameZh: '寬式音位（/ /）、嚴式語音（[ ]）與送氣（ʰ）',
      nameEn: 'Phonemic Slashes, Phonetic Brackets & Aspiration',
      spokenZh: '斜線表抽象辨義音位；方括號表真實口腔發音細節；上標 ʰ 表吐氣送氣',
      spokenEn: 'phonemic / phonetic / aspirated',
      level: 'L1',
      category: 'IPA 標音層級與附加符號',
      summary: '理解 IPA 第一課：英文 spin 與 pin 裡的 p 雖然同屬音位 /p/，但實際發音是 [p]（不送氣）與 [pʰ]（送氣）！',
      explanation:
        '對華語與台語使用者超有感：中文的 ㄅ / ㄆ（如「巴」vs「趴」）差別就精準記錄為 [p]（不送氣清塞音）vs [pʰ]（送氣清塞音），並非英文的濁音 b！',
      example: {
        expr: '華語「巴」[pa˥]  vs  「趴」[pʰa˥]   |   英語 pin [pʰɪn] vs spin [spɪn]',
        renderMode: 'code',
        readingZh: '用上標送氣符 ʰ 一眼看穿華語 ㄅ/ㄆ 與英語清塞音送氣規則的真正差異。',
      },
    },
    {
      id: 'ipa-stress-len',
      lineId: 'ipa',
      symbol: 'ˈ / ˌ / ː',
      unicode: 'U+02C8 / U+02D0',
      renderMode: 'code',
      nameZh: '主重音（ˈ）、次重音（ˌ）與長音三角冒號（ː）',
      nameEn: 'Primary Stress, Secondary Stress & Length Mark',
      spokenZh: '主重音標在重讀音節「前面」（上豎線 ˈ）；次重音下豎線 ˌ；長音雙三角 ː',
      spokenEn: 'primary stress / secondary stress / long vowel',
      level: 'L1',
      category: 'IPA 標音層級與附加符號',
      summary: '查字典必懂三符號：注意重音豎線 ˈ 永遠放在重音音節的「最前面」（不是母音上方！），長音則是兩個小三角 ː。',
      explanation:
        '例如英語 record 當名詞念 /ˈrek.ɔːd/（重音在第一節），當動詞念 /rɪˈkɔːd/（重音移到第二節），一個 ˈ 就改變詞性！',
      example: {
        expr: 'ˌɪn.təˈnæʃ.ən.əl  (international：次重音在 in，主重音在 na)',
        renderMode: 'code',
        readingZh: '點號 . 切分音節，ˌ 標註開頭次重音，ˈ 標註第三音節為主重音。',
      },
    },
    {
      id: 'ipa-consonants',
      lineId: 'ipa',
      symbol: 'θ / ð / ʃ / ʒ / ŋ',
      unicode: 'U+03B8 / U+0283 / U+014B',
      renderMode: 'code',
      nameZh: '高頻特色子音符號（齒擦／顎齦／軟顎鼻音）',
      nameEn: 'Dental, Postalveolar & Velar Nasal Consonants',
      spokenZh: '清咬舌 θ (think)、濁咬舌 ð (this)、ʃ (she)、ʒ (vision)、後鼻音 ŋ (sing)',
      spokenEn: 'theta / eth / esh / ezh / eng',
      level: 'L2',
      category: 'IPA 常見音素符號',
      summary: '克服英文 th 兩種發音與中文前後鼻音 -n / -ŋ 混淆的五個黃金音標！',
      explanation:
        '形狀巧記：ʃ（esh）拉長像 s 對應 sh；ŋ（eng）像 n 長出 g 的小尾巴，精準代表中文「ㄥ／ㄤ」與英文 ng 的後鼻音。',
      example: {
        expr: 'think /θɪŋk/  |  this /ðɪs/  |  measure /ˈmeʒ.ər/',
        renderMode: 'code',
        readingZh: '用獨立符號徹底分開 think 的清音 θ 與 this 的濁音 ð。',
      },
    },
    {
      id: 'ipa-tone-bars',
      lineId: 'ipa',
      symbol: '˥ / ˧˥ / ˨˩˦ / ˥˩',
      unicode: 'U+02E5',
      renderMode: 'code',
      nameZh: '趙元任五度聲調符號（Chao Tone Letters）',
      nameEn: 'Chao Tone Letters (5-Level Pitch Contours)',
      spokenZh: '把音高由低到高分 1–5 度，以豎棒左側折線直接畫出聲調走向！',
      spokenEn: 'Chao tone letters (high / rising / dipping / falling)',
      level: 'L2',
      category: 'IPA 標音層級與附加符號',
      summary: '中國現代語言學之父趙元任 1930 年發明並納入 IPA 標準：不用背第幾聲，看線條高低升降就直接唱出聲調！',
      explanation:
        '拿華語四聲對應超直覺：一聲高平 ˥ (55)、二聲中升 ˧˥ (35)、三聲降升 ˨˩˦ (214)、四聲全降 ˥˩ (51)——同時也能精準標記台語 7 聲調與粵語 6 聲調！',
      example: {
        expr: '媽 [ma˥] (55)  |  麻 [ma˧˥] (35)  |  馬 [ma˨˩˦] (214)  |  罵 [ma˥˩] (51)',
        renderMode: 'code',
        readingZh: '視覺線條直接描繪四聲的音高輪廓：高平、上揚、先降後升、急降。',
      },
    },
  ],
  patterns: [
    {
      id: 'pat-nf01-1',
      lineId: 'ipa',
      level: 'L2',
      category: 'IPA 嚴式標音拆解',
      title: '同時讀懂送氣、重音、長音與五度聲調',
      expr: '英語 photography: /fəˈtɒɡ.rə.fi/   |   華語「謝謝」: [ɕjɛ˥˩.ɕjɛ˧]',
      renderMode: 'code',
      readingZh: '英語重音在第二音節 tɒɡ 前方；華語「謝」由硬顎清擦音 ɕ 起音，首字為高降調 ˥˩ (51)，次字輕聲中調 ˧。',
      tokens: [
        { part: 'ˈtɒɡ', role: '主重音節', meaning: '上豎線 ˈ 放在重音音節正前方' },
        { part: '[ ... ]', role: '嚴式語音括號', meaning: '呈現實際發音細節與連讀變調' },
        { part: '˥˩', role: '趙元任五度調號', meaning: '從最高 5 度急降至最低 1 度（去聲）' },
      ],
      tip: 'IPA 讓你不靠任何母語諧音，直接透過口腔部位與聲調線條精準還原任何外語！',
    },
  ],
};
