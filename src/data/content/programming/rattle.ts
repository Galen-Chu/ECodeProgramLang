import type { LineContent } from '../../../types/learning';

// PR09 Rattle 形式驗證合約線
export const content: LineContent = {
  symbols: [
    {
      id: 'rattle-requires',
      lineId: 'rattle',
      symbol: 'requires',
      unicode: 'U+0072',
      renderMode: 'code',
      nameZh: '前置條件合約（Precondition）',
      nameEn: 'Contract Precondition (requires)',
      spokenZh: '呼叫前必須由編譯器數學證明成立的前提條件',
      spokenEn: 'requires precondition',
      level: 'L2',
      category: 'Hoare 邏輯與編譯期合約',
      summary: '將 1番線邏輯前提直接寫進系統函式簽名：呼叫端若無法在編譯期證明條件成立，程式直接拒絕編譯！',
      explanation:
        'Rattle（2026，Anthropic 開源實驗系統語言）結合類 Rust 語法與 AnTT 證明輔助器：例如宣告 requires idx < arr.len() 後，編譯器就能數學證明絕不越界，甚至安全省掉執行期邊界檢查。目前是研究預覽版，不適合正式使用；本線範例以簡化的示意語法說明概念，實際的合約用 AnTT 撰寫，寫成 requires { … }、ensures { … }。',
      example: {
        expr: 'fn get(arr: &[u64], idx: usize) -> u64\n  requires idx < arr.len()\n{ arr[idx] }',
        renderMode: 'code',
        readingZh: '宣告 get 函式前置合約「索引必小於陣列長度」，由編譯期形式證明保證絕無越界。',
      },
      confusables: [
        { symbol: 'ensures', targetId: 'rattle-ensures', diff: 'requires 是呼叫前要成立的條件，由呼叫端負責；ensures 是回傳後保證成立的結果，由函式負責。' },
      ],
    },
    {
      id: 'rattle-ensures',
      lineId: 'rattle',
      symbol: 'ensures',
      unicode: 'U+0065',
      renderMode: 'code',
      nameZh: '後置條件合約（Postcondition）',
      nameEn: 'Contract Postcondition (ensures)',
      spokenZh: '函式執行結束後，數學保證回傳結果必然滿足的性質',
      spokenEn: 'ensures postcondition',
      level: 'L2',
      category: 'Hoare 邏輯與編譯期合約',
      summary: '對應霍爾三元組 {P} C {Q} 的結論 Q：不再只靠幾組單元測試抽查，而是對「所有可能輸入」給出數學保證。',
      explanation:
        '在 AI 大量撰寫底層基礎設施的時代，AI 同時產出實作程式碼與 AnTT 證明；只要通過編譯器驗證，該合約一路被驗證至最終的 x86-64 機器碼位元組。',
      example: {
        expr: 'fn abs_i32(x: i32) -> u32\n  ensures |ret| ret as i64 == if x < 0 { -(x as i64) } else { x as i64 }',
        renderMode: 'code',
        readingZh: '數學保證回傳值 ret 對所有 32 位元整數（包含最小負數邊界）都精確等於絕對值。',
      },
      confusables: [
        { symbol: 'assert', diff: 'assert 在執行時檢查當下這一次；ensures 在編譯時對所有輸入證明。' },
      ],
    },
    {
      id: 'rattle-hoare-quant',
      lineId: 'rattle',
      symbol: 'forall / exists',
      altSymbols: ['∀ / ∃'],
      unicode: 'U+2200',
      renderMode: 'code',
      nameZh: '合約規格量詞（Spec Quantifiers）',
      nameEn: 'Specification Quantifiers in Code',
      spokenZh: '在程式碼規格中斷言「對所有元素」或「存在某元素」',
      spokenEn: 'specification forall / exists',
      level: 'L3',
      category: 'Hoare 邏輯與編譯期合約',
      summary: '直接把 1番線一階邏輯的 ∀ 與 ∃ 搬進程式碼規格，用來證明排序結果有序、搜尋結果確實存在等全域不變量。',
      explanation:
        '這些規格語句只在編譯期的形式證明階段存在（Zero-cost：編譯成機器碼後完全消失、不佔用執行期效能），代表哲學邏輯、數學型別論與系統程式的終極合流！',
      example: {
        expr: 'ensures forall |i: usize, j: usize|\n  i < j && j < out.len() ==> out[i] <= out[j]',
        renderMode: 'code',
        readingZh: '數學合約斷言：對輸出陣列任意兩個位置 i < j，必滿足 out[i] <= out[j]（證明已完整排序）。',
      },
      confusables: [
        { symbol: '==>', targetId: 'fol-double-implies', diff: '許多形式驗證語言用 ==> 代表規格中的邏輯蘊涵（→），區別於一般比較運算子。' },
      ],
    },
    {
      id: 'rattle-invariant',
      lineId: 'rattle',
      symbol: 'invariant',
      unicode: 'U+0069',
      renderMode: 'code',
      nameZh: '迴圈不變量（Loop Invariant）',
      nameEn: 'Loop Invariant',
      spokenZh: '迴圈每一輪開始與結束都恆成立的數學歸納性質',
      spokenEn: 'loop invariant',
      level: 'L3',
      category: 'Hoare 邏輯與編譯期合約',
      summary: '把 2番線「數學歸納法」直接寫在迴圈上：只要證明初始成立且每輪保持成立，就能推出迴圈結束後合約必為真。',
      explanation:
        '自動證明器無法窮舉執行百萬次的迴圈，因此需要開發者（或 AI 代理人）提供不變量作為歸納假設，讓證明輔助器（AnTT）一步步驗證通過。',
      example: {
        expr: 'while i < n\n  invariant 0 <= i && i <= n\n  invariant acc == sum_spec(arr, 0, i)',
        renderMode: 'code',
        readingZh: '宣告迴圈不變量：每輪迴圈中 acc 都精確等於陣列前 i 項的數學總和。',
      },
      confusables: [
        { symbol: 'while i < n', diff: '迴圈條件在離開迴圈時會變成假；不變量在離開時仍然成立。' },
      ],
    },
  ],
  patterns: [
    {
      id: 'pat-pr16-1',
      lineId: 'rattle',
      level: 'L3',
      category: 'Rattle 編譯期形式驗證合約',
      title: '讀懂二分搜尋的數學規格合約',
      expr: 'fn bsearch(a: &[i32], k: i32) -> Option<usize>\n  requires forall |i, j| i < j && j < a.len() ==> a[i] <= a[j]\n  ensures  |r| match r { Some(idx) => a[idx] == k, None => forall |i| a[i] != k }',
      renderMode: 'code',
      readingZh: '前置要求陣列必已遞增排序；數學保證回傳 Some(idx) 時該處必等於 k，回傳 None 時保證全陣列都不等於 k。',
      tokens: [
        { part: 'requires forall ... ==>', role: '前置邏輯合約', meaning: '呼叫端必須證明輸入陣列已排序' },
        { part: 'ensures |r| match r', role: '後置回傳保證', meaning: '無論找到或沒找到都給出嚴格數學斷言' },
        { part: '==>', role: '規格蘊涵', meaning: '對應 1番線邏輯條件符號 →' },
      ],
      tip: '這就是 1番線邏輯（∀、→）＋ 3番線 Rust 語法合流後的現代形式驗證程式碼！',
    },
  ],
};
