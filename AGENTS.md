# AGENTS.md

Operational guide for autonomous coding agents working on **SymboLine 符號車站 (`ECodeProgramLang`)**.

## Quick Orientation

- **Goal**: Maintain and extend a zero-backend, static-deployable formal & semi-formal language learning web app in Traditional Chinese (`zh-Hant`).
- **Entry points**: `index.html` → `src/main.tsx` → `src/App.tsx`.
- **Single source of truth for content**: `src/data/index.ts` re-exports all platforms, lines, symbols, reading patterns, and historical lineage metadata.

## How to Add New Content Safely

### Adding a New Learning Line
1. Add the `LineConfig` entry to `src/data/lines.ts` in **strict chronological position** within its platform (and `progSystemId` if on Platform 3), with a unique stable semantic-slug `id` (e.g. `lean`, `jianpu` — never positional numbers), sequential `code`, and accurate `yearBadge`.
2. Add its historical card to `LINE_HISTORY` in `src/data/lineage.ts`.
3. Author graded (`L1`/`L2`/`L3`) symbols in `src/data/content/<platformId>/<lineId>.ts` (with `spokenZh`, `spokenEn`, `explanation`, `example`, and `confusables` where applicable) and at least one `ReadingPattern` in the same file's `patterns`. For a new line, also add it to the platform's `index.ts`. Then run `npm run gen:index`.
4. If adding a custom visual notation (e.g., music/dance/diagram glyphs not well served by Unicode/KaTeX), add a renderer case to `src/components/LabanSvgGlyph.tsx` (or a dedicated SVG component wired into `src/components/SymbolDisplay.tsx`) and reference it via `svgKey`.
5. Ensure `src/data/index.ts` exports any newly created data module.

### Adding a New Platform (Future Roadmap)
- Planned future platforms documented in `LanguageAtlasView.tsx`:
  - **自然語言語系館** (Genealogical families × Typology × Writing systems)

  （6番線 人工自然語言月台——Esperanto／Lojban／Toki Pona——已於 2026-12 上線，內容在 `src/data/content/conlang/`。）
- Update `PlatformId` in `src/types/learning.ts`, add the platform config to `PLATFORMS` in `src/data/lines.ts`, update contextual lab routing in `src/components/LineClassroom.tsx`, and flip its status badge in `src/components/LanguageAtlasView.tsx`.

## Required Verification Checklist

Before concluding any code change:
1. Run `npm run lint && npm test && npm run build` (Windows PowerShell: `npm.cmd run lint`, `npm.cmd test`, `npm.cmd run build`) and confirm each exits with code `0`. After UI changes also run `npm run test:a11y` (after the build); after changing loading, caching or `pwa/`, run `npm run test:offline`. `npm test` (Vitest) covers the logic parser, progress hook, and data-integrity guards (symbol counts vs. docs — update README/CLAUDE.md counts and `src/data/integrity.spec.ts` together when curriculum content changes).
2. Visually verify modified routes in a live browser (`npm run dev` on `http://localhost:5173/`):
   - Zero console errors and zero failed network requests.
   - Zero `.katex-error` nodes on any newly added KaTeX symbols or reading patterns.
   - Chronological ordering and `yearBadge` continuity remain intact on the Station Hub.
   - Custom SVGs and modals render cleanly without horizontal clipping on mobile (`~600px`) and desktop viewports.

## Guardrails

- Do not rename existing `SymbolItem.id` or `LineConfig.id` keys without migrating `confusables[].targetId` and `localStorage` keys.
- Keep all data strictly client-side unless the user explicitly asks to introduce a backend (e.g., Firebase Auth / Firestore sync).
- Keep all Tailwind color utilities statically declared in `src/utils/accent.ts`.
