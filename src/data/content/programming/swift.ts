import type { LineContent } from '../../../types/learning';

// PR14 Swift 現代安全應用線
export const content: LineContent = {
  symbols: [
    {
      id: 'swift-optional',
      lineId: 'swift',
      symbol: 'T? / ?. / ?? / !',
      unicode: 'U+003F',
      renderMode: 'code',
      nameZh: 'Optional 安全家族符號',
      nameEn: 'Optional Type, Chaining, Nil-Coalescing & Force Unwrap',
      spokenZh: '可能為 nil 的型別（T?）、安全取值（?.）、預設補值（??）、強制解包（!）',
      spokenEn: 'optional / nil-coalescing / force unwrap',
      level: 'L1',
      category: 'Swift 空值安全系統',
      summary: 'Swift 將「值可能不存在」強制寫進型別系統（本質是 ML 的 Optional 列舉），杜絕 Objective-C 隱性空指標崩潰。',
      explanation:
        '普通 String 永遠不可能為 nil，只有明確標記 String? 才能為 nil。實務上優先用 ?? 給預設值或 if let 安全解包，盡量避免在執行期可能閃退的強制解包 !。',
      example: {
        expr: 'let name: String? = user?.profile?.nickname\nlet display = name ?? "訪客"',
        renderMode: 'code',
        readingZh: '安全讀取可能不存在的暱稱，若為 nil 則改用 "訪客"。',
      },
    },
    {
      id: 'swift-range',
      lineId: 'swift',
      symbol: '... / ..<',
      unicode: 'U+002E U+002E U+003C',
      renderMode: 'code',
      nameZh: '全閉區間（...）與半開區間（..<）',
      nameEn: 'Closed & Half-Open Range Operators',
      spokenZh: '從 a 到 b（... 包含 b；..< 不含 b）',
      spokenEn: 'closed range / half-open range',
      level: 'L1',
      category: 'Swift 現代語法糖',
      summary: '視覺上極度直覺的區間符號：小於號 < 明確提醒你「右端點不包含」！',
      explanation:
        '對照 Rust 的 0..5 與 0..=5，Swift 選擇 0..<5（一眼看出小於 5）與 0...5（全閉），遍歷陣列索引 for i in 0..<arr.count 幾乎不可能差一越界。',
      example: {
        expr: 'for i in 0..<items.count { print(items[i]) }\nlet grade = 90...100',
        renderMode: 'code',
        readingZh: '走訪從 0 到陣列長度減 1 的索引；下方建立 90 到 100 的全閉分數區間。',
      },
      confusables: [
        { symbol: '.. / ..= (Rust)', targetId: 'rust-range', diff: 'Rust 半開寫 ..、全閉寫 ..=；Swift 半開寫 ..<、全閉寫 ...。' },
      ],
    },
    {
      id: 'swift-shorthand',
      lineId: 'swift',
      symbol: '$0, $1',
      unicode: 'U+0024 U+0030',
      renderMode: 'code',
      nameZh: '閉包簡寫參數（Shorthand Arguments）',
      nameEn: 'Shorthand Closure Argument Names',
      spokenZh: '第 0 個、第 1 個閉包輸入參數',
      spokenEn: 'dollar-zero / first closure argument',
      level: 'L2',
      category: 'Swift 現代語法糖',
      summary: '在簡短閉包中省去參數宣告與 in 關鍵字，直接用 $0、$1 參照依序傳入的參數。',
      explanation:
        '搭配尾隨閉包（Trailing Closure）語法，把 nums.map({ (x) in return x * 2 }) 濃縮成超清爽的 nums.map { $0 * 2 }！',
      example: {
        expr: 'let sorted = scores.filter { $0 >= 60 }.sorted { $0 > $1 }',
        renderMode: 'code',
        readingZh: '篩選出大於等於 60 的分數，再以第一個大於第二個的規則由大到小排序。',
      },
    },
    {
      id: 'swift-inout',
      lineId: 'swift',
      symbol: '&x (inout)',
      unicode: 'U+0026',
      renderMode: 'code',
      nameZh: '可變傳參考標記（inout）',
      nameEn: 'In-Out Parameter Prefix',
      spokenZh: '明確標註此變數會被函式內部就地修改',
      spokenEn: 'inout address prefix',
      level: 'L2',
      category: 'Swift 空值安全系統',
      summary: 'Swift 預設傳值（不可改外部變數）；若函式宣告 inout，呼叫端必須在變數前顯式加上 & 提醒讀者「它會被改掉」。',
      explanation:
        '借鑑 C 語言的 & 視覺提示，但底層受 Swift 安全模型（Copy-In Copy-Out 與獨佔存取檢查）保護，不會產生野指標。',
      example: {
        expr: 'func swapInts(_ a: inout Int, _ b: inout Int) { ... }\nswapInts(&x, &y)',
        renderMode: 'code',
        readingZh: '呼叫 swapInts 時加上 &x 與 &y，一眼看出 x 與 y 的值將被函式就地交換。',
      },
    },
  ],
  patterns: [
    {
      id: 'pat-pr15-1',
      lineId: 'swift',
      level: 'L2',
      category: 'Swift Optional + 尾隨閉包',
      title: '讀懂安全解包與 $0 精簡串接',
      expr: 'let top = (scores?.filter { $0 >= 60 } ?? []).prefix(3)',
      renderMode: 'code',
      readingZh: '若 scores 存在就篩選出及格分數，否則退回空陣列，最後取前 3 筆。',
      tokens: [
        { part: 'scores?.filter', role: '可選鏈呼叫', meaning: 'scores 為 nil 時安全跳過' },
        { part: '{ $0 >= 60 }', role: '簡寫閉包', meaning: '$0 代表陣列中每個元素' },
        { part: '?? []', role: '空值合併', meaning: '若左側為 nil 則改用空陣列 []' },
      ],
      tip: 'Swift 的 ?.、?? 與 TypeScript 完全同源，學會一次就能在前後端與 iOS 通用！',
    },
  ],
};
