import type { ReadingPattern } from '../types/learning';

export const READING_PATTERNS: ReadingPattern[] = [
  // LG01
  {
    id: 'pat-lg01-1',
    lineId: 'fol',
    level: 'L1',
    category: '全稱條件句型',
    title: '「所有的 A 都是 B」標準結構',
    expr: '\\forall x\\, (A(x) \\to B(x))',
    renderMode: 'katex',
    readingZh: '對任意個體 x 而言，如果 x 滿足性質 A，那麼 x 必定滿足性質 B。',
    tokens: [
      { part: '\\forall x', renderMode: 'katex', role: '全稱量詞', meaning: '對論域中的每一個 x' },
      { part: 'A(x)', renderMode: 'katex', role: '前件述詞', meaning: 'x 具有性質 A' },
      { part: '\\to', renderMode: 'katex', role: '條件連接詞', meaning: '如果…那麼…' },
      { part: 'B(x)', renderMode: 'katex', role: '後件述詞', meaning: 'x 具有性質 B' },
    ],
    tip: '口訣：「全稱 ∀ 配箭頭 →，存在 ∃ 配合取 ∧」。切勿寫成 ∀x (A(x) ∧ B(x))。',
  },
  {
    id: 'pat-lg01-2',
    lineId: 'fol',
    level: 'L2',
    category: '量詞順序差異',
    title: '交換 ∀ 與 ∃ 會徹底改變語意',
    expr: '\\forall x\\, \\exists y\\, L(x, y) \\quad \\not\\equiv \\quad \\exists y\\, \\forall x\\, L(x, y)',
    renderMode: 'katex',
    readingZh: '「每個人都有某個他愛的人」（各愛各的）不等於「存在某個特定的人，被所有人愛著」。',
    tokens: [
      { part: '\\forall x\\, \\exists y', renderMode: 'katex', role: 'y 依賴 x', meaning: '針對不同的 x，可以挑選不同的 y' },
      { part: '\\not\\equiv', renderMode: 'katex', role: '非等價', meaning: '兩者在邏輯上不等價' },
      { part: '\\exists y\\, \\forall x', renderMode: 'katex', role: '固定單一 y', meaning: '先固定同一個 y，對所有 x 都成立' },
    ],
    tip: '閱讀多重量詞時，永遠「從左到右」依序固定變數：右邊的量詞可以根據左邊已選的值做變化。',
  },
  {
    id: 'pat-lg01-3',
    lineId: 'fol',
    level: 'L3',
    category: '元邏輯定理',
    title: '可靠性與完備性陳述',
    expr: '\\Gamma \\vdash \\varphi \\iff \\Gamma \\models \\varphi',
    renderMode: 'katex',
    readingZh: '從前提集合 Γ 能在系統中推導出 φ（語法），若且唯若在所有讓 Γ 為真的模型中 φ 都為真（語意）。',
    tokens: [
      { part: '\\Gamma', renderMode: 'katex', role: '前提集合', meaning: '一組作為出發點的前提公式' },
      { part: '\\vdash', renderMode: 'katex', role: '語法推導', meaning: '有限步推論規則可證明' },
      { part: '\\iff', renderMode: 'katex', role: '元層次等價', meaning: '若且唯若' },
      { part: '\\models', renderMode: 'katex', role: '語意後承', meaning: '在所有模型解釋下必然為真' },
    ],
    tip: '哥德爾完備性定理證明了一階邏輯滿足這個雙向等價，把「符號證明」和「模型真理」搭起橋樑。',
  },

  // LG02
  {
    id: 'pat-lg02-1',
    lineId: 'modal',
    level: 'L2',
    category: '模態對偶結構',
    title: '必然與可能的互換翻譯',
    expr: '\\Box P \\equiv \\neg \\Diamond \\neg P',
    renderMode: 'katex',
    readingZh: '「P 必然為真」等價於「P 不可能為假（並非可能非 P）」。',
    tokens: [
      { part: '\\Box P', renderMode: 'katex', role: '必然命題', meaning: '所有可達世界皆為真' },
      { part: '\\neg \\Diamond', renderMode: 'katex', role: '否定可能', meaning: '不存在任何可能世界使得…' },
      { part: '\\neg P', renderMode: 'katex', role: '否定原命題', meaning: 'P 為假' },
    ],
    tip: '模態算子 □/◇ 與一階量詞 ∀/∃ 遵循一模一樣的否定交換律！',
  },
  {
    id: 'pat-lg02-2',
    lineId: 'modal',
    level: 'L3',
    category: '時態規格書寫',
    title: '系統回應性（Liveness）公式',
    expr: '\\mathbf{G}(\\text{req} \\to \\mathbf{F}\\,\\text{ack})',
    renderMode: 'katex',
    readingZh: '在系統運行的任何時刻（永遠如此），只要收到請求（req），未來終將回傳確認（ack）。',
    tokens: [
      { part: '\\mathbf{G}', renderMode: 'katex', role: 'Globally', meaning: '對所有未來時間點都成立' },
      { part: '\\text{req} \\to', renderMode: 'katex', role: '觸發條件', meaning: '每當請求發生時' },
      { part: '\\mathbf{F}\\,\\text{ack}', renderMode: 'katex', role: 'Eventually', meaning: '有限步之後終將出現回應' },
    ],
    tip: '把 G 念作「永遠保持」、把 F 念作「終有一天會」，就能流暢閱讀工程形式驗證規格。',
  },

  // MA01
  {
    id: 'pat-ma01-1',
    lineId: 'set-theory',
    level: 'L1',
    category: '集合建構式（Set-Builder）',
    title: '標準集合建構式讀法',
    expr: 'S = \\{ x \\in \\mathbb{Z} \\mid x > 0 \\land x \\equiv 0 \\pmod{2} \\}',
    renderMode: 'katex',
    readingZh: '集合 S 是由「所有滿足『大於 0 且模 2 餘 0』的整數 x」構成的集合（即正偶數集）。',
    tokens: [
      { part: 'x \\in \\mathbb{Z}', renderMode: 'katex', role: '元素來源', meaning: '從整數集合中取出的元素 x' },
      { part: '\\mid', renderMode: 'katex', role: '條件分隔線', meaning: '念作「使得」（such that），有時寫冒號 :' },
      { part: 'x > 0 \\land x \\equiv 0 \\pmod{2}', renderMode: 'katex', role: '篩選條件', meaning: '正數且為偶數' },
    ],
    tip: '遇到大括號內的豎線 | 或冒號 :，統一把它翻成中文的「使得／滿足」，整句馬上就通了！',
  },
  {
    id: 'pat-ma01-2',
    lineId: 'set-theory',
    level: 'L2',
    category: '函數完整宣告',
    title: '區分 →（集合）與 ↦（元素）',
    expr: 'f: \\mathbb{R} \\to [0, \\infty),\\quad x \\mapsto x^2',
    renderMode: 'katex',
    readingZh: '函數 f 將實數集映至非負實數區間，把每個實數 x 對應到它的平方 x²。',
    tokens: [
      { part: 'f: \\mathbb{R} \\to [0, \\infty)', renderMode: 'katex', role: '函數簽名', meaning: '定義域為 ℝ，對應域為 [0, ∞)' },
      { part: 'x \\mapsto x^2', renderMode: 'katex', role: '對應規則', meaning: '具體輸入 x 送往輸出 x²' },
    ],
    tip: '第一段告訴你「型別簽名」，第二段告訴你「實際公式」，跟程式語言的函式定義完全對應。',
  },

  // MA02
  {
    id: 'pat-ma02-1',
    lineId: 'analysis',
    level: 'L2',
    category: '極限 ε-δ 定義',
    title: '拆解大一微積分魔王句型',
    expr: '\\forall \\varepsilon > 0,\\; \\exists \\delta > 0,\\; (0 < |x - a| < \\delta \\implies |f(x) - L| < \\varepsilon)',
    renderMode: 'katex',
    readingZh: '不管你要求輸出誤差 ε 多小，我都找得到夠小的輸入距離 δ，只要 x 靠近 a（距離小於 δ），f(x) 就會落在 L 的 ε 誤差內。',
    tokens: [
      { part: '\\forall \\varepsilon > 0', renderMode: 'katex', role: '挑戰者出題', meaning: '對方任意指定多嚴格的誤差標準 ε' },
      { part: '\\exists \\delta > 0', renderMode: 'katex', role: '證明者回應', meaning: '我都能給出對應的鄰近半徑 δ' },
      { part: '0 < |x - a| < \\delta', renderMode: 'katex', role: '輸入夠近', meaning: 'x 靠近但不必等於 a' },
      { part: '|f(x) - L| < \\varepsilon', renderMode: 'katex', role: '輸出達標', meaning: '函數值與極限 L 的差距小於 ε' },
    ],
    tip: '把 ε-δ 想像成一場「你出誤差標準 ε，我給範圍 δ 來接招」的雙人遊戲，瞬間不再抽象！',
  },
  {
    id: 'pat-ma02-2',
    lineId: 'analysis',
    level: 'L3',
    category: '機器學習梯度更新',
    title: '梯度下降公式讀法',
    expr: '\\theta_{t+1} = \\theta_t - \\eta \\nabla_\\theta \\mathcal{L}(\\theta_t)',
    renderMode: 'katex',
    readingZh: '下一步參數 θ_{t+1}，等於目前參數 θ_t 往損失函數 ℒ 的梯度反方向走一步（步長為學習率 η）。',
    tokens: [
      { part: '\\theta_t', renderMode: 'katex', role: '模型權重', meaning: '第 t 步的參數向量' },
      { part: '- \\eta', renderMode: 'katex', role: '負號＋學習率', meaning: '往「下降」方向移動，乘上步長 η' },
      { part: '\\nabla_\\theta \\mathcal{L}', renderMode: 'katex', role: '損失梯度', meaning: '損失函數對參數 θ 的偏導向量' },
    ],
    tip: '梯度 ∇ 指向「上升最快」方向，所以加上負號就是「下山最快」方向。',
  },

  // PR00
  {
    id: 'pat-pr00-1',
    lineId: 'prog-universal',
    level: 'L2',
    category: '正規表達式拆解',
    title: '密碼強度驗證 Regex 逐段讀法',
    expr: '^(?=.*[A-Z])(?=.*\\d).{8,}$',
    renderMode: 'code',
    readingZh: '整個字串至少 8 個字元，且內部必須至少含一個大寫字母與一個數字。',
    tokens: [
      { part: '^ ... $', renderMode: 'code', role: '首尾錨點', meaning: '從頭到尾完整比對整串密碼' },
      { part: '(?=.*[A-Z])', renderMode: 'code', role: '正向先行斷言 1', meaning: '往後偷看：任意位置必含大寫字母' },
      { part: '(?=.*\\d)', renderMode: 'code', role: '正向先行斷言 2', meaning: '往後偷看：任意位置必含數字' },
      { part: '.{8,}', renderMode: 'code', role: '長度量詞', meaning: '實際消耗至少 8 個任意字元' },
    ],
    tip: '把每個 (?=...) 當作一張獨立的「安檢清單」，最後的 .{8,} 才真正吃掉字元。',
  },

  // PR01 Python
  {
    id: 'pat-pr01-1',
    lineId: 'python',
    level: 'L2',
    category: '推導式＋海象運算子',
    title: '一行過濾並重用計算結果',
    expr: 'valid = [y for x in raw if (y := parse(x)) is not None]',
    renderMode: 'code',
    readingZh: '走訪 raw 的每個 x，先呼叫 parse(x) 並存入 y，只要 y 不是 None 就收進 valid 清單。',
    tokens: [
      { part: '[y for x in raw ...]', renderMode: 'code', role: '串列推導式', meaning: '對應數學集合建構式 {y | x ∈ raw}' },
      { part: '(y := parse(x))', renderMode: 'code', role: '海象賦值', meaning: '算一次 parse(x) 同時綁定給 y，避免重複運算' },
      { part: 'is not None', renderMode: 'code', role: '身分檢查', meaning: '精確排除 None（保留 0 或空字串）' },
    ],
    tip: 'Python 的串列推導式語法就是直接借鑑數學的集合建構式！',
  },

  // PR02 TS/JS
  {
    id: 'pat-pr02-1',
    lineId: 'typescript',
    level: 'L2',
    category: '空值防禦管線',
    title: '安全取值＋預設值組合技',
    expr: 'const title = res?.data?.items?.[0]?.title ?? "Untitled";',
    renderMode: 'code',
    readingZh: '層層安全讀取回應中的第一筆項目標題，只要中間任何一層為空，就溫和回傳 "Untitled"。',
    tokens: [
      { part: '?.', renderMode: 'code', role: '可選屬性', meaning: '左側為空就短路為 undefined' },
      { part: '?.[0]', renderMode: 'code', role: '可選索引', meaning: '陣列存在時才取第 0 筆' },
      { part: '?? "Untitled"', renderMode: 'code', role: '空值合併', meaning: '僅在結果為 null/undefined 時補上預設文字' },
    ],
    tip: '遇到巢狀 API JSON 回傳，?. 與 ?? 幾乎永遠是最佳搭檔。',
  },

  // PR03 Rust
  {
    id: 'pat-pr03-1',
    lineId: 'rust',
    level: 'L3',
    category: '泛型＋生命週期＋Result',
    title: '看懂經典 Rust 函式簽名',
    expr: "fn find_key<'a, T: Eq>(items: &'a [T], target: &T) -> Option<&'a T>",
    renderMode: 'code',
    readingZh: '宣告帶生命週期 \'a 與相等約束 T: Eq 的函式：借用切片與目標值，可能回傳指向切片內部的元素借用。',
    tokens: [
      { part: "<'a, T: Eq>", renderMode: 'code', role: '泛型與約束', meaning: '宣告生命週期參數 \'a 與必須可比較的型別 T' },
      { part: "items: &'a [T]", renderMode: 'code', role: '帶壽命切片借用', meaning: '借用一份壽命為 \'a 的 T 切片' },
      { part: "-> Option<&'a T>", renderMode: 'code', role: '安全回傳值', meaning: '找不到回 None，找到回 Some(參考)，且不比 items 活更久' },
    ],
    tip: '閱讀 Rust 簽名時，先把 \'a 暫時在腦中遮住讀懂主幹，再看 \'a 把哪兩個輸入與輸出綁在一起！',
  },

  // PR04 Haskell
  {
    id: 'pat-pr04-1',
    lineId: 'haskell',
    level: 'L3',
    category: '型別簽名＋組合子',
    title: '從型別簽名反推函式用途',
    expr: 'pipeline :: (Ord a, Num a) => [a] -> Maybe a',
    renderMode: 'code',
    readingZh: 'pipeline 具有型別：只要 a 既是數字又能比大小，就吃進一個 a 的串列，安全回傳可能存在的單一結果 Maybe a。',
    tokens: [
      { part: '::', renderMode: 'code', role: '型別宣告', meaning: '念作「具有型別」' },
      { part: '(Ord a, Num a) =>', renderMode: 'code', role: '多重約束', meaning: '型別 a 必須同時實作排序與數值介面' },
      { part: '[a] -> Maybe a', renderMode: 'code', role: '輸入與安全輸出', meaning: '串列輸入，可能成功 (Just) 或為空 (Nothing)' },
    ],
    tip: '在 Haskell 裡，只要看懂 ::、=>、-> 三個符號，光讀型別簽名就能猜中函式八成行為。',
  },

  // PR05 C/C++
  {
    id: 'pat-pr05-1',
    lineId: 'cpp',
    level: 'L2',
    category: '指標與常數參考',
    title: '拆解 C++ 指標、參考與命名空間',
    expr: 'const Node* cur = &head; while (cur) { std::cout << cur->val; cur = cur->next; }',
    renderMode: 'code',
    readingZh: '宣告指向唯讀節點的指標 cur 指向 head 的位址；只要非空，就印出指標成員 val 並移往 next。',
    tokens: [
      { part: 'const Node* cur', renderMode: 'code', role: '唯讀指標', meaning: 'cur 是指向唯讀 Node 的指標（可移動指標，不能改節點內容）' },
      { part: '&head', renderMode: 'code', role: '取址運算', meaning: '取得變數 head 的記憶體位址' },
      { part: 'std::cout <<', renderMode: 'code', role: '串流輸出', meaning: '從標準命名空間呼叫 cout 並送出資料' },
      { part: 'cur->next', renderMode: 'code', role: '指標取成員', meaning: '等同 (*cur).next' },
    ],
    tip: 'C++ 宣告型別建議「從變數名稱由右往左讀」：cur is a pointer (*) to Node that is const。',
  },

  // MA03 Probability & Matrix
  {
    id: 'pat-ma03-1',
    lineId: 'prob-stat',
    level: 'L2',
    category: '貝葉斯推論句型',
    title: '讀懂機器學習論文中的後驗正比式',
    expr: 'P(\\theta \\mid D) \\propto \\prod_{i=1}^{n} P(x_i \\mid \\theta)\\, P(\\theta)',
    renderMode: 'katex',
    readingZh: '在觀測資料 D 之下參數 θ 的後驗機率，正比於各獨立樣本 xᵢ 的概似連乘積，再乘上參數的先驗分佈。',
    tokens: [
      { part: 'P(\\theta \\mid D)', renderMode: 'katex', role: '後驗機率', meaning: '看到資料 D 後對參數 θ 的最新信念' },
      { part: '\\propto', renderMode: 'katex', role: '正比於', meaning: '忽略與 θ 無關的正規化分母常數' },
      { part: '\\prod_{i=1}^{n} P(x_i \\mid \\theta)', renderMode: 'katex', role: '聯合概似', meaning: '假設樣本 i.i.d.，將各筆資料機率相乘' },
      { part: 'P(\\theta)', renderMode: 'katex', role: '先驗分佈', meaning: '看資料之前對參數 θ 的預設分佈' },
    ],
    tip: '實務上常對兩邊取對數 log，把連乘 ∏ 轉成好微分的求和 ∑！',
  },

  // PR06 Go
  {
    id: 'pat-pr06-1',
    lineId: 'go',
    level: 'L2',
    category: 'Goroutine 與通道',
    title: '讀懂 Go 並發工作管線',
    expr: 'func worker(jobs <-chan int, results chan<- int) { for j := range jobs { results <- j * 2 } }',
    renderMode: 'code',
    readingZh: '宣告只從 jobs 讀取、只往 results 寫入的工作函式：持續從通道讀出工作 j，算完 j*2 送進結果通道。',
    tokens: [
      { part: 'jobs <-chan int', renderMode: 'code', role: '唯讀通道', meaning: '箭頭離開 chan：此函式只能從 jobs 接收資料' },
      { part: 'results chan<- int', renderMode: 'code', role: '唯寫通道', meaning: '箭頭指進 chan：此函式只能往 results 送出資料' },
      { part: 'j := range jobs', renderMode: 'code', role: '通道迭代', meaning: '不斷接收直到通道被 close()' },
      { part: 'results <- j * 2', renderMode: 'code', role: '送出結果', meaning: '將計算值推入 results 通道' },
    ],
    tip: '只要盯著箭頭 <- 指進還是指出 chan，就絕不會搞混唯讀或唯寫通道！',
  },

  // PR07 SQL
  {
    id: 'pat-pr07-1',
    lineId: 'sql',
    level: 'L2',
    category: '現代 PostgreSQL 查詢',
    title: '組合 JSON 擷取、型別轉換與模糊比對',
    expr: "SELECT meta->>'city' AS city, (meta->>'score')::int AS pts FROM logs WHERE tag LIKE 'prod_%' AND err IS NULL;",
    renderMode: 'code',
    readingZh: '從 logs 表的 JSON 欄位取出城市文字與轉成整數的分數，僅保留 tag 以 prod_ 開頭且沒有錯誤的紀錄。',
    tokens: [
      { part: "meta->>'city'", renderMode: 'code', role: 'JSON 取文字', meaning: '雙箭頭直接取出純文字而非帶引號的 JSON 字串' },
      { part: '::int', renderMode: 'code', role: '型別轉換', meaning: '把取出的文字強制轉為整數以利排序加總' },
      { part: "LIKE 'prod_%'", renderMode: 'code', role: '模糊篩選', meaning: '匹配以 prod_ 開頭後接任意長度的標籤' },
      { part: 'IS NULL', renderMode: 'code', role: '空值判斷', meaning: 'SQL 中不可寫 err = NULL，必須用 IS NULL' },
    ],
    tip: '在 SQL 遇到 ->> 後接 ::type，代表先抽純文字再轉數值或日期。',
  },

  // PR08 Shell
  {
    id: 'pat-pr08-1',
    lineId: 'shell',
    level: 'L2',
    category: '終端機管線與重導向',
    title: '拆解經典部署與日誌監控指令',
    expr: 'npm run build > "build-$(date +%F).log" 2>&1 && echo "OK" || tail -n 20 *.log',
    renderMode: 'code',
    readingZh: '執行建置並把正常與錯誤訊息合併存進含今日日期的日誌檔；成功就印 OK，失敗就印出日誌最後 20 行。',
    tokens: [
      { part: '$(date +%F)', renderMode: 'code', role: '命令替換', meaning: '先執行 date 取得 YYYY-MM-DD 嵌入檔名' },
      { part: '> "..." 2>&1', renderMode: 'code', role: '雙通道合併存檔', meaning: '正常輸出 (1) 與錯誤輸出 (2) 全部寫進該檔案' },
      { part: '&& echo "OK"', renderMode: 'code', role: '成功接續', meaning: '退出碼為 0 才印出 OK' },
      { part: '|| tail -n 20', renderMode: 'code', role: '失敗補救', meaning: '前一步失敗時自動顯示最後 20 行方便除錯' },
    ],
    tip: '閱讀長串 Shell 指令時，先找 &&、||、| 把指令切成幾段，每段獨立看就非常清晰！',
  },
];
