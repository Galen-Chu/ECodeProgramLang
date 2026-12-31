import type { LineContent } from '../../../types/learning';

// PR25 Prolog 邏輯推論線
export const content: LineContent = {
  symbols: [
    {
      id: 'prolog-neck',
      lineId: 'prolog',
      symbol: ':-',
      unicode: 'U+003A U+002D',
      renderMode: 'code',
      nameZh: '規則箭頭（逆向蘊涵 ←）',
      nameEn: 'Neck / Implied By (If)',
      spokenZh: '成立，若…（從右推向左的邏輯條件）',
      spokenEn: 'if / is implied by',
      level: 'L1',
      category: '一階邏輯推論規則',
      summary: '外型模仿指向左方的箭頭 ←：左側是結論（Head），右側是前提條件（Body）。',
      explanation:
        'Prolog 直接把 1番線一階邏輯的 Horn 子句變成可執行程式！mortal(X) :- human(X). 讀作「對任意 X，X 必死，只要 X 是人」（即 ∀x (human(x) → mortal(x))）。注意每條事實與規則結尾必須加句點 .！',
      example: {
        expr: 'human(socrates).\nmortal(X) :- human(X).',
        renderMode: 'code',
        readingZh: '事實：蘇格拉底是人；規則：若 X 是人，則 X 必有一死。',
      },
      confusables: [
        { symbol: ':=', targetId: 'python-walrus', diff: ':= 是賦值／定義；Prolog 的 :- 是邏輯推論的「若（←）」。' },
      ],
    },
    {
      id: 'prolog-and-or',
      lineId: 'prolog',
      symbol: ', / ;',
      unicode: 'U+002C / U+003B',
      renderMode: 'code',
      nameZh: '邏輯合取（,）與邏輯析取（;）',
      nameEn: 'Prolog Conjunction & Disjunction',
      spokenZh: '逗號念作「且 ∧」；分號念作「或 ∨」',
      spokenEn: 'logical and / logical or',
      level: 'L1',
      category: '一階邏輯推論規則',
      summary: '在 Prolog 規則體內，逗號不是語句分隔，而是代表「必須同時滿足」的邏輯 AND；分號則是 OR。',
      explanation:
        '初看常誤以為逗號只是清單分隔，其實在規則右邊寫 parent(X, Z), parent(Z, Y) 正是「X 是 Z 的父母『而且』Z 是 Y 的父母」！',
      example: {
        expr: 'grandparent(X, Y) :- parent(X, Z), parent(Z, Y).',
        renderMode: 'code',
        readingZh: 'X 是 Y 的祖父母，若存在 Z 使得 X 是 Z 的父母「且」Z 是 Y 的父母。',
      },
    },
    {
      id: 'prolog-query-unify',
      lineId: 'prolog',
      symbol: '?- / =',
      unicode: 'U+003F U+002D',
      renderMode: 'code',
      nameZh: '查詢提示（?-）與合一（=）',
      nameEn: 'Query Prompt & Unification',
      spokenZh: '詢問推論機是否成立（?-）；雙向模式配對合一（=）',
      spokenEn: 'query / unifies with',
      level: 'L2',
      category: '一階邏輯推論規則',
      summary: '?- 向知識庫提問並回溯找所有解；= 不是單向賦值，而是自動找出讓兩側結構相等的變數代換（合一）。',
      explanation:
        '因為 = 是雙向合一（Unification），寫 f(X, 2) = f(1, Y) 會同時解出 X = 1 且 Y = 2！大寫字母開頭是邏輯變數，小寫開頭是常數原子。',
      example: {
        expr: '?- mortal(Who).\n% 推論引擎自動回傳: Who = socrates.',
        renderMode: 'code',
        readingZh: '詢問知識庫「誰必有一死？」，推論機回溯規則自動推導出 Who = socrates。',
      },
    },
    {
      id: 'prolog-list-cut',
      lineId: 'prolog',
      symbol: '[H|T] / !',
      unicode: 'U+007C / U+0021',
      renderMode: 'code',
      nameZh: '串列頭尾拆解與回溯剪枝（Cut）',
      nameEn: 'Head-Tail List Split & Cut Operator',
      spokenZh: '將串列拆成首項 H 與尾串列 T；驚嘆號 ! 禁止回溯反悔',
      spokenEn: 'head bar tail / cut',
      level: 'L3',
      category: '推論控制與資料結構',
      summary: '[H|T] 用於遞迴處理串列；!（Cut）則在搜尋樹中鎖定目前選擇、剪掉其餘分支以提升效率。',
      explanation:
        '注意驚嘆號 ! 在 Prolog 裡既不是邏輯非（否定寫 \\+）也不是巨集，而是強大的「搜尋樹剪刀」，剪斷左側所有回溯替代方案。',
      example: {
        expr: 'member(X, [X|_]) :- !.\nmember(X, [_|T]) :- member(X, T).',
        renderMode: 'code',
        readingZh: '若 X 等於串列頭就立刻成功並剪枝停止回溯；否則遞迴檢查尾串列 T。',
      },
    },
  ],
  patterns: [
    {
      id: 'pat-pr13-1',
      lineId: 'prolog',
      level: 'L2',
      category: 'Prolog 遞迴邏輯規則',
      title: '兩行規則定義任意深度的「祖先關係」',
      expr: 'ancestor(X, Y) :- parent(X, Y).\nancestor(X, Y) :- parent(X, Z), ancestor(Z, Y).',
      renderMode: 'code',
      readingZh: 'X 是 Y 的祖先，若 X 是 Y 的父母；或者存在 Z 使得 X 是 Z 的父母「且」Z 是 Y 的祖先。',
      tokens: [
        { part: ':-', role: '逆向蘊涵', meaning: '讀作「若（←）」' },
        { part: 'parent(X, Z), ancestor(Z, Y)', role: '邏輯合取', meaning: '逗號表示「且 ∧」，自動搜尋中間人 Z' },
        { part: '.', role: '子句終止', meaning: '結束一條獨立的邏輯規則' },
      ],
      tip: '完全不需要寫 BFS/DFS 迴圈程式碼，Prolog 推論引擎會自動沿著這兩條公理遞迴搜尋所有解！',
    },
  ],
};
