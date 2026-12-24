import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  ALL_SYMBOLS,
  LINE_HISTORY,
  LINE_MAP,
  LINES,
  READING_PATTERNS,
  SYMBOL_MAP,
} from './index';

// 文件宣稱的課程規模——內容異動時請同步更新 README／CLAUDE.md 與此處數字（本測試即防漂移守門員）
const DOC_TOTAL_SYMBOLS = 420;
const DOC_LEVEL_COUNTS = { L1: 181, L2: 167, L3: 72 };
const DOC_TOTAL_LINES = 65;
const DOC_TOTAL_PATTERNS = 83;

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
  it(`句型共 ${DOC_TOTAL_PATTERNS} 個且 id 唯一、lineId 皆有效`, () => {
    const ids = READING_PATTERNS.map((p) => p.id);
    expect(ids).toHaveLength(DOC_TOTAL_PATTERNS);
    expect(new Set(ids).size).toBe(DOC_TOTAL_PATTERNS);
    for (const p of READING_PATTERNS) {
      expect(LINE_MAP[p.lineId], `pattern ${p.id}`).toBeDefined();
    }
  });
});

describe('文件數字同步', () => {
  it('README.md 與 CLAUDE.md 宣稱的規模與資料一致', () => {
    const readme = readFileSync('README.md', 'utf8');
    const claude = readFileSync('CLAUDE.md', 'utf8');
    expect(readme).toContain('65 條路線・420 個核心符號');
    expect(claude).toContain(
      '420 graded symbols (L1 181 / L2 167 / L3 72), and 83 reading patterns',
    );
  });
});
