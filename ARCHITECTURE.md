# SymboLine Architecture & Curriculum Design

## 1. Conceptual Framework: The Four-Layer Language Spectrum

SymboLine organizes human symbolic communication along an evolutionary continuum documented inside the in-app **Language Evolution Atlas** (`src/components/LanguageAtlasView.tsx`):

| Layer | Category | Classification Axes | Status in SymboLine |
| :--- | :--- | :--- | :--- |
| **Layer 1** | Informal Natural Languages | Genealogical family × Typology × Writing system | Documented as evolutionary substrate / metalanguage |
| **Layer 2** | Semi-Formal Specialized Notations | Domain prescriptive notation (Nelson Goodman, *Languages of Art*, 1968) | **Live — Platform 5 (`5番線`)** |
| **Layer 3** | Constructed Human Languages (Conlangs) | Engineered grammar for human speech (Esperanto, Lojban) | **Live — Platform 6 (`6番線`)** |
| **Layer 4** | Formal Languages | Zero-ambiguity alphabet + grammar + formal semantics | **Live — Platforms 1–4 (`1番線`–`4番線`)** |

## 2. Chronological Curriculum Model

Every platform is ordered chronologically so learners absorb **why** a symbol was invented before memorizing **what** it means:
- **Platform 1 (Logic)**: Aristotelian Syllogisms (`c.350 BCE`) → Frege First-Order Logic (`1879`) → Modal/Deontic/Temporal (`1918–1963`) → Proof Theory & Curry-Howard (`1934–1969`) → Fuzzy, Counterfactual & Linear Resource Logic (`1965–1987`).
- **Platform 2 (Math)**: Set Theory foundational grammar (`1874`) → Analysis & Calculus (`1684–1861`) → Geometry, Topology & Vector Fields (`1880s–1914`) → Abstract Algebra & Number Theory (`1832–1921`) → Probability & Matrices (`1858–1933`) → Quantum Dirac & Integral Transforms (`1916–1939`) → Category Theory, Graphs & Complexity (`1945–1976`).
- **Platform 3 (Programming)**: Cross-language Universal Core (`PR00`) followed by **7 Evolutionary Systems** (Hardware HDL, Systems/Firmware/Verification, Managed OOP, Functional/λ-Calculus, High-Level Scripting/Web/Data, Declarative Query/Logic/Pipelines, Array & Symbolic Notation), supplemented by a 12-milestone visual timeline (`1936` Turing/Church → `1987` Perl).
- **Platform 4 (Domain Formal Languages)**: Strictly non-Turing-complete formal grammars ordered `1959` (BNF/EBNF) → `2015` (Protobuf/GraphQL).
- **Platform 5 (Semi-Formal Notations)**: Music Staff (`c.1025`) → Chemistry (`1813`) → Braille (`1824–1837`) → Morse (`1838`) → Railway Signalling (`1841→1920s`) → Chess PGN (`1843`) → IPA (`1888`) → Labanotation (`1928`) → Jianpu (`1742→1900s`) → Xiangqi Notation (`13C→1956`).
- **Platform 6 (Conlangs)**: Esperanto regular morphology (`1887`) → Lojban predicate grammar (`1955/1987`) → Toki Pona minimalist syntax (`2001`).

## 3. Component & Rendering Pipeline

```text
App.tsx (view state: hub | tracks | line | progress | labs | atlas + activeSymbol modal)
 ├── StationHub.tsx          — Platform/line directory, global search (lines, symbols, patterns), sticky platform menu, broadcast ticker
 ├── LearningTracksView.tsx  — 17 curated tracks (data: src/data/learningTracks.ts)
 ├── LanguageAtlasView.tsx   — Spectrum guide, 1936–1987 EvolutionTreePanel, Platform 4 inventory
 ├── LabsHubView.tsx         — TruthTableLab, RegexTesterLab, ConfusableDuelLab, TypingLab
 ├── ProgressView.tsx        — XP, level titles, streaks, badges, Mistake Monster pool
 ├── LineClassroom.tsx       — 6-tab classroom per line:
 │    ├── Home               — Mascot, LineHistoryCard, 5-step lesson roadmap, Daily Symbol, L1/L2/L3 mastery bars
 │    ├── SymbolTable        — Categorized grid with 3-dot practice meters & audio buttons
 │    ├── FlashcardsView     — Bidirectional flip cards with deterministic shuffle
 │    ├── ReadingGuideView   — Token-by-token breakdown of full multi-symbol expressions, plus PatternPractice
 │    ├── QuizRunner         — Question, feedback and results screens shared by QuizView and ReviewView
 │    ├── ReviewView         — Cross-line quiz over due symbols (`#/review`)
 │    ├── QuizView           — Mode A/B, Mode C (Confusable Traps), Mode D (code practice), Mistake Monster drill
 │    └── Contextual Lab     — TruthTable (Logic), Regex (Prog/Markup), ConfusableDuel (Math/Semi)
 └── SymbolModal.tsx         — Copy Unicode/LaTeX, Web Speech TTS, clickable confusable jumps
```

### Curriculum Loading

The hub loads only `lines.ts` and the generated `symbolIndex.ts` (ids and levels, enough for progress bars). Course content lives in `src/data/content/<platformId>/<lineId>.ts` and is code-split per line: a classroom loads its own line, the quiz adds lines referenced by `confusables`, and global search loads everything on first focus.

### Three-Engine Symbol Rendering (`src/components/SymbolDisplay.tsx`)
1. **SVG Mode (`svgKey`)**: Custom crisp vector graphics (`LabanSvgGlyph.tsx`) for multi-dimensional notations like Labanotation.
2. **KaTeX Mode (`renderMode: 'katex'`)**: Server-free synchronous rendering via `katex.renderToString(..., { throwOnError: false })` with bundled KaTeX math fonts.
3. **Code Mode (`renderMode: 'code'`)**: `JetBrains Mono` with contextual ligatures for programming operators, Regex, markup, IPA, music, and algebraic chess moves.

## 4. State Persistence

`src/hooks/useProgress.ts` persists `UserProgress` under `localStorage["symboline_progress_v1"]`, tracking per-symbol 3-dot practice counts, mastered IDs, manual memorized flags, read reading-patterns, Mistake Monster IDs, XP, quiz totals, daily activity streaks, and a lightweight SM-2-style review schedule (`review`: correct answers double the interval up to 64 days, wrong answers reset to 0 / due today). `getDueReviewIds()` powers the "今日複習" (due-today review) panel on the Station Hub.

Only a quiz answer changes the interval of an already scheduled symbol; the read-aloud practice button merely schedules a new one.

Every change starts from the latest stored value rather than React state, so several open tabs never overwrite each other; a `storage` listener keeps the other tabs' screens in sync. The day rollover (streak) runs on every change and whenever the page regains focus. Un-marking "memorized" or "read" takes back the XP it gave.
