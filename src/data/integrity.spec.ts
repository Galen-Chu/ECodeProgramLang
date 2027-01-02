import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import katex from 'katex';
import { ALL_SYMBOLS, READING_PATTERNS, SYMBOL_MAP } from './all';
import { LINE_CONTENTS as programming } from './content/programming';
import { ALL_LINE_IDS, getLineSymbolRefs, loadCurriculum, linesOfSymbols, TOTAL_SYMBOLS } from './curriculum';
import { LEARNING_TRACKS } from './learningTracks';
import { LINE_HISTORY } from './lineage';
import { LINE_MAP, LINES } from './lines';
import { PROG_SYSTEMS } from './progSystems';

// 文件宣稱的課程規模——內容異動時請同步更新 README／CLAUDE.md 與此處數字（本測試即防漂移守門員）
const DOC_TOTAL_SYMBOLS = 956;
const DOC_LEVEL_COUNTS = { L1: 318, L2: 373, L3: 265 };
const DOC_TOTAL_LINES = 65;
const DOC_TOTAL_PATTERNS = 272;

describe('符號資料完整性', () => {
  it(`符號 id 唯一且總數＝${DOC_TOTAL_SYMBOLS}，SYMBOL_MAP 同步`, () => {
    const ids = ALL_SYMBOLS.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.length).toBe(DOC_TOTAL_SYMBOLS);
    expect(Object.keys(SYMBOL_MAP).length).toBe(DOC_TOTAL_SYMBOLS);
  });

  it(`難度分級數量＝L1 ${DOC_LEVEL_COUNTS.L1} / L2 ${DOC_LEVEL_COUNTS.L2} / L3 ${DOC_LEVEL_COUNTS.L3}`, () => {
    const counts: Record<string, number> = { L1: 0, L2: 0, L3: 0 };
    for (const s of ALL_SYMBOLS) counts[s.level] += 1;
    expect(counts).toEqual(DOC_LEVEL_COUNTS);
  });

  it('每個符號的 lineId 都對應到實際路線', () => {
    for (const s of ALL_SYMBOLS) {
      expect(LINE_MAP[s.lineId], `symbol ${s.id}`).toBeDefined();
    }
  });

  it('confusables[].targetId（有設者）皆可解析到符號', () => {
    for (const s of ALL_SYMBOLS) {
      for (const c of s.confusables ?? []) {
        if (c.targetId) {
          expect(SYMBOL_MAP[c.targetId], `${s.id} → ${c.targetId}`).toBeDefined();
        }
      }
    }
  });

  it('每條路線都有易混淆資料（模式 C 陷阱題的題源），且不會指向自己', () => {
    const covered = new Set(ALL_SYMBOLS.filter((s) => s.confusables?.length).map((s) => s.lineId));
    expect(LINES.filter((l) => !covered.has(l.id)).map((l) => l.id)).toEqual([]);
    for (const s of ALL_SYMBOLS) {
      for (const c of s.confusables ?? []) {
        expect(c.targetId, s.id).not.toBe(s.id);
        expect(c.symbol.trim() && c.diff.trim(), s.id).toBeTruthy();
      }
    }
  });

  it('每個符號都有易混淆資料', () => {
    expect(ALL_SYMBOLS.filter((s) => !s.confusables?.length).map((s) => s.id)).toEqual([]);
  });

  it('程式語言線的每個符號至少有兩則易混淆比較，對決才有足夠的題目', () => {
    const programming = new Set(LINES.filter((l) => l.platformId === 'programming').map((l) => l.id));
    const few = ALL_SYMBOLS.filter((s) => programming.has(s.lineId) && (s.confusables?.length ?? 0) < 2);
    expect(few.map((s) => s.id)).toEqual([]);
  });

  it.each(['L1', 'L3'])('每條路線都有 %s 符號', (level) => {
    const covered = new Set(ALL_SYMBOLS.filter((s) => s.level === level).map((s) => s.lineId));
    expect(LINES.filter((l) => !covered.has(l.id)).map((l) => l.id)).toEqual([]);
  });

  it('必填欄位（symbol／nameZh／spokenZh／explanation／example.expr）非空', () => {
    for (const s of ALL_SYMBOLS) {
      expect(s.symbol.trim(), `${s.id}.symbol`).not.toBe('');
      expect(s.nameZh.trim(), `${s.id}.nameZh`).not.toBe('');
      expect(s.spokenZh.trim(), `${s.id}.spokenZh`).not.toBe('');
      expect(s.explanation.trim(), `${s.id}.explanation`).not.toBe('');
      expect(s.example.expr.trim(), `${s.id}.example.expr`).not.toBe('');
    }
  });
});

describe('路線與歷史檔案完整性', () => {
  it(`路線共 ${DOC_TOTAL_LINES} 條，每條都有 yearBadge、LINE_HISTORY 條目與至少 1 個符號`, () => {
    expect(LINES).toHaveLength(DOC_TOTAL_LINES);
    const linesWithSymbols = new Set(ALL_SYMBOLS.map((s) => s.lineId));
    for (const line of LINES) {
      expect(line.yearBadge?.trim(), `${line.id}.yearBadge`).toBeTruthy();
      expect(LINE_HISTORY[line.id], `${line.id} 的 LINE_HISTORY`).toBeTruthy();
      expect(linesWithSymbols.has(line.id), `${line.id} 無任何符號`).toBe(true);
    }
  });

  it('月台內首位例外維持不變（ma01 基石語法、pr00 通用核心）', () => {
    const math = LINES.filter((l) => l.platformId === 'math');
    const prog = LINES.filter((l) => l.platformId === 'programming');
    expect(math[0]?.id).toBe('set-theory');
    expect(prog[0]?.id).toBe('prog-universal');
  });
});

describe('句型拆解完整性', () => {
  it('每條路線至少四個句型', () => {
    const count = (id: string) => READING_PATTERNS.filter((p) => p.lineId === id).length;
    expect(LINES.filter((l) => count(l.id) < 4).map((l) => l.id)).toEqual([]);
  });

  it('每條路線至少有一個 L3 句型', () => {
    const covered = new Set(READING_PATTERNS.filter((p) => p.level === 'L3').map((p) => p.lineId));
    expect(LINES.filter((line) => !covered.has(line.id)).map((line) => line.id)).toEqual([]);
  });

  it(`句型共 ${DOC_TOTAL_PATTERNS} 個且 id 唯一、lineId 皆有效`, () => {
    const ids = READING_PATTERNS.map((p) => p.id);
    expect(ids).toHaveLength(DOC_TOTAL_PATTERNS);
    expect(new Set(ids).size).toBe(DOC_TOTAL_PATTERNS);
    for (const p of READING_PATTERNS) {
      expect(LINE_MAP[p.lineId], `pattern ${p.id}`).toBeDefined();
    }
  });
});

describe('課程內容分檔與索引', () => {
  it('實戰題放在所考符號的路線檔案裡', async () => {
    for (const line of LINES) {
      const { codeExercises, formulaExercises } = await loadCurriculum([line.id]);
      for (const { symbolId } of [...codeExercises, ...formulaExercises]) {
        expect(SYMBOL_MAP[symbolId]?.lineId, symbolId).toBe(line.id);
      }
    }
  });

  it('每條路線一個檔案，內容的 lineId 與檔名一致', () => {
    for (const line of LINES) {
      const files = readdirSync(`src/data/content/${line.platformId}`);
      expect(files, line.id).toContain(`${line.id}.ts`);
    }
    const programmingIds = LINES.filter((l) => l.platformId === 'programming').map((l) => l.id);
    expect(programming.map((c) => c.symbols[0].lineId)).toEqual(programmingIds);
    for (const content of programming) {
      const ids = new Set([...content.symbols, ...content.patterns].map((x) => x.lineId));
      expect(ids.size, [...ids].join()).toBe(1);
    }
  });

  it('symbolIndex.ts 與課程內容同步（不符時執行 npm run gen:index）', () => {
    expect(TOTAL_SYMBOLS).toBe(ALL_SYMBOLS.length);
    for (const line of LINES) {
      const expected = ALL_SYMBOLS.filter((s) => s.lineId === line.id).map((s) => `${s.level} ${s.id}`);
      const actual = getLineSymbolRefs(line.id).map((s) => `${s.level} ${s.id}`);
      expect(actual, line.id).toEqual(expected.sort((a, b) => a.slice(0, 2).localeCompare(b.slice(0, 2))));
    }
  });

  it('按路線載入：只含指定路線，且同一組合回傳同一個 Promise', async () => {
    const fol = await loadCurriculum(['fol']);
    expect(new Set([...fol.symbols, ...fol.patterns].map((x) => x.lineId))).toEqual(new Set(['fol']));
    expect(loadCurriculum(['python', 'fol'])).toBe(loadCurriculum(['fol', 'python']));
    expect(linesOfSymbols(['python-pow', undefined, 'no-such-id'])).toEqual(['python']);
  });

  it('每條路線都載得到，合起來等於全部內容', async () => {
    const all = await loadCurriculum(ALL_LINE_IDS);
    expect(all.symbols).toEqual(ALL_SYMBOLS);
    expect(all.patterns).toEqual(READING_PATTERNS);
    // 測驗的誘答取自同一條路線，至少要湊得出四個選項
    for (const id of ALL_LINE_IDS) {
      expect(new Set((await loadCurriculum([id])).symbols.map((s) => s.symbol)).size, id).toBeGreaterThanOrEqual(4);
    }
  });
});

describe('內容顯示', () => {
  const display = [
    ...ALL_SYMBOLS.flatMap((s) => [
      { id: s.id, mode: 'katex', text: s.latex ?? '' },
      { id: s.id, mode: s.example.renderMode, text: s.example.expr },
    ]),
    ...READING_PATTERNS.flatMap((p) => [
      { id: p.id, mode: p.renderMode, text: p.expr },
      ...p.tokens.map((t) => ({ id: p.id, mode: t.renderMode ?? p.renderMode, text: t.part })),
    ]),
  ];

  it('KaTeX 公式都能解析', () => {
    for (const { id, mode, text } of display) {
      if (mode !== 'katex') continue;
      expect(() => katex.renderToString(text, { throwOnError: true, strict: false }), id).not.toThrow();
    }
  });

  it('人工語言例句沒有殘留的 Markdown 粗體記號', () => {
    const conlangIds = new Set(ALL_SYMBOLS.filter((s) => LINE_MAP[s.lineId].platformId === 'conlang').map((s) => s.id));
    for (const { id, text } of display) if (conlangIds.has(id)) expect(text, id).not.toContain('**');
  });
});

describe('文件數字同步', () => {
  it('學習路徑與演化系統的數量和文件一致', () => {
    const readme = readFileSync('README.md', 'utf8');
    const architecture = readFileSync('ARCHITECTURE.md', 'utf8');
    expect(architecture).toContain(`${LEARNING_TRACKS.length} curated tracks`);
    expect(PROG_SYSTEMS).toHaveLength(7);
    expect(readme).toContain('程式語言（七大演化系統）');
  });

  it('README.md 與 CLAUDE.md 宣稱的規模與資料一致', () => {
    const readme = readFileSync('README.md', 'utf8');
    const claude = readFileSync('CLAUDE.md', 'utf8');
    expect(readme).toContain('65 條路線・956 個核心符號');
    expect(readFileSync('index.html', 'utf8')).toContain('65 條路線・956 個核心符號');
    expect(claude).toContain(
      '956 graded symbols (L1 318 / L2 373 / L3 265), and 272 reading patterns',
    );
  });

  it('分享預覽圖存在，尺寸與 index.html 標示的相同', () => {
    const html = readFileSync('index.html', 'utf8');
    const meta = (name: string) => html.match(new RegExp(`property="${name}" content="([^"]+)"`))?.[1];
    expect(meta('og:image')).toBe(`${meta('og:url')}og.png`);
    // PNG 檔頭第 16、20 位元組起是寬與高
    const png = readFileSync('public/og.png');
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([
      Number(meta('og:image:width')),
      Number(meta('og:image:height')),
    ]);
  });
});
