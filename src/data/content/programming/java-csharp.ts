import type { LineContent } from '../../../types/learning';

// PR11 Java / C# 物件導向線
export const content: LineContent = {
  symbols: [
    {
      id: 'java-csharp-annotation',
      lineId: 'java-csharp',
      symbol: '@Override / [Attr]',
      unicode: 'U+0040',
      renderMode: 'code',
      nameZh: '註解（Java）與屬性標籤（C#）',
      nameEn: 'Annotation (Java) / Attribute (C#)',
      spokenZh: '附掛在類別或方法上的編譯期／反射中繼資料',
      spokenEn: 'annotation / attribute',
      level: 'L1',
      category: 'OOP 中繼資料與封裝',
      summary: '不直接改變運算流程，而是給編譯器或框架（如 Spring / ASP.NET）讀取的宣告式標記。',
      explanation:
        '例如 Java 的 @Override 請編譯器檢查你真的有覆寫父類別方法（避免拼字錯誤）；Spring 的 @GetMapping 與 C# 的 [HttpGet] 則直接把方法綁定成 Web API 路由。',
      example: {
        expr: '@Override\npublic String toString() { ... }  // Java\n\n[HttpGet("/users")]               // C#',
        renderMode: 'code',
        readingZh: '標示覆寫父類方法（Java），或將方法標記為 HTTP GET 路由（C#）。',
      },
    },
    {
      id: 'java-csharp-method-ref',
      lineId: 'java-csharp',
      symbol: 'Class::method',
      unicode: 'U+003A U+003A',
      renderMode: 'code',
      nameZh: 'Java 方法參考（Method Reference）',
      nameEn: 'Method Reference',
      spokenZh: '直接把既有方法當成函式物件傳遞',
      spokenEn: 'method reference',
      level: 'L2',
      category: 'OOP 現代函式語法',
      summary: '把冗長的 Lambda（x -> System.out.println(x)）精簡成 System.out::println。',
      explanation:
        'Java 8 引入函數式 Stream API 時新增的雙冒號語法：也支援建構子參考 User::new，讓物件導向程式碼大幅減少樣板雜訊。',
      example: {
        expr: 'names.stream().map(String::toUpperCase).forEach(System.out::println);',
        renderMode: 'code',
        readingZh: '將串流中每個名字透過方法參考轉為大寫，再逐一傳給 println 印出。',
      },
      confusables: [
        { symbol: ':: (C++/Rust)', targetId: 'cpp-scope', diff: 'C++/Rust 的 :: 是靜態命名空間解析；Java 的 :: 專用來把方法轉成函式介面實例。' },
      ],
    },
    {
      id: 'java-csharp-wildcard',
      lineId: 'java-csharp',
      symbol: '? extends T / ? super T',
      unicode: 'U+003F',
      renderMode: 'code',
      nameZh: 'Java 泛型上下界萬用字元',
      nameEn: 'Bounded Generic Wildcards (PECS)',
      spokenZh: '任意 T 的子類別（共變只讀）；任意 T 的父類別（逆變只寫）',
      spokenEn: 'upper-bounded / lower-bounded wildcard',
      level: 'L3',
      category: 'OOP 型別系統',
      summary: '解決物件導向「Dog 是 Animal，但 List<Dog> 不是 List<Animal>」的經典泛型變異難題。',
      explanation:
        '記住經典口訣 PECS（Producer Extends, Consumer Super）：若容器只用來「讀出」T，寫 ? extends T；若只用來「寫入」T，寫 ? super T。C# 則以宣告端關鍵字 out T / in T 表達相同數學概念！',
      example: {
        expr: 'double sum(List<? extends Number> nums) // 可收 List<Integer> 或 List<Double>',
        renderMode: 'code',
        readingZh: '接受任何元素型別為 Number 子類的串列，並安全讀取其中的數值。',
      },
    },
    {
      id: 'java-csharp-csharp-expr',
      lineId: 'java-csharp',
      symbol: '=> / ??=',
      unicode: 'U+003D U+003E',
      renderMode: 'code',
      nameZh: 'C# 運算式主體（=>）與空值指派（??=）',
      nameEn: 'Expression-Bodied Member & Null-Coalescing Assignment',
      spokenZh: '單行方法／屬性定義（=>）；僅在為 null 時才賦值（??=）',
      spokenEn: 'goes to / null-coalescing assign',
      level: 'L2',
      category: 'OOP 現代函式語法',
      summary: 'C# 大量使用 => 簡化屬性、方法與 LINQ 查詢；??= 則讓延遲初始化只需一行。',
      explanation:
        'Java Lambda 用細箭頭 ->，而 C# 與 JS/TS 統一用胖箭頭 =>。C# 的 cache ??= load() 只在 cache 為 null 時才呼叫 load() 並存入，避免重複計算。',
      example: {
        expr: 'public string FullName => $"{First} {Last}";\ncache ??= LoadConfig();',
        renderMode: 'code',
        readingZh: '用 => 定義唯讀計算屬性 FullName；若 cache 為 null 才載入設定並賦值。',
      },
    },
  ],
  patterns: [
    {
      id: 'pat-pr11-1',
      lineId: 'java-csharp',
      level: 'L2',
      category: 'Java 現代 Stream + 方法參考',
      title: '讀懂泛型邊界與雙冒號串流處理',
      expr: 'List<String> out = users.stream().filter(User::isActive).map(User::getName).toList();',
      renderMode: 'code',
      readingZh: '將使用者清單轉為串流，用方法參考篩選出啟用中的使用者、映射取出名字，再收集成新清單。',
      tokens: [
        { part: 'List<String>', role: '泛型型別', meaning: '元素型別固定為 String 的清單' },
        { part: 'User::isActive', role: '方法參考', meaning: '等價於 u -> u.isActive()' },
        { part: 'User::getName', role: '方法參考', meaning: '等價於 u -> u.getName()' },
      ],
      tip: '看到 Class::method，腦中自動展開成 x -> x.method() 就立刻讀懂！',
    },
  ],
};
