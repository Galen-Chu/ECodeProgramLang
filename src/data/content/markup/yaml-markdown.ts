import type { LineContent } from '../../../types/learning';

// MK09 YAML・Markdown 與 Cron 線
export const content: LineContent = {
  symbols: [
    {
      id: 'yaml-markdown-yaml-block',
      lineId: 'yaml-markdown',
      symbol: '| vs > (YAML)',
      unicode: 'U+007C / U+003E',
      renderMode: 'code',
      nameZh: 'YAML 多行字串區塊（保留換行 |／折疊成空白 >）',
      nameEn: 'YAML Literal (|) vs Folded (>) Block Scalars',
      spokenZh: '豎線 | 原樣保留每一行換行；大於 > 把單次換行折疊成空白',
      spokenEn: 'literal block / folded block',
      level: 'L2',
      category: 'YAML 設定檔語法',
      summary: '在 GitHub Actions、Docker Compose、Kubernetes 設定檔天天出現的多行文字控制符號。',
      explanation:
        '寫多行 Shell 腳本（run: |）務必用豎線 | 保留換行；寫一段很長的敘述文字但想在原始檔折行排版時，用大於號 > 讓解析器自動接成一行。加負號 |- 則順便去掉尾端多餘換行！',
      example: {
        expr: 'run: |\n  npm ci\n  npm run build',
        renderMode: 'code',
        readingZh: '使用 | 保留精確換行，讓兩行指令依序獨立執行。',
      },
    },
    {
      id: 'yaml-markdown-yaml-anchor',
      lineId: 'yaml-markdown',
      symbol: '&anchor / *alias / <<: *',
      unicode: 'U+0026 / U+002A',
      renderMode: 'code',
      nameZh: 'YAML 錨點（&）、參照（*）與合併鍵（<<）',
      nameEn: 'YAML Anchors, Aliases & Merge Key',
      spokenZh: '用 & 替設定區塊取名存檔，再用 * 或 <<: * 重複引用合併',
      spokenEn: 'anchor / alias / merge key',
      level: 'L3',
      category: 'YAML 設定檔語法',
      summary: '消除大型設定檔重複貼上的 DRY 神器：長得像 C 語言取址 & 與解參考 *，概念也幾乎一模一樣！',
      explanation:
        '先在共用區塊標上 &defaults，之後在各個服務下寫 <<: *defaults 就能繼承全部預設欄位，再只覆寫不同的那幾行。',
      example: {
        expr: 'base: &defaults\n  timeout: 30\nserviceA:\n  <<: *defaults\n  port: 8080',
        renderMode: 'code',
        readingZh: '定義錨點 defaults，讓 serviceA 直接合併繼承 timeout: 30 並補上自己的 port。',
      },
    },
    {
      id: 'yaml-markdown-markdown',
      lineId: 'yaml-markdown',
      symbol: '# / ** / ` / [txt](url)',
      unicode: 'U+0023 / U+0060',
      renderMode: 'code',
      nameZh: 'Markdown 輕量標記符號',
      nameEn: 'Markdown Lightweight Markup',
      spokenZh: '# 標題層級、** 粗體、` 行內程式碼、[文字](網址) 超連結',
      spokenEn: 'heading / bold / inline code / link',
      level: 'L1',
      category: 'Markdown 文件語法',
      summary: '設計成「不經渲染當純文字看也很舒服」的文件標記語言，統治了 README、筆記軟體與 AI 對話介面。',
      explanation:
        '三顆反引號 ```lang 可開啟帶語法高亮的程式碼區塊；> 開頭是引用；前面加驚嘆號 ![alt](img.png) 則把連結變成嵌入圖片。',
      example: {
        expr: '## 重點整理\n請參考 [官方文件](https://example.com) 並執行 `npm run dev`。',
        renderMode: 'code',
        readingZh: '建立二級標題，包含一段帶超連結與行內程式碼標記的說明文字。',
      },
    },
    {
      id: 'yaml-markdown-cron',
      lineId: 'yaml-markdown',
      symbol: '*/5 9-18 * * 1-5',
      unicode: 'U+002A U+002F',
      renderMode: 'code',
      nameZh: 'Cron 排程五欄微語法',
      nameEn: 'Cron Schedule Expression',
      spokenZh: '分・時・日・月・週：* 表每個、*/n 表每隔 n、a-b 表區間、a,b 表列舉',
      spokenEn: 'cron every 5 minutes, 9–18, Mon–Fri',
      level: 'L2',
      category: '排程微語言（Cron）',
      summary: '僅用五格空白分隔的符號，就能精確描述任何週期性自動化任務的觸發時間表。',
      explanation:
        '五欄由左到右口訣「分時日月週」（0–59、0–23、1–31、1–12、0–6/週日到週六）：*/5 代表「每 5 單位一次」，1-5 代表「週一到週五」。',
      example: {
        expr: '*/15 9-18 * * 1-5  # 週一至週五 9:00–18:59，每 15 分鐘執行一次',
        renderMode: 'code',
        readingZh: '在上班日（1-5）的上午 9 點到晚上 6 點期間，每 15 分鐘觸發一次排程。',
      },
    },
  ],
  patterns: [
    {
      id: 'pat-mk05-1',
      lineId: 'yaml-markdown',
      level: 'L2',
      category: 'CI/CD YAML + Cron 實戰',
      title: '結合 YAML 區塊與 Cron 排程的工作流設定',
      expr: 'on:\n  schedule:\n    - cron: "0 9 * * 1-5"\njobs:\n  run: |\n    echo "Morning report"',
      renderMode: 'code',
      readingZh: '設定於每週一至週五早上 9:00 整自動觸發工作，並透過 YAML | 多行區塊執行腳本指令。',
      tokens: [
        { part: '- cron:', role: 'YAML 清單項', meaning: '短橫線 - 代表陣列中的一個項目' },
        { part: '0 9 * * 1-5', role: 'Cron 排程', meaning: '0 分、9 時、每日、每月、週一至週五' },
        { part: 'run: |', role: '保留換行區塊', meaning: '下方縮排內容保留換行交給 Shell 執行' },
      ],
      tip: '這段短短 6 行同時用到了 YAML 縮排、清單 -、區塊 | 與 Cron 微語法！',
    },
  ],
};
