export type LogicNode =
  | { type: 'var'; name: string }
  | { type: 'const'; value: boolean }
  | { type: 'not'; operand: LogicNode }
  | { type: 'bin'; op: 'and' | 'or' | 'xor' | 'imp' | 'iff'; left: LogicNode; right: LogicNode };

type Token =
  | { kind: 'var'; value: string }
  | { kind: 'const'; value: boolean }
  | { kind: 'not' }
  | { kind: 'and' }
  | { kind: 'or' }
  | { kind: 'xor' }
  | { kind: 'imp' }
  | { kind: 'iff' }
  | { kind: 'lparen' }
  | { kind: 'rparen' };

function tokenize(input: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;

  while (i < input.length) {
    const ch = input[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (ch === '(' || ch === '[') {
      tokens.push({ kind: 'lparen' });
      i++;
      continue;
    }
    if (ch === ')' || ch === ']') {
      tokens.push({ kind: 'rparen' });
      i++;
      continue;
    }
    if (ch === '¬' || ch === '~' || ch === '!') {
      tokens.push({ kind: 'not' });
      i++;
      continue;
    }
    if (ch === '∧' || ch === '·') {
      tokens.push({ kind: 'and' });
      i++;
      continue;
    }
    if (ch === '&') {
      tokens.push({ kind: 'and' });
      i += input[i + 1] === '&' ? 2 : 1;
      continue;
    }
    if (ch === '∨') {
      tokens.push({ kind: 'or' });
      i++;
      continue;
    }
    if (ch === '|') {
      tokens.push({ kind: 'or' });
      i += input[i + 1] === '|' ? 2 : 1;
      continue;
    }
    if (ch === '⊕' || ch === '^' || ch === '⊻') {
      tokens.push({ kind: 'xor' });
      i++;
      continue;
    }
    if (ch === '→' || ch === '⇒' || ch === '⊃') {
      tokens.push({ kind: 'imp' });
      i++;
      continue;
    }
    if (ch === '-' && input[i + 1] === '>') {
      tokens.push({ kind: 'imp' });
      i += 2;
      continue;
    }
    if (ch === '=' && input[i + 1] === '>') {
      tokens.push({ kind: 'imp' });
      i += 2;
      continue;
    }
    if (ch === '↔' || ch === '⇔' || ch === '≡') {
      tokens.push({ kind: 'iff' });
      i++;
      continue;
    }
    if (ch === '<' && input[i + 1] === '-' && input[i + 2] === '>') {
      tokens.push({ kind: 'iff' });
      i += 3;
      continue;
    }
    if (ch === '⊤' || ch === '1') {
      tokens.push({ kind: 'const', value: true });
      i++;
      continue;
    }
    if (ch === '⊥' || ch === '0') {
      tokens.push({ kind: 'const', value: false });
      i++;
      continue;
    }
    if (/[A-Za-z]/.test(ch)) {
      const upper = ch.toUpperCase();
      tokens.push({ kind: 'var', value: upper });
      i++;
      continue;
    }
    throw new Error(`無法辨識的符號：「${ch}」`);
  }
  return tokens;
}

export function parseLogicFormula(input: string): LogicNode {
  const tokens = tokenize(input);
  if (tokens.length === 0) {
    throw new Error('請輸入命題邏輯公式');
  }
  let pos = 0;

  const peek = () => tokens[pos];
  const consume = () => tokens[pos++];

  function parseIff(): LogicNode {
    let left = parseImp();
    while (peek()?.kind === 'iff') {
      consume();
      const right = parseImp();
      left = { type: 'bin', op: 'iff', left, right };
    }
    return left;
  }

  function parseImp(): LogicNode {
    const left = parseOr();
    if (peek()?.kind === 'imp') {
      consume();
      const right = parseImp(); // right-associative
      return { type: 'bin', op: 'imp', left, right };
    }
    return left;
  }

  function parseOr(): LogicNode {
    let left = parseAnd();
    while (peek()?.kind === 'or' || peek()?.kind === 'xor') {
      const tok = consume();
      const right = parseAnd();
      left = {
        type: 'bin',
        op: tok.kind === 'xor' ? 'xor' : 'or',
        left,
        right,
      };
    }
    return left;
  }

  function parseAnd(): LogicNode {
    let left = parseUnary();
    while (peek()?.kind === 'and') {
      consume();
      const right = parseUnary();
      left = { type: 'bin', op: 'and', left, right };
    }
    return left;
  }

  function parseUnary(): LogicNode {
    if (peek()?.kind === 'not') {
      consume();
      return { type: 'not', operand: parseUnary() };
    }
    return parsePrimary();
  }

  function parsePrimary(): LogicNode {
    const tok = peek();
    if (!tok) {
      throw new Error('公式未完整結束，缺少命題變數或右括號');
    }
    if (tok.kind === 'var') {
      consume();
      return { type: 'var', name: tok.value };
    }
    if (tok.kind === 'const') {
      consume();
      return { type: 'const', value: tok.value };
    }
    if (tok.kind === 'lparen') {
      consume();
      const inner = parseIff();
      if (peek()?.kind !== 'rparen') {
        throw new Error('括號未成對閉合，缺少右括號 )');
      }
      consume();
      return inner;
    }
    throw new Error('語法位置錯誤，請檢查連接詞前後是否都有命題變數');
  }

  const ast = parseIff();
  if (pos < tokens.length) {
    throw new Error('公式尾端有多餘字元或未配對括號');
  }
  return ast;
}

export function collectVariables(node: LogicNode): string[] {
  const set = new Set<string>();
  function walk(n: LogicNode) {
    if (n.type === 'var') set.add(n.name);
    else if (n.type === 'not') walk(n.operand);
    else if (n.type === 'bin') {
      walk(n.left);
      walk(n.right);
    }
  }
  walk(node);
  return Array.from(set).sort();
}

export function nodeToLatex(node: LogicNode, isRoot = true): string {
  if (node.type === 'var') return node.name;
  if (node.type === 'const') return node.value ? '\\top' : '\\bot';
  if (node.type === 'not') {
    const inner = nodeToLatex(node.operand, false);
    return `\\neg ${inner}`;
  }
  const opLatex: Record<typeof node.op, string> = {
    and: '\\land',
    or: '\\lor',
    xor: '\\oplus',
    imp: '\\to',
    iff: '\\leftrightarrow',
  };
  const body = `${nodeToLatex(node.left, false)} ${opLatex[node.op]} ${nodeToLatex(node.right, false)}`;
  return isRoot ? body : `(${body})`;
}

export function evaluateNode(
  node: LogicNode,
  env: Record<string, boolean>
): boolean {
  if (node.type === 'var') return Boolean(env[node.name]);
  if (node.type === 'const') return node.value;
  if (node.type === 'not') return !evaluateNode(node.operand, env);
  const l = evaluateNode(node.left, env);
  const r = evaluateNode(node.right, env);
  switch (node.op) {
    case 'and':
      return l && r;
    case 'or':
      return l || r;
    case 'xor':
      return l !== r;
    case 'imp':
      return !l || r;
    case 'iff':
      return l === r;
  }
}

export interface TruthTableResult {
  variables: string[];
  subExpressions: { latex: string; node: LogicNode; isFinal: boolean }[];
  rows: { env: Record<string, boolean>; values: boolean[]; finalValue: boolean }[];
  classification: 'tautology' | 'contradiction' | 'contingent';
  trueCount: number;
  formulaLatex: string;
}

export function buildTruthTable(input: string): TruthTableResult {
  const ast = parseLogicFormula(input);
  const variables = collectVariables(ast);
  if (variables.length > 4) {
    throw new Error('為保持真值表清晰，最多支援 4 個相異命題變數（16 列）');
  }

  // Collect unique compound sub-expressions in bottom-up order
  const seen = new Set<string>();
  const subExpressions: { latex: string; node: LogicNode; isFinal: boolean }[] = [];

  function collectSubs(n: LogicNode, root: boolean) {
    if (n.type === 'var' || n.type === 'const') {
      if (root) {
        const latex = nodeToLatex(n, true);
        subExpressions.push({ latex, node: n, isFinal: true });
      }
      return;
    }
    if (n.type === 'not') {
      collectSubs(n.operand, false);
    } else if (n.type === 'bin') {
      collectSubs(n.left, false);
      collectSubs(n.right, false);
    }
    const latex = nodeToLatex(n, true);
    if (!seen.has(latex)) {
      seen.add(latex);
      subExpressions.push({ latex, node: n, isFinal: root });
    } else if (root) {
      const last = subExpressions.find((s) => s.latex === latex);
      if (last) last.isFinal = true;
    }
  }

  collectSubs(ast, true);

  const rowCount = 1 << variables.length;
  const rows: TruthTableResult['rows'] = [];
  let trueCount = 0;

  for (let mask = rowCount - 1; mask >= 0; mask--) {
    const env: Record<string, boolean> = {};
    variables.forEach((v, idx) => {
      const bit = (mask >> (variables.length - 1 - idx)) & 1;
      env[v] = bit === 1;
    });
    const values = subExpressions.map((sub) => evaluateNode(sub.node, env));
    const finalValue = evaluateNode(ast, env);
    if (finalValue) trueCount++;
    rows.push({ env, values, finalValue });
  }

  const classification: TruthTableResult['classification'] =
    trueCount === rowCount
      ? 'tautology'
      : trueCount === 0
        ? 'contradiction'
        : 'contingent';

  return {
    variables,
    subExpressions,
    rows,
    classification,
    trueCount,
    formulaLatex: nodeToLatex(ast, true),
  };
}
