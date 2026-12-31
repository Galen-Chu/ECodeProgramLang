import type { LineContent } from '../../../types/learning';

// PR15 Lisp / Scheme 括號同像線
export const content: LineContent = {
  symbols: [
    {
      id: 'lisp-sexpr',
      lineId: 'lisp',
      symbol: '(op a b)',
      unicode: 'U+0028 U+0029',
      renderMode: 'code',
      nameZh: 'S-運算式（前綴波蘭表示法）',
      nameEn: 'S-Expression (Prefix Notation)',
      spokenZh: '括號內第一個元素永遠是函式／運算子，其餘是參數',
      spokenEn: 'S-expression / prefix form',
      level: 'L1',
      category: 'Lisp 同像性核心',
      summary: '全面捨棄「先乘除後加減」的記憶負擔：每對括號就是一棵明確的語法樹節點！',
      explanation:
        '1958 年 John McCarthy 發明 Lisp 時的驚人簡化：程式碼本身就是巢狀串列（List）。因為「程式碼即資料（Homoiconicity）」，任何程式都能直接讀寫與生成程式碼。',
      example: {
        expr: '(+ (* 2 3) 4)  ; => 10，完全無運算子優先級歧義',
        renderMode: 'code',
        readingZh: '先將 2 與 3 相乘得到 6，再把 6 與 4 相加得到 10。',
      },
    },
    {
      id: 'lisp-quote',
      lineId: 'lisp',
      symbol: "'(a b c)",
      unicode: 'U+0027',
      renderMode: 'code',
      nameZh: '引用符號（Quote）',
      nameEn: 'Quote (Prevent Evaluation)',
      spokenZh: '停止求值，把它原封不動當成資料串列',
      spokenEn: 'quote',
      level: 'L1',
      category: 'Lisp 同像性核心',
      summary: '前置單引號 \' 是 (quote ...) 的語法糖，告訴直譯器「別執行這個括號，直接交出資料本身」。',
      explanation:
        '沒加引號的 (+ 1 2) 會算出 3；加上引號的 \'(+ 1 2) 會得到包含三個符號 (+, 1, 2) 的串列資料！這正是語言哲學中「使用（Use）vs 提及（Mention）」的經典區分。',
      example: {
        expr: "(car '(+ 1 2))  ; => 符號 '+'（而非計算結果 3）",
        renderMode: 'code',
        readingZh: '取出被引用串列 \'(+ 1 2) 的第一個元素，得到符號本身 +。',
      },
    },
    {
      id: 'lisp-quasiquote',
      lineId: 'lisp',
      symbol: '` / , / ,@',
      unicode: 'U+0060 / U+002C',
      renderMode: 'code',
      nameZh: '準引用（`）、反引用（,）與展開（,@）',
      nameEn: 'Quasiquote, Unquote & Unquote-Splicing',
      spokenZh: '建立程式碼模板（`）、挖洞求值（,）、攤平串列插入（,@）',
      spokenEn: 'quasiquote / unquote / splice',
      level: 'L3',
      category: '巨集與元程式設計',
      summary: 'Lisp 巨集（Macro）系統的三大靈魂符號：讓你在模板裡精準安插動態計算出來的語法樹片段。',
      explanation:
        '就像現代 JS 的樣板字串 `` `hi ${x}` ``，但 Lisp 早在數十年前就針對「語法樹結構」做到了：反引號 ` 凍結整棵樹，逗號 , 只解凍單一變數，,@ 則把整條串列拆掉外括號攤平塞進模板。',
      example: {
        expr: "(let ((x 2) (ys '(3 4)))\n  `(1 ,x ,@ys 5))  ; => (1 2 3 4 5)",
        renderMode: 'code',
        readingZh: '在準引用模板中填入 x 的值 2，並將串列 ys 攤平展開為 3 4，組成 (1 2 3 4 5)。',
      },
    },
    {
      id: 'lisp-lambda',
      lineId: 'lisp',
      symbol: '(lambda (x) ...)',
      unicode: 'U+03BB',
      renderMode: 'code',
      nameZh: 'Lambda 匿名函式抽象',
      nameEn: 'Lambda Abstraction',
      spokenZh: '直接源自丘奇 λ-演算的匿名函式定義',
      spokenEn: 'lambda expression',
      level: 'L2',
      category: 'Lisp 同像性核心',
      summary: '把一級函式（First-Class Function）與閉包帶進真實程式語言的歷史起源。',
      explanation:
        'Scheme 與 Racket 甚至直接支援輸入希臘字母 (λ (x) (* x x))！後來 Python、Java、C++ 的 lambda 名稱全都是從 Lisp 傳承而來。',
      example: {
        expr: '(map (lambda (x) (* x x)) \'(1 2 3 4)) ; => (1 4 9 16)',
        renderMode: 'code',
        readingZh: '將匿名平方函式套用到串列 (1 2 3 4) 的每個元素上，得到 (1 4 9 16)。',
      },
    },
  ],
  patterns: [
    {
      id: 'pat-pr12-1',
      lineId: 'lisp',
      level: 'L2',
      category: 'Lisp 高階與同像性',
      title: '從內往外讀懂 Lisp 巢狀 S-運算式',
      expr: "(apply + (map (lambda (x) (* x 2)) '(1 2 3)))",
      renderMode: 'code',
      readingZh: '對被引用串列 (1 2 3) 每個元素套用「乘以 2」匿名函式得 (2 4 6)，再把 + 套用上去加總得 12。',
      tokens: [
        { part: "'(1 2 3)", role: '引用串列', meaning: '不求值，直接當資料串列' },
        { part: '(lambda (x) (* x 2))', role: '匿名函式', meaning: '輸入 x 回傳 2x' },
        { part: '(apply + ...)', role: '展開套用', meaning: '將整串結果作為參數傳給加法 +' },
      ],
      tip: '讀 Lisp 秘訣：「永遠先找最內層的小括號，看左括號後面第一個詞就是動作」。',
    },
  ],
};
