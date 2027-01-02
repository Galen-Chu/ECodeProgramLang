# CLAUDE.md

This file provides guidance to Claude Code (and other AI coding assistants) when working with the **SymboLine 符號車站 (`ECodeProgramLang`)** repository.

## Project Overview

SymboLine is a Traditional Chinese (`zh-Hant`) interactive learning web application for **formal, semi-formal, and constructed symbolic systems** inspired by `jh-learn.web.app`. It covers 6 platforms, 65 lines, 956 graded symbols (L1 318 / L2 373 / L3 265), and 272 reading patterns across:
1. **1番線 Philosophical Logic** (`syllogism`, `fol`, `modal`, `proof-theory`, `fuzzy-linear`)
2. **2番線 Mathematical Notation** (`set-theory`, `analysis`, `prob-stat`, `algebra`, `geometry`, `category`, `math-physics`)
3. **3番線 Programming Languages** (30 lines: `prog-universal` core + 29 language lines across 7 evolutionary systems, e.g. `python`, `rust`, `lean`, `apl`; display codes `PR00`–`PR29` follow array order)
4. **4番線 Domain-Specific Formal Languages** (`html-xml`, `css`, `xpath`, `url`, `yaml-markdown`, `bnf`, `tex`, `graph-syntax`, `schema-contract`, `make-docker`)
5. **5番線 Semi-Formal Specialized Notations** (`staff-notation`, `chemistry`, `braille`, `morse`, `railway-signalling`, `chess-notation`, `ipa`, `labanotation`, `jianpu`, `xiangqi`)
6. **6番線 Constructed Human Languages** (`esperanto`, `lojban`, `toki-pona`)

## Tech Stack & Commands

- **Framework**: React 19 + TypeScript (`strict: true`) + Vite 8 + Tailwind CSS v4 (`@tailwindcss/vite`)
- **Rendering**: KaTeX (`katex.renderToString`), `JetBrains Mono` monospace ligatures, and custom inline SVG (`LabanSvgGlyph.tsx`)
- **Persistence**: Client-side `localStorage` (`symboline_progress_v1`) via `src/hooks/useProgress.ts`

```bash
npm install
npm run dev      # Start dev server on http://localhost:5173
npm run lint     # ESLint (required before finishing edits)
npm test         # Vitest unit + data-integrity tests (required before finishing edits)
npm run build    # Strict tsc -b && vite build (required before finishing edits)
npm run preview  # Preview dist/ bundle
npm run gen:og   # Redraw public/og.png, the link-preview image (needs network for fonts; CHROME_PATH as below)
npm run test:offline  # Offline use and update prompt against dist/ (run after build; CHROME_PATH as below)
npm run test:flow  # Back button, quiz resume, keyboard, review, hub search and platform menu against dist/ (run after build)
npm run test:a11y  # axe WCAG 2.1 AA check on dist/ at 390px and 1280px, light and dark (run after build; `-- --all` for every line, `-- --theme=dark --part=1/3` with distinct `A11Y_PORT`s to split; CHROME_PATH if Chrome is not installed system-wide)
```

> **Windows Note**: In Windows PowerShell with restricted script execution policies, invoke `npm.cmd` instead of `npm`.

## Directory Structure

- `src/types/learning.ts` — Core TypeScript interfaces (`PlatformId`, `ProgSystemId`, `LineConfig`, `SymbolItem`, `ReadingPattern`, `LineHistory`, `HistoricalAncestor`, `UserProgress`).
- `src/data/` — All curriculum datasets (pure TypeScript modules, zero runtime fetches):
  - `lines.ts` — `PLATFORMS` and chronologically ordered `LINES` (`LINE_MAP`).
  - `progSystems.ts` — `PROG_SYSTEMS` (7 evolutionary systems, used on the hub).
  - `lineage.ts` — 12 `HISTORICAL_ANCESTORS` (1936–1987), and `LINE_HISTORY` for all 65 lines.
  - `learningTracks.ts` — `LEARNING_TRACKS` (17 curated tracks; every line belongs to at least one, and prerequisites come first within a track — both tested), `LINE_PREREQUISITES`, `getLineDepthBadge`.
  - `codeComparison.ts` — Cross-language comparison table (15 concepts × 16 languages) shown at `#/atlas/compare/<topic>`. `comparisonTopics.ts` maps symbols to its topics so `SymbolModal` can show the same snippets (`OtherLanguages.tsx`). Execute every snippet before adding or editing one.
  - `content/<platformId>/<lineId>.ts` — One file per line: graded (`L1`/`L2`/`L3`) `symbols` and multi-symbol `patterns` ("句型拆解"). Also holds the line's quiz mode D questions, so they load with the line: `codeExercises` (438 programming, 132 markup, 179 notation/conlang) or `formulaExercises` (207 logic/math, KaTeX) — exactly one per symbol, both kinds on every `codeExercises` line (tested), so add an exercise whenever you add a symbol. A round draws at most `PRACTICE_ROUND` (10), symbols never answered first (`pickRound`). Before adding or editing one, verify the answer and every wrong option (execute the code, use a real parser or browser, or compute it; otherwise check against the line's own content). Each platform's `index.ts` lists its lines (used by `all.ts` only).
  - `curriculum.ts` — Loads content per line on demand via `import.meta.glob` (`useCurriculum` suspends; `useBackgroundCurriculum` does not).
  - `symbolIndex.ts` — **Generated** id/level index so the hub can show progress without loading content. Run `npm run gen:index` after adding, removing, or re-levelling symbols.
  - `index.ts` — Light entry point for components. `all.ts` loads everything synchronously: tests and `scripts/` only, never components.
- `src/components/` — UI views (`StationHub`, `LearningTracksView`, `LabsHubView`, `LineClassroom`, `SymbolTable`, `SymbolModal`, `FlashcardsView`, `ReadingGuideView` (opens `PatternPractice`), `QuizView`, `ReviewView` (both render questions through `QuizRunner`), `ProgressView`, `LanguageAtlasView`, `EvolutionTreePanel`, `CodeComparisonPanel`, `LineHistoryCard`, `SymbolDisplay`, `NotationText`, `LabanSvgGlyph`).
- `src/components/hub/` — Sections of `StationHub` (header with its own ticking clock, due review, hero and global search over lines, symbols and patterns (ranking in `src/utils/search.ts`), sticky platform menu, track and lab strips, platform sections, line card, ticker).
- `src/components/classroom/` — Header, home tab, roadmap and daily symbol of `LineClassroom`; `platformLab.ts` maps every platform to its labs, plus extra labs for single lines (`LINE_LABS`, e.g. `morse`), and `ClassroomLabs.tsx` switches between them.
- `src/components/labs/` — Interactive labs (`TruthTableLab`, `RegexTesterLab`, `ConfusableDuelLab`, `TypingLab`, and `MorseLab` with its receive/send panels; its timing rules live in `src/utils/morse.ts`, sound in `src/hooks/useMorseSound.ts`, key timing in `src/hooks/useMorseKeyer.ts`).
- `pwa/` — `plugin.ts` writes the file list and content hash into `dist/sw.js` at build time; `sw.js` is the service worker template. A new version waits until the user presses 「立即更新」 (`UpdateNotice.tsx`, `src/utils/serviceWorker.ts`). Registered in production builds only.
- `src/hooks/useQuizSession.ts` — Quiz state, kept in memory per line so leaving and returning resumes the same question.
- `src/utils/` — `routes.ts` (all `location.hash` parsing, tab ids and page titles; an open symbol is `?symbol=<id>`), `quizQuestions.ts` (question builders), `patternQuestions.ts` (句型練習, built from each pattern's own `readingZh` and `tokens`, so wrong options never fit by accident: token roles and meanings must differ within a pattern), `duelQuestions.ts` (confusable duel: questions come from each `confusables[].diff` with the rival blanked out, so a `diff` that names both marks makes a question; hand-written ones live in `src/data/duelBank.ts`), `logicParser.ts` (recursive-descent propositional parser, zero `eval`), `accent.ts` (static Tailwind class map), `speech.ts` (Web Speech API), `serviceWorker.ts` (registration and updates), `latex.ts` (stacks side-by-side formulas in the symbol modal), `theme.ts` (system／light／dark choice, stored under `symboline_theme`).

## Invariants & Conventions

1. **Chronological Ordering**: Every platform and every programming evolutionary system in `src/data/lines.ts` MUST remain strictly ordered by historical origin year (except `set-theory`, which sits first on Platform 2 as the Bourbaki foundational grammar and documents this explicitly in `LINE_HISTORY['set-theory']`, and `prog-universal` at the head of Platform 3). Every `LineConfig` must include a `yearBadge` and a matching entry in `LINE_HISTORY`.
2. **Stable Semantic Line IDs**: `line.id` values are permanent, human-readable semantic slugs (e.g. `fol`, `lean`, `braille`, `chess-notation`) because `SymbolItem.lineId`, `ReadingPattern.lineId`, `confusables[].targetId`, `LINE_HISTORY` keys, learning-track references, and users' `localStorage` mastery data all reference them. Never rename or renumber them. Use `line.code` for display numbering (`LG01`, `MA05`, `MK06`) — id and code are intentionally decoupled: code follows chronological display order, id names the subject.
3. **Tailwind v4 Safety**: Never construct dynamic Tailwind classes like ``bg-${accent}-500``. Always read static class bundles from `ACCENT_STYLES` in `src/utils/accent.ts`.
4. **KaTeX Safety**: The hub must not load KaTeX: import `SymbolDisplay` there through `lazy()` (checked by `test:flow`). Every `latex` string and KaTeX `example.expr` must render cleanly with KaTeX (`0` `.katex-error` nodes). Note that KaTeX does not bundle `mhchem` (`\ce{}`), so chemical equations use standard `\mathrm{...}`, `\xrightleftharpoons`, and `{}^A_Z`.
5. **No `eval` in Labs**: `src/utils/logicParser.ts` uses an explicit tokenizer + recursive-descent AST evaluator; keep all user-input parsers sandboxed and bounded (max 4 propositional variables = 16 rows; Regex loop guards against zero-length matches).
6. **Review intervals**: Only quiz answers (`recordQuizOutcome`) may lengthen a review interval; `recordPractice` just schedules symbols that have none.
7. **Contrast**: White text needs `-600` for indigo/violet/fuchsia/rose and `-700` for every other hue; body text on light backgrounds is `text-slate-500` or darker. `npm run test:a11y` enforces this in CI.
8. **Dark mode**: Write light-mode classes only, never `dark:`. `src/theme.css` remaps background, text, border, and ring shades per property under `:root[data-theme='dark']`; `src/utils/theme.spec.tsx` fails when a used light shade has no dark value. On solid bright fills use `text-slate-950` (never remapped); large always-dark surfaces use `bg-panel` with `bg-glow/10` overlays. The pre-paint script in `index.html` must follow the same rule as `src/utils/theme.ts` (tested).
