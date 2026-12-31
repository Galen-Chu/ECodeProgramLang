import type { LineContent } from '../../../types/learning';

// PR21 R 統計與資料分析線
export const content: LineContent = {
  symbols: [
    {
      id: 'r-lang-left-assign',
      lineId: 'r-lang',
      symbol: '<-',
      unicode: 'U+003C U+002D',
      renderMode: 'code',
      nameZh: '箭頭賦值運算子',
      nameEn: 'Left Assignment Arrow',
      spokenZh: '將右側運算結果存入左側變數',
      spokenEn: 'gets / assigned to',
      level: 'L1',
      category: 'R 統計核心符號',
      summary: 'R 社群最具辨識度的賦值箭頭（承襲自 S 語言與 APL 鍵盤），刻意將賦值與函式參數名稱 = 區隔。',
      explanation:
        '雖然 R 也能寫 =，但慣例是「變數賦值一律用 <-，函式具名參數一律用 =」（如 mean(x, na.rm = TRUE)），一眼就能分清誰是建立變數、誰是傳參數！',
      example: {
        expr: 'scores <- c(88, 92, 95)\navg <- mean(scores, na.rm = TRUE)',
        renderMode: 'code',
        readingZh: '建立數值向量存入 scores，再計算平均值存入 avg（其中 na.rm = TRUE 是具名參數）。',
      },
      confusables: [
        { symbol: '<- (Go)', targetId: 'go-chan-arrow', diff: '在 Go 中 <- 是並發通道收發；在 R 中 <- 是一般變數賦值。' },
      ],
    },
    {
      id: 'r-lang-formula',
      lineId: 'r-lang',
      symbol: 'y ~ x1 + x2',
      unicode: 'U+007E',
      renderMode: 'code',
      nameZh: '統計模型公式符號（Tilde）',
      nameEn: 'Model Formula Operator',
      spokenZh: 'y 由 x1 與 x2 解釋／建模（依賴於）',
      spokenEn: 'y modeled by x1 plus x2',
      level: 'L1',
      category: 'R 統計核心符號',
      summary: '把 2番線統計記法 ~ 直接搬進程式碼：左側是應變數（目標），右側是自變數（預測特徵）。',
      explanation:
        '在公式語境中，+ 不是算術相加而是「納入該變數」，* 代表「主效果加交互作用」，. 代表「資料表內其他所有欄位」——這套語法成了統計建模的黃金標準！',
      example: {
        expr: 'fit <- lm(salary ~ experience + education, data = df)',
        renderMode: 'code',
        readingZh: '配適線性迴歸模型：以工作經驗與學歷預測薪資。',
      },
    },
    {
      id: 'r-lang-pipe-dollar',
      lineId: 'r-lang',
      symbol: '|> / %>% / $',
      unicode: 'U+007C U+003E',
      renderMode: 'code',
      nameZh: '資料管線（|> / %>%）與欄位提取（$）',
      nameEn: 'Data Pipeline & Column Extraction',
      spokenZh: '把資料框送往下一道清理步驟；$ 取出資料框的指定欄位',
      spokenEn: 'pipe into / dollar column access',
      level: 'L2',
      category: '資料框與分析管線',
      summary: 'tidyverse 推動的 %>% 與 R 4.1 原生 |> 讓資料清理像流水線一樣從左讀到右；$ 直接抽取欄位向量。',
      explanation:
        '若直接寫 df$age，就是從資料框 df 抽取出 age 這整條欄位向量，可立刻丟進 mean(df$age) 或畫直方圖。',
      example: {
        expr: 'df |> filter(age >= 18) |> summarize(avg = mean(score))\nmean(df$score)',
        renderMode: 'code',
        readingZh: '先篩選成年資料再計算平均分數；下方用 $ 直接提取 score 欄位取平均。',
      },
    },
    {
      id: 'r-lang-matmul-in',
      lineId: 'r-lang',
      symbol: '%*% / %in%',
      unicode: 'U+0025',
      renderMode: 'code',
      nameZh: '百分號中綴運算子（矩陣乘／集合屬於）',
      nameEn: 'Infix Operators (Matrix Multiply / Membership)',
      spokenZh: '矩陣乘法（%*%）；元素是否屬於向量（%in%）',
      spokenEn: 'matrix multiply / is in',
      level: 'L2',
      category: '資料框與分析管線',
      summary: 'R 用成對百分號 %...% 定義特殊中綴運算子：* 是逐元素乘、%*% 是線代矩陣乘，%in% 對應數學 ∈。',
      explanation:
        '這種設計極具擴充性，連 R 套件開發者都能自己用 `%myop%` 定義全新的中綴符號（像 %>% 正是如此誕生的）！',
      example: {
        expr: 'C <- A %*% B\nselected <- df[df$city %in% c("Taipei", "Tainan"), ]',
        renderMode: 'code',
        readingZh: '計算矩陣 A 與 B 的線代乘積；下方篩選城市屬於台北或台南的資料列。',
      },
    },
  ],
  patterns: [
    {
      id: 'pat-pr14-1',
      lineId: 'r-lang',
      level: 'L2',
      category: 'R 資料管線與統計模型',
      title: '串聯資料清理與線性迴歸公式',
      expr: 'model <- df |> subset(city %in% c("TPE", "TNN")) |> lm(price ~ area + rooms, data = _)',
      renderMode: 'code',
      readingZh: '把資料框篩選出台北與台南樣本後，送進線性模型以面積與房數預測價格，結果存入 model。',
      tokens: [
        { part: '<-', role: '箭頭賦值', meaning: '將最終模型物件存入變數 model' },
        { part: '|>', role: '原生管線', meaning: '將前步資料流直接傳給下一步（_ 為佔位符）' },
        { part: 'price ~ area + rooms', role: '統計模型公式', meaning: '以 area 與 rooms 作為預測變數配適 price' },
      ],
      tip: '在 R 裡把 |> 念作「接著送去」、把 ~ 念作「由…解釋」，程式碼就跟統計論文一模一樣！',
    },
  ],
};
