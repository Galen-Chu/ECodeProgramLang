import type { AccentTheme, ProgSystemId } from '../types/learning';

export interface ProgSystemMeta {
  id: ProgSystemId;
  order: string;
  name: string;
  enName: string;
  originSummary: string;
  accent: AccentTheme;
  lineageFlow: string;
}

export const PROG_SYSTEMS: ProgSystemMeta[] = [
  {
    id: 'hardware',
    order: '系統一',
    name: '硬體描述與數位電路系',
    enName: 'Hardware Description & Digital Logic',
    originSummary: '直接承接 1番線布林邏輯閘，用文字描述同時並行運作的實體硬體電路（Ada 派 VHDL 與 C 外觀派 Verilog 雙雄並立）。',
    accent: 'rose',
    lineageFlow: '布林代數／邏輯閘 → VHDL (1983) ｜ Verilog (1984) → SystemVerilog (2005)',
  },
  {
    id: 'systems',
    order: '系統二',
    name: '系統底層・韌體與形式驗證系',
    enName: 'Systems, Firmware & Verified Computing',
    originSummary: '源自馮紐曼架構與 Unix 需求：從組合語言、C/C++ 零開銷控制，演進至 Go 並發、Rust 記憶體安全，再到 Lean 4 與 Rattle 形式驗證。',
    accent: 'orange',
    lineageFlow: 'ASM (1949) → C/C++ (1972) → Go (2009) → Rust (2010) → Lean (2013/2021) → Zig (2016) → Rattle (2026)',
  },
  {
    id: 'oop',
    order: '系統三',
    name: '物件導向與現代應用系',
    enName: 'Object-Oriented & Modern App Platforms',
    originSummary: '融合 Simula 類別建模、Smalltalk 物件訊息與 C 語法外觀，涵蓋 Ruby 優雅表達、Java/C# 企業虛擬機，以及 Kotlin/Swift 現代空值安全。',
    accent: 'sky',
    lineageFlow: 'Simula / Smalltalk → Ruby (1995) ｜ Java/C# (1995/2000) → Kotlin / Dart (2011) → Swift (2014)',
  },
  {
    id: 'functional',
    order: '系統四',
    name: '函數式與數理邏輯系',
    enName: 'Functional & Lambda-Calculus Lineage',
    originSummary: '直接誕生自丘奇 λ-演算與型別論，涵蓋動態括號同像派（Lisp）、高並發 Actor 派（Erlang/Elixir）與靜態純函數派（ML → Haskell）。',
    accent: 'fuchsia',
    lineageFlow: 'λ-演算 (1936) → Lisp (1958) ｜ Erlang/Elixir (1986/2011) ｜ ML → Haskell (1990) / OCaml·F# (1996/2005)',
  },
  {
    id: 'scripting',
    order: '系統五',
    name: '高階腳本・Web 與資料分析系',
    enName: 'High-Level Scripting, Web & Data Science',
    originSummary: '將焦點從機器算力轉向工程師可讀性、統計探索、瀏覽器互動與高效能科學計算。',
    accent: 'cyan',
    lineageFlow: 'Python (1991) ｜ Lua / R (1993) ｜ PHP / JS·TS (1995/2012) ｜ Julia (2012)',
  },
  {
    id: 'declarative',
    order: '系統六',
    name: '宣告式查詢・邏輯推論與管線系',
    enName: 'Declarative Query, Logic Programming & Pipelines',
    originSummary: '只宣告「要什麼結果（What）」而非「步驟（How）」（Prolog 與 SQL 為平行誕生的兩大宣告式支線），或透過 Unix 文字流串接工具。',
    accent: 'emerald',
    lineageFlow: '一階邏輯 → Prolog (1972) ｜ 集合論 → SQL (1974) ｜ Unix sh → Bash (1989)',
  },
  {
    id: 'array',
    order: '系統七',
    name: '陣列與符號互動系',
    enName: 'Array & Symbolic Notation Languages',
    originSummary: '把「數學記法本身」當成程式語言來設計的終極嘗試：APL 以專用符號動詞一次操作整個陣列；Wolfram 以串列、模式與規則重寫承載符號數學。',
    accent: 'fuchsia',
    lineageFlow: 'Iverson《A Programming Language》(1962) → APL\\360 (1966) → J／K 家族 → Mathematica (1988) → Wolfram Language (2013)',
  },
];
