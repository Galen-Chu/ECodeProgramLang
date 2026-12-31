/** 並排的長公式（以 \quad 分隔）改成一式一行，窄畫面才不必縮得太小；大括號或環境內的 \quad 不拆 */
export function stackFormulas(latex: string): string {
  if (latex.length <= 30 || latex.includes('\\begin')) return latex;
  const parts = latex.split(/,?\s*\\q?quad(?![a-zA-Z])\s*/);
  const balanced = (s: string) => s.split('{').length === s.split('}').length;
  if (parts.length < 2 || !parts.every((p) => p && balanced(p))) return latex;
  return `\\begin{gathered}${parts.join('\\\\')}\\end{gathered}`;
}
