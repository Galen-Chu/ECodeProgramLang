import { describe, expect, it } from 'vitest';
import {
  buildTruthTable,
  collectVariables,
  evaluateNode,
  parseLogicFormula,
} from './logicParser';

describe('parseLogicFormula', () => {
  it('解析單一變數與常數', () => {
    expect(parseLogicFormula('P').type).toBe('var');
    expect(parseLogicFormula('⊤').type).toBe('const');
    expect(parseLogicFormula('⊥').type).toBe('const');
  });

  it('支援 Unicode 與 ASCII 兩種寫法，變數統一轉大寫', () => {
    expect(collectVariables(parseLogicFormula('¬P ∧ Q'))).toEqual(['P', 'Q']);
    expect(collectVariables(parseLogicFormula('!p && q'))).toEqual(['P', 'Q']);
    expect(collectVariables(parseLogicFormula('p -> q'))).toEqual(['P', 'Q']);
    expect(collectVariables(parseLogicFormula('p <-> q'))).toEqual(['P', 'Q']);
  });

  it('括號改變結構', () => {
    const without = parseLogicFormula('P ∨ Q ∧ R');
    const withParens = parseLogicFormula('(P ∨ Q) ∧ R');
    expect(without.type).toBe('bin');
    expect(withParens.type).toBe('bin');
    expect(without).not.toEqual(withParens);
  });

  it('中括號視為括號', () => {
    expect(() => parseLogicFormula('[P ∧ Q] ∨ R')).not.toThrow();
  });

  it('無法辨識的符號拋錯', () => {
    expect(() => parseLogicFormula('P @ Q')).toThrow(/無法辨識/);
  });
});

describe('evaluateNode', () => {
  it('肯定前件：(P → Q) ∧ P 在 P真Q真 時成立', () => {
    const ast = parseLogicFormula('(P → Q) ∧ P');
    expect(evaluateNode(ast, { P: true, Q: true })).toBe(true);
  });

  it('否定後件：P 真而 Q 假時 (P → Q) ∧ P 失敗', () => {
    const ast = parseLogicFormula('(P → Q) ∧ P');
    expect(evaluateNode(ast, { P: true, Q: false })).toBe(false);
  });

  it('互斥或：⊕ 兩邊相同為假、相異為真', () => {
    const ast = parseLogicFormula('P ⊕ Q');
    expect(evaluateNode(ast, { P: true, Q: true })).toBe(false);
    expect(evaluateNode(ast, { P: true, Q: false })).toBe(true);
  });
});

describe('buildTruthTable', () => {
  it('P ∨ ¬P 為恆真式（2 列全真）', () => {
    const r = buildTruthTable('P ∨ ¬P');
    expect(r.classification).toBe('tautology');
    expect(r.rows).toHaveLength(2);
    expect(r.trueCount).toBe(2);
  });

  it('P ∧ ¬P 為矛盾式', () => {
    expect(buildTruthTable('P ∧ ¬P').classification).toBe('contradiction');
  });

  it('P ∧ Q 為偶真式（4 列中 1 列為真）', () => {
    const r = buildTruthTable('P ∧ Q');
    expect(r.classification).toBe('contingent');
    expect(r.rows).toHaveLength(4);
    expect(r.trueCount).toBe(1);
  });

  it('超過 4 個相異變數時明確拒絕', () => {
    expect(() => buildTruthTable('A ∧ B ∧ C ∧ D ∧ E')).toThrow(/4/);
  });

  it('De Morgan 定律可驗證為恆真式', () => {
    expect(buildTruthTable('¬(P ∧ Q) ↔ (¬P ∨ ¬Q)').classification).toBe(
      'tautology',
    );
  });
});
