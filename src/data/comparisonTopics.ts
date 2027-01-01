/**
 * 符號對應到跨語言對照表的哪個主題：符號詳情視窗用它列出其他語言的寫法。
 * 程式碼只放在 codeComparison.ts，這裡不重複。
 */
const TOPIC_SYMBOLS: Record<string, string[]> = {
  bind: [
    'rust-let-mut', 'kotlin-val-var', 'swift-let-var', 'dart-late-final', 'zig-const-var', 'lua-local',
    'go-short-decl', 'java-csharp-var', 'ocaml-fsharp-ref-mut', 'r-lang-left-assign', 'prog-universal-assign',
    'apl-assign', 'lisp-let', 'lisp-set', 'php-dollar',
  ],
  interp: [
    'python-fstring', 'typescript-template', 'kotlin-template', 'swift-interp', 'ruby-interp', 'dart-interp',
    'erlang-elixir-interp', 'lua-concat', 'php-dot-concat', 'cpp-printf', 'go-fmt-verbs',
  ],
  lambda: [
    'python-lambda', 'typescript-arrow', 'java-csharp-lambda', 'cpp-lambda', 'rust-closure', 'haskell-lambda',
    'lisp-lambda', 'lean-fun', 'swift-shorthand', 'r-lang-lambda', 'dart-arrow-named', 'php-array-arrow',
    'erlang-elixir-capture-actor', 'wolfram-pure', 'apl-dfn',
  ],
  mapfilter: [
    'python-comprehension', 'haskell-list-comp', 'haskell-fmap', 'erlang-elixir-for', 'ruby-block', 'ruby-amp-proc',
    'apl-compress', 'apl-each', 'wolfram-map-apply',
  ],
  default: [
    'typescript-nullish', 'kotlin-elvis', 'php-null-spaceship', 'ruby-safe-nav', 'dart-null-assign',
    'shell-param-default', 'zig-opt-orelse', 'lua-and-or',
  ],
  dict: ['go-map', 'wolfram-assoc', 'erlang-elixir-map', 'python-dict-comp', 'lua-table-meta'],
  index: ['lua-ipairs', 'cpp-range-for', 'java-csharp-foreach', 'r-lang-for'],
  range: ['rust-range', 'kotlin-it-range', 'swift-range', 'julia-range-comp', 'apl-iota'],
  multi: ['cpp-structured-binding', 'dart-record', 'kotlin-destruct-when', 'typescript-destructure'],
  record: [
    'python-dataclass', 'kotlin-data-class', 'java-csharp-record', 'ocaml-fsharp-record', 'php-promotion',
    'rust-derive',
  ],
  error: ['python-except', 'zig-try-catch', 'r-lang-trycatch'],
  branch: [
    'python-match', 'rust-match', 'php-match', 'ocaml-fsharp-match', 'java-csharp-switch-expr', 'zig-switch',
    'lisp-cond', 'ruby-case-in', 'haskell-guard', 'erlang-elixir-guard',
  ],
  maybe: [
    'typescript-opt-chain', 'typescript-optional', 'typescript-non-null', 'swift-optional', 'swift-if-let',
    'rust-option', 'rust-if-let', 'kotlin-scope-let', 'kotlin-bang-as', 'php-obj-arrow', 'java-csharp-null-ops',
    'r-lang-na',
  ],
  sort: ['cpp-spaceship', 'ruby-spaceship'],
};

export const SYMBOL_TOPIC: Record<string, string> = Object.fromEntries(
  Object.entries(TOPIC_SYMBOLS).flatMap(([topic, ids]) => ids.map((id) => [id, topic])),
);
/** 給測試檢查有沒有重複列入 */
export const TOPIC_SYMBOL_IDS = Object.values(TOPIC_SYMBOLS).flat();
