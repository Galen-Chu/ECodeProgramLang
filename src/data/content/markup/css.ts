import type { LineContent } from '../../../types/learning';

// MK07 CSS 選擇器與樣式線
export const content: LineContent = {
  symbols: [
    {
      id: 'css-id-class',
      lineId: 'css',
      symbol: '#id / .class / *',
      unicode: 'U+0023 / U+002E',
      renderMode: 'code',
      nameZh: 'ID（#）、類別（.）與全域（*）選擇器',
      nameEn: 'ID, Class & Universal Selectors',
      spokenZh: '井字號選唯一 ID；點號選共用類別；星號選全部元素',
      spokenEn: 'hash ID / dot class / universal selector',
      level: 'L1',
      category: '基礎選擇器',
      summary: 'CSS 最核心的三種選取符號，且權重（Specificity）嚴格分級：#id > .class > 標籤 > *。',
      explanation:
        '寫 .card.active（中間沒空白）代表「同時擁有兩個類別」；寫 .card .active（中間有空白）代表「.card 後代裡面的 .active」，一個空白差很多！',
      example: {
        expr: '#header .nav-item.active { color: #4f46e5; }',
        renderMode: 'code',
        readingZh: '選取 #header 內部，同時擁有 nav-item 與 active 兩個類別的元素。',
      },
    },
    {
      id: 'css-combinators',
      lineId: 'css',
      symbol: '> / + / ~',
      unicode: 'U+003E / U+002B / U+007E',
      renderMode: 'code',
      nameZh: 'CSS 樹狀組合器（子代／相鄰／兄弟）',
      nameEn: 'Child, Next-Sibling & Subsequent-Sibling Combinators',
      spokenZh: '直接子代（>）、緊鄰下一個兄弟（+）、後方所有兄弟（~）',
      spokenEn: 'child / adjacent sibling / general sibling',
      level: 'L2',
      category: '樹狀關係與偽元素',
      summary: '精確描述 DOM 樹上兩個節點的親屬關係，避免樣式意外汙染深層子元件。',
      explanation:
        'A > B 只選親兒子（不含孫子）；A + B 只選緊接在 A 後面的那一個同層元素；A ~ B 則選 A 後面所有的同層兄弟 B。',
      example: {
        expr: 'ul > li + li { margin-top: 8px; } /* 除了第一項以外的直屬列表項加上邊距 */',
        renderMode: 'code',
        readingZh: '選取 ul 直屬子層中，緊跟在另一個 li 後面的所有 li（經典項目間距寫法）。',
      },
    },
    {
      id: 'css-pseudo',
      lineId: 'css',
      symbol: ':hover / ::before',
      unicode: 'U+003A',
      renderMode: 'code',
      nameZh: '偽類（:）與偽元素（::）',
      nameEn: 'Pseudo-Class (:) vs Pseudo-Element (::)',
      spokenZh: '單冒號代表動態「狀態」（:hover）；雙冒號代表虛擬「子部位」（::before）',
      spokenEn: 'pseudo-class / pseudo-element',
      level: 'L2',
      category: '樹狀關係與偽元素',
      summary: '單冒號 : 篩選元素的狀態或位置（:hover、:focus、:nth-child(2n)）；雙冒號 :: 憑空建立額外渲染部位（::before、::selection）。',
      explanation:
        'CSS3 刻意用「單冒號 vs 雙冒號」區分兩者：偽類像是給既有元素加條件篩選，偽元素則是長出一段新的裝飾內容或選取文字的一部分。',
      example: {
        expr: 'a:hover::after { content: " ↗"; }',
        renderMode: 'code',
        readingZh: '當滑鼠懸停在連結上時，在其內容尾端動態插入一個箭頭符號。',
      },
    },
    {
      id: 'css-var-attr',
      lineId: 'css',
      symbol: '--var / [attr^="..."] / @',
      unicode: 'U+002D U+002D',
      renderMode: 'code',
      nameZh: 'CSS 變數（--）、屬性比對（^= $= *=）與 @ 規則',
      nameEn: 'Custom Properties, Attribute Matchers & At-Rules',
      spokenZh: '雙短橫宣告設計變數；方括號搭配 ^= 開頭／$= 結尾比對屬性；@ 表條件區塊',
      spokenEn: 'CSS custom property / attribute selector / at-rule',
      level: 'L3',
      category: '現代 CSS 語法',
      summary: '現代主題切換與響應式設計的骨幹：--primary 搭配 var(--primary) 動態繼承；a[href^="https"] 借用 Regex 符號做前綴比對。',
      explanation:
        '注意屬性選擇器的符號完全借鑑正規表達式：^= 表開頭、$= 表結尾、*= 表包含！而 @media、@keyframes、@layer 則控制整個樣式表的執行條件。',
      example: {
        expr: ':root { --brand: #4f46e5; }\na[href^="https://"] { color: var(--brand); }',
        renderMode: 'code',
        readingZh: '在根節點宣告 --brand 變數，並將所有網址以 https:// 開頭的連結套用該品牌色。',
      },
    },
  ],
  patterns: [
    {
      id: 'pat-mk02-1',
      lineId: 'css',
      level: 'L2',
      category: 'CSS 複合選擇器',
      title: '由右往左拆解複雜 CSS 選擇器',
      expr: 'nav > ul.menu li:not(:first-child) > a:hover::after',
      renderMode: 'code',
      readingZh: '選取 nav 直屬 .menu 清單中，非第一項 li 底下的直屬連結，在其滑鼠懸停時的尾端偽元素。',
      tokens: [
        { part: 'nav > ul.menu', role: '直屬子代', meaning: 'nav 親兒子且帶 menu 類別的 ul' },
        { part: 'li:not(:first-child)', role: '否定偽類', meaning: '排除第一個 li 的其餘項目' },
        { part: 'a:hover::after', role: '狀態＋偽元素', meaning: '滑鼠懸停狀態下生成的尾端裝飾節點' },
      ],
      tip: '瀏覽器解析 CSS 選擇器是「由右往左」找目標的，閱讀時也可先看最右邊確認真正上色的目標！',
    },
  ],
};
