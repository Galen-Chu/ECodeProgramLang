# SymboLine 符號車站（ECodeProgramLang）

[![CI](https://github.com/Galen-Chu/ECodeProgramLang/actions/workflows/ci.yml/badge.svg)](https://github.com/Galen-Chu/ECodeProgramLang/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)
[![線上版](https://img.shields.io/badge/線上版-GitHub%20Pages-10b981.svg)](https://galen-chu.github.io/ECodeProgramLang/)

一款受到 [史貝爾的學習天地 (jh-learn.web.app)](https://jh-learn.web.app/) 啟發的**形式與半形式語言分級互動學習 Web App**。以「鐵道車站與演化譜系」為主軸，系統化整理**哲學邏輯、數學語言、程式語言（六大演化系統）、標記／樣式／查詢／定址語法、半形式領域記譜（五線譜・化學・棋譜・IPA・拉邦舞譜），以及人工自然語言（世界語・邏輯語・道本語）**。

---

## 全站架構總覽（6 大月台・65 條路線・413 個核心符號）

全站所有月台與系統皆嚴格依**歷史演化與標準定型年份**由左至右排序（每條路線卡片附年代徽章，教室內附專屬 **📜 演化檔案卡**）：

### 1番線｜哲學邏輯月台（5 條・`c.350 BCE` → `1987`）
- `LG01` (`c.350 BCE`) 傳統三段論與對當方陣線（`A/E/I/O`、`M/S/P`、對當方陣、`∵/∴`）
- `LG02` (`1879`) 命題與一階述詞邏輯線（`¬` `∧` `∨` `→` `↔` `⊕` `⊤` `⊥` `∀` `∃` `∃!` `⇒` `⊢` `⊨`）
- `LG03` (`1918–1963`) 模態・義務與時態邏輯線（`□` `◇` `⥽` `O` `P` `Kₐ` `G` `F`）
- `LG04` (`1934–1969`) 證明論・自然演繹與型別邏輯線（推論橫線、`[P]¹`、`Γ ⇒ Δ`、`Γ ⊢ e : τ`、`→β`、哥德爾編碼 `⌜φ⌝`、力迫法 `⊩`）
- `LG05` (`1965–1987`) 模糊・反事實與線性資源邏輯線（`⊸`、`⊗` vs `&`、`!A`、`□→`、`μ(x) ∈ [0,1]`）

### 2番線｜數學語言月台（7 條・現代數學地基＋公理化定型年代）
- `MA01` (`1874 基石`) 集合・數系與關係線（`∈` `⊆` `∪` `∩` `∅` `∖` `𝒫(A)` `ℕ ℤ ℚ ℝ ℂ` `↦` `∘` `≡` `≈`）
- `MA02` (`1684–1861`) 分析・微積分與離散線（`∑` `∏` `∫` `∂` `∇` `‖v‖` `⌊x⌋` `C(n,k)` `ε` `λ` `ℵ₀`）
- `MA03` (`1880s–1914`) 幾何・拓撲與向量場線（`∥` `⊥` `A°` `Ā` `∂A` `∇·F` `∇×F` `∮` `dx ∧ dy`）
- `MA04` (`1832–1921`) 抽象代數與數論線（`a∣b` `ℤ/nℤ` `N ◁ G` `G ≅ H` `ker/im` `φ(n)`）
- `MA05` (`1858–1933`) 機率統計與矩陣線（`P(A|B)` `E[X]` `~` `⊥⊥` `∝` `Aᵀ` `⟨u,v⟩` `⊗`）
- `MA06` (`1916–1939`) 物理數學・量子狄拉克與訊號變換線（`⟨ψ|φ⟩` `[Â,B̂]` `Tᵘᵥ / δᵢⱼ / εᵢⱼₖ` `ℱ{f}` `f * g`）
- `MA07` (`1945–1976`) 範疇論・圖論與演算法複雜度線（`O / Ω / Θ`、`G=(V,E)`、函子、自然變換 `⇒`、伴隨 `F ⊣ G`）

### 3番線｜程式語言月台（跨語言總線＋七大演化系統，共 30 條）
- **核心公約**：`PR00` (`1957–2020s`) 跨語言通用符號線（賦值／比較、短路邏輯、位元、Regex、泛型、管線）
- **系統一｜硬體描述與數位電路系**：`PR01` VHDL (`1983`) → `PR02` Verilog / SystemVerilog (`1984/2005`)
- **系統二｜系統底層・韌體與形式驗證系**：`PR03` 組合語言與韌體 (`1949`) → `PR04` C / C++ (`1972/1983`) → `PR05` Go (`2009`) → `PR06` Rust (`2010–2015`) → `PR07` Lean 4 (`2013/2021`) → `PR08` Zig (`2016`) → `PR09` Rattle (`2026`)
- **系統三｜物件導向與現代應用系**：`PR10` Ruby (`1995`) → `PR11` Java / C# (`1995/2000`) → `PR12` Kotlin (`2011`) → `PR13` Dart / Flutter (`2011`) → `PR14` Swift (`2014`)
- **系統四｜函數式與數理邏輯系**：`PR15` Lisp / Scheme (`1958/1975`) → `PR16` Erlang / Elixir (`1986/2011`) → `PR17` Haskell (`1990`) → `PR18` OCaml / F# (`1996/2005`)
- **系統五｜高階腳本・Web 與資料分析系**：`PR19` Python (`1991`) → `PR20` Lua (`1993`) → `PR21` R (`1993`) → `PR22` PHP (`1995`) → `PR23` TypeScript / JS (`1995/2012`) → `PR24` Julia (`2012`)
- **系統六｜宣告式查詢・邏輯推論與管線系**：`PR25` Prolog (`1972`) ｜ `PR26` SQL (`1974`) ｜ `PR27` Shell / Bash (`1979/1989`)
- **系統七｜陣列與符號互動系**：`PR28` APL (`1962/1966`) ｜ `PR29` Wolfram／Mathematica (`1988`)——把數學記法本身當成程式語言的兩大嘗試

### 4番線｜標記・樣式與定址語法月台（10 條・`1959` → `2015`）
`MK01` BNF/EBNF (`1959`) → `MK02` Makefile/Dockerfile (`1976/2013`) → `MK03` TeX/LaTeX (`1978/1984`) → `MK04` HTML/XML (`1991/1998`) → `MK05` DOT/SVG/Mermaid (`1991–2014`) → `MK06` URL/URI/Glob/CIDR (`1994`) → `MK07` CSS (`1996`) → `MK08` XPath/JSONPath (`1999/2007`) → `MK09` YAML/Markdown/Cron (`2001/2004`) → `MK10` Protobuf/GraphQL (`2008/2015`)

### 5番線｜半形式與領域記譜月台（10 條・`c.1025` → `1956`）
`NF01` 西洋音樂五線譜與和聲 (`c.1025–17C`) → `NF02` 化學式・週期表與煉金術前身 (`1813/1869`) → `NF03` 盲文點字 Braille (`1824–1837`) → `NF04` 摩斯電碼 Morse (`1838`，含中文電碼) → `NF05` 鐵路號誌 (`1841→1920s`) → `NF06` 棋譜代數 PGN (`1843/1993`) → `NF07` 國際音標 IPA (`1888`) → `NF08` 拉邦舞譜 Labanotation (`1928`，附向量幾何 SVG 圖形) → `NF09` 簡譜（首調數字記譜，`1742→1900s`) → `NF10` 象棋中文棋譜 (`13C→1956`)

### 6番線｜人工自然語言月台（3 條・`1887` → `2001`）
`CL01` 世界語 Esperanto (`1887`) ｜ `CL02` 邏輯語 Lojban (`1955/1987`) ｜ `CL03` 道本語 Toki Pona (`2001`)——人類親手設計的語言：規則構詞、述詞文法與極簡思維的三種哲學。

---

## 核心互動功能

- **🧭 6 條跨月台主題學習路徑（Learning Tracks）與教室闖關步驟**：提供哲學邏輯、現代數學、AI／資料科學、現代全端、硬體系統到形式驗證、跨領域半形式記譜 6 條主題路徑，並於每間教室內建「Step 1 L1 入門 → Step 2 L2 進階 → Step 3 句型拆解 → Step 4 L3 專業 → Step 5 測驗通關」互動步驟與先修路線建議。
- **三級難度分級**：`L1 入門基礎` / `L2 進階核心` / `L3 專業形式`，支援分級篩選、搜尋與進度追蹤。
- **三引擎精準渲染**：KaTeX（邏輯・數學・化學公式）、`JetBrains Mono` 等幅連字（程式與標記語法）、自訂向量 SVG（拉邦舞譜幾何符號）。
- **🏛️ 人類與形式語言演化總覽館（Language Atlas）**：整理非形式自然語言（語系 × 類型學 × 文字）到形式與半形式符號的四層光譜、1936–1987 水平互動演化時間軸（12 個歷史里程碑節點）；6番線人工自然語言（世界語・邏輯語・道本語）已上線，並預留自然語系館擴充藍圖。
- **🧪 四大互動實驗室**：
  - **命題邏輯真值表產生器**：自建遞迴下降解析器，展開所有子公式並判定恆真式（⊤）／矛盾式（⊥）／偶真式。
  - **Regex 即時測試器**：支援 `g`/`i`/`m` 旗標、即時高亮匹配與 `$1/$2/$3` 捕獲群組明細。
  - **跨領域易混淆符號對決**：直球對決 `⊢` vs `⊨`、`∈` vs `⊆`、`??` vs `||`、`**` vs `^` 等經典陷阱。
  - **符號打字練習室**：看名稱打符號本體（Unicode）或 LaTeX 指令，從辨識跨入產出；答對 +3 XP、偷看不計分。
- **教室完整學習閉環**：首頁導覽（含歷史檔案卡）→ 符號總表（3 圓點熟練度＋語音朗讀＋複製 LaTeX/Unicode＋近親符號直跳比較）→ 字卡翻轉 → 整句公式拆解 → 多模式測驗（含模式 C 陷阱專項＋錯題怪獸池），進度自動存於瀏覽器 `localStorage`。

---

## 技術棧與本機執行

- **Frontend**: React 19 + TypeScript 5.7 + Vite 6 + Tailwind CSS v4 + KaTeX + Lucide React

```bash
# 安裝依賴
npm install

# 啟動本機開發伺服器 (預設 http://localhost:5173)
npm run dev

# TypeScript 嚴格檢查 + Vite 正式打包
npm run build

# 預覽正式打包結果
npm run preview

# 程式碼檢查（ESLint）與單元／資料完整性測試（Vitest）
npm run lint
npm test
```

## 部署

- **GitHub Pages（主要，自動）**：`main` 分支 CI 全綠後由 GitHub Actions 自動部署至 <https://galen-chu.github.io/ECodeProgramLang/>。打包採相對路徑（`vite base: './'`）＋ hash 路由，子路徑下可直接運行。
- **Firebase Hosting（備援，手動）**：專案已內建 [firebase.json](./firebase.json)（對應 `dist/` 打包目錄與 SPA 路由重寫）：

```bash
npm install -g firebase-tools
firebase login
firebase use --add    # 綁定您的 Firebase 專案 ID
npm run build
firebase deploy --only hosting
```

更多架構與協作規範請參考 [ARCHITECTURE.md](./ARCHITECTURE.md)、[CLAUDE.md](./CLAUDE.md) 與 [AGENTS.md](./AGENTS.md)。

## 授權

[MIT](./LICENSE) © 2026 Galen Chu
