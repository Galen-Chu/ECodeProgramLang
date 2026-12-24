import type { ReadingPattern } from '../types/learning';

export const ARRAY_READING_PATTERNS: ReadingPattern[] = [
  {
    id: 'apl-pattern-apl',
    lineId: 'apl',
    level: 'L2',
    category: '陣列式解讀',
    title: 'APL 一行流解讀：從 ⍳ 到逐欄總和',
    expr: 'mat ← 3 4⍴⍳12  ⋄  +⌿mat',
    renderMode: 'code',
    readingZh: '生成 1–12、重塑成 3×4 矩陣，再沿第一軸逐欄求和。',
    tokens: [
      { part: '⍳12', role: '生成', meaning: 'iota 產生 1 2 3 … 12' },
      { part: '3 4⍴', role: '重塑', meaning: 'rho 把序列排成 3 列 × 4 欄' },
      { part: '←', role: '指定', meaning: '結果綁定給變數 mat' },
      { part: '⋄', role: '語句分隔', meaning: '鑽石符號隔開兩個語句（像分號）' },
      { part: '+⌿mat', role: '折疊', meaning: '沿第一軸（逐欄）求和 → 15 18 21 24' },
    ],
    tip: '整段程式一個英文字都沒有——符號從右到左依序作用：⍳12 先算，⍴ 重塑，⌿ 折疊。APL 的閱讀規則只有一條：右側先完成，再輪到左邊的動詞。',
  },
  {
    id: 'wolfram-pattern-wolfram',
    lineId: 'wolfram',
    level: 'L2',
    category: '符號式解讀',
    title: 'Mathematica 定義與映射解讀',
    expr: 'sq[x_] := x^2;  sq /@ Range[5]',
    renderMode: 'code',
    readingZh: '以延遲定義宣告平方函數，再映射到 1–5 得 {1,4,9,16,25}。',
    tokens: [
      { part: 'sq[x_]', role: '模式定義頭', meaning: 'x_ 是模式：匹配任意輸入並命名為 x' },
      { part: ':=', role: 'SetDelayed', meaning: '呼叫時才求值右側——函數定義的標準寫法' },
      { part: 'x^2', role: '函數體', meaning: '保持符號狀態，不立即計算' },
      { part: ';', role: '語句分隔', meaning: '抑制輸出並接續下一語句' },
      { part: 'sq /@ Range[5]', role: '映射', meaning: '/@ 把 sq 逐元素套到 Range[5] 產生的 {1,2,3,4,5}' },
    ],
    tip: '對照 APL 一行流：Wolfram 走「命名＋模式＋規則」的路線。兩者都在回答同一個問題——數學記法如何變成可執行程式？一個用符號動詞回答，一個用表達式重寫回答。',
  },
];
