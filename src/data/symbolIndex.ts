import type { DifficultyLevel } from '../types/learning';

// 自動產生，請勿手改：修改 content/ 後執行 npm run gen:index
export const SYMBOL_INDEX: Record<string, Record<DifficultyLevel, string[]>> = {
  'syllogism': {
    L1: ["syllogism-aeio","syllogism-spm","syllogism-square","syllogism-because","syllogism-valid-sound"],
    L2: ["syllogism-conversion"],
    L3: [],
  },
  'fol': {
    L1: ["fol-neg","fol-and","fol-or","fol-implies","fol-iff","fol-forall","fol-exists","fol-therefore"],
    L2: ["fol-xor","fol-top","fol-bot","fol-exists-unique","fol-double-implies"],
    L3: ["fol-turnstile","fol-double-turnstile","fol-denotation-brackets"],
  },
  'modal': {
    L1: [],
    L2: ["modal-box","modal-diamond","modal-deontic-o","modal-deontic-p"],
    L3: ["modal-strict-imp","modal-epistemic-k","modal-temporal-g","modal-temporal-f","modal-until-operator"],
  },
  'proof-theory': {
    L1: ["proof-theory-infer-bar"],
    L2: ["proof-theory-discharge","proof-theory-typing"],
    L3: ["proof-theory-sequent","proof-theory-beta-red","proof-theory-godel","proof-theory-forcing","proof-theory-epsilon-zero"],
  },
  'fuzzy-linear': {
    L1: ["fuzzy-linear-fuzzy"],
    L2: ["fuzzy-linear-lollipop","fuzzy-linear-counterfactual"],
    L3: ["fuzzy-linear-linear-ops","fuzzy-linear-bang"],
  },
  'set-theory': {
    L1: ["set-theory-in","set-theory-subseteq","set-theory-cup","set-theory-cap","set-theory-emptyset","set-theory-naturals","set-theory-integers","set-theory-rationals","set-theory-reals","set-theory-approx"],
    L2: ["set-theory-setminus","set-theory-complex","set-theory-mapsto","set-theory-compose","set-theory-congruent"],
    L3: ["set-theory-powerset"],
  },
  'analysis': {
    L1: ["analysis-sum","analysis-int","analysis-epsilon"],
    L2: ["analysis-prod","analysis-partial","analysis-norm","analysis-floor","analysis-binom","analysis-lambda"],
    L3: ["analysis-nabla","analysis-aleph"],
  },
  'geometry': {
    L1: ["geometry-geom","geometry-sim-cong"],
    L2: ["geometry-topo-closure","geometry-div-curl"],
    L3: ["geometry-oint-wedge","geometry-homeo-laplace"],
  },
  'algebra': {
    L1: ["algebra-divides"],
    L2: ["algebra-quotient","algebra-euler-phi","algebra-ker-im"],
    L3: ["algebra-normal-iso","algebra-semidirect"],
  },
  'prob-stat': {
    L1: ["prob-stat-cond-prob","prob-stat-expectation","prob-stat-prop","prob-stat-transpose"],
    L2: ["prob-stat-dist","prob-stat-inner"],
    L3: ["prob-stat-indep","prob-stat-tensor","prob-stat-d-separation"],
  },
  'math-physics': {
    L1: [],
    L2: ["math-physics-braket","math-physics-fourier-conv","math-physics-laplace-delta","math-physics-dagger"],
    L3: ["math-physics-commutator","math-physics-einstein","math-physics-functional-derivative"],
  },
  'category': {
    L1: ["category-big-o","category-graph"],
    L2: ["category-little-o","category-morphism"],
    L3: ["category-functor-nat","category-adjoint","category-yoneda-embedding"],
  },
  'prog-universal': {
    L1: ["prog-universal-assign","prog-universal-eq","prog-universal-mod","prog-universal-and","prog-universal-or","prog-universal-ternary"],
    L2: ["prog-universal-bit-and","prog-universal-bit-xor","prog-universal-shift","prog-universal-regex-anchors","prog-universal-regex-quant","prog-universal-generics"],
    L3: ["prog-universal-regex-lookahead","prog-universal-pipe"],
  },
  'vhdl': {
    L1: ["vhdl-sig-var","vhdl-port-map","vhdl-rising"],
    L2: ["vhdl-neq-concat","vhdl-entity-arch","vhdl-when-else"],
    L3: [],
  },
  'verilog': {
    L1: ["verilog-nonblocking","verilog-bit-literal","verilog-posedge"],
    L2: ["verilog-bus-concat"],
    L3: ["verilog-case-eq"],
  },
  'assembly': {
    L1: ["assembly-bit-set","assembly-bit-clear","assembly-hex-mmio"],
    L2: ["assembly-asm-addr","assembly-asm-label"],
    L3: [],
  },
  'cpp': {
    L1: ["cpp-deref","cpp-addr","cpp-member-arrow","cpp-include","cpp-printf","cpp-range-for"],
    L2: ["cpp-scope","cpp-stream","cpp-define","cpp-lambda","cpp-template","cpp-destructor"],
    L3: ["cpp-rvalue","cpp-unique-ptr","cpp-spaceship"],
  },
  'go': {
    L1: ["go-short-decl","go-blank","go-receiver","go-slice","go-map","go-defer"],
    L2: ["go-chan-arrow","go-variadic","go-fmt-verbs","go-interface","go-type-assert"],
    L3: ["go-struct-tag","go-generics","go-select"],
  },
  'rust': {
    L1: ["rust-borrow","rust-range","rust-macro","rust-let-mut","rust-option","rust-match"],
    L2: ["rust-try","rust-closure","rust-derive","rust-if-let","rust-trait-bound"],
    L3: ["rust-lifetime","rust-turbofish","rust-box-dyn"],
  },
  'lean': {
    L1: ["lean-inductive"],
    L2: ["lean-by-tactic","lean-unicode-logic","lean-tactics","lean-lean3-to-lean4"],
    L3: ["lean-anon-ctor","lean-implicit"],
  },
  'zig': {
    L1: ["zig-err-union","zig-try-catch","zig-opt-orelse"],
    L2: ["zig-dot-lit","zig-comptime"],
    L3: ["zig-pointers"],
  },
  'rattle': {
    L1: [],
    L2: ["rattle-requires","rattle-ensures"],
    L3: ["rattle-hoare-quant","rattle-invariant"],
  },
  'ruby': {
    L1: ["ruby-block","ruby-symbol","ruby-pred-bang"],
    L2: ["ruby-spaceship"],
    L3: [],
  },
  'java-csharp': {
    L1: ["java-csharp-annotation","java-csharp-var","java-csharp-lambda","java-csharp-foreach","java-csharp-null-ops"],
    L2: ["java-csharp-method-ref","java-csharp-csharp-expr","java-csharp-record","java-csharp-text-block","java-csharp-type-pattern","java-csharp-switch-expr","java-csharp-using"],
    L3: ["java-csharp-wildcard","java-csharp-range"],
  },
  'kotlin': {
    L1: ["kotlin-elvis","kotlin-it-range"],
    L2: ["kotlin-bang-as","kotlin-scope-let","kotlin-member-ref","kotlin-destruct-when"],
    L3: [],
  },
  'dart': {
    L1: ["dart-cascade","dart-spread-null","dart-private-underscore","dart-null-assign"],
    L2: ["dart-arrow-named","dart-late-final"],
    L3: [],
  },
  'swift': {
    L1: ["swift-optional","swift-range"],
    L2: ["swift-shorthand","swift-inout"],
    L3: [],
  },
  'lisp': {
    L1: ["lisp-sexpr","lisp-quote"],
    L2: ["lisp-lambda"],
    L3: ["lisp-quasiquote"],
  },
  'erlang-elixir': {
    L1: ["erlang-elixir-pipe-match","erlang-elixir-cons"],
    L2: ["erlang-elixir-capture-actor","erlang-elixir-map","erlang-elixir-guard"],
    L3: ["erlang-elixir-binary"],
  },
  'haskell': {
    L1: ["haskell-type-sig","haskell-fn-arrow"],
    L2: ["haskell-constraint","haskell-compose"],
    L3: ["haskell-fmap","haskell-bind"],
  },
  'ocaml-fsharp': {
    L1: ["ocaml-fsharp-pipe","ocaml-fsharp-poly-tick","ocaml-fsharp-match"],
    L2: ["ocaml-fsharp-float-dot","ocaml-fsharp-ref-mut","ocaml-fsharp-cons-semi"],
    L3: [],
  },
  'python': {
    L1: ["python-floor-div","python-pow","python-slice","python-fstring","python-is","python-in"],
    L2: ["python-unpack","python-decorator","python-comprehension","python-type-hint","python-with","python-lambda"],
    L3: ["python-walrus","python-match","python-yield"],
  },
  'lua': {
    L1: ["lua-neq","lua-concat","lua-len","lua-comment-vararg"],
    L2: ["lua-colon-self","lua-table-meta"],
    L3: [],
  },
  'r-lang': {
    L1: ["r-lang-left-assign","r-lang-formula"],
    L2: ["r-lang-pipe-dollar","r-lang-matmul-in"],
    L3: [],
  },
  'php': {
    L1: ["php-dollar","php-dot-concat","php-obj-arrow","php-array-arrow"],
    L2: ["php-paamayim","php-null-spaceship"],
    L3: [],
  },
  'typescript': {
    L1: ["typescript-strict-eq","typescript-arrow","typescript-opt-chain","typescript-spread","typescript-template","typescript-destructure","typescript-optional"],
    L2: ["typescript-nullish","typescript-union-inter","typescript-async","typescript-as-const"],
    L3: ["typescript-non-null","typescript-type-guard","typescript-keyof","typescript-conditional"],
  },
  'julia': {
    L1: ["julia-broadcast","julia-math-unicode","julia-pipe-comp","julia-range-comp"],
    L2: ["julia-subtype","julia-macro"],
    L3: [],
  },
  'prolog': {
    L1: ["prolog-neck","prolog-and-or"],
    L2: ["prolog-query-unify"],
    L3: ["prolog-list-cut"],
  },
  'sql': {
    L1: ["sql-neq","sql-like-wildcards","sql-star","sql-in-between","sql-null","sql-join"],
    L2: ["sql-concat","sql-cast","sql-group-by","sql-case","sql-placeholder","sql-cte"],
    L3: ["sql-json-arrow","sql-window"],
  },
  'shell': {
    L1: ["shell-pipe","shell-redirect","shell-chain","shell-shebang","shell-quotes","shell-glob"],
    L2: ["shell-stderr-merge","shell-cmd-sub","shell-bg","shell-status","shell-args","shell-test","shell-param-default","shell-heredoc"],
    L3: ["shell-process-sub"],
  },
  'apl': {
    L1: ["apl-iota","apl-rho","apl-reduce","apl-floor-ceil","apl-assign"],
    L2: ["apl-outer","apl-rotate"],
    L3: ["apl-each","apl-tacit"],
  },
  'wolfram': {
    L1: ["wolfram-list","wolfram-call"],
    L2: ["wolfram-pure","wolfram-map-apply","wolfram-rule","wolfram-setdelay"],
    L3: ["wolfram-sugar"],
  },
  'bnf': {
    L1: ["bnf-bnf-def","bnf-terminal"],
    L2: ["bnf-ebnf-quant","bnf-group-except","bnf-ebnf-regex"],
    L3: ["bnf-abnf"],
  },
  'make-docker': {
    L1: ["make-docker-target","make-docker-docker"],
    L2: ["make-docker-auto-vars","make-docker-make-assign","make-docker-make-prefix","make-docker-docker-args"],
    L3: [],
  },
  'tex': {
    L1: ["tex-cmd-math","tex-sub-sup","tex-leftright"],
    L2: ["tex-align-env","tex-mathfonts","tex-comment-pkg"],
    L3: [],
  },
  'html-xml': {
    L1: ["html-xml-tags","html-xml-entity"],
    L2: ["html-xml-comment-cdata"],
    L3: ["html-xml-xmlns"],
  },
  'graph-syntax': {
    L1: ["graph-syntax-graph-arrows","graph-syntax-subgraph"],
    L2: ["graph-syntax-svg-path","graph-syntax-dot-attr","graph-syntax-svg-hv"],
    L3: ["graph-syntax-svg-qa"],
  },
  'url': {
    L1: ["url-scheme-auth","url-query-hash"],
    L2: ["url-percent","url-glob-cidr"],
    L3: [],
  },
  'css': {
    L1: ["css-id-class"],
    L2: ["css-combinators","css-pseudo"],
    L3: ["css-var-attr"],
  },
  'xpath': {
    L1: ["xpath-slash","xpath-dot-wild"],
    L2: ["xpath-attr-pred","xpath-jsonpath","xpath-jp-filter"],
    L3: ["xpath-axes"],
  },
  'yaml-markdown': {
    L1: ["yaml-markdown-markdown"],
    L2: ["yaml-markdown-yaml-block","yaml-markdown-cron"],
    L3: ["yaml-markdown-yaml-anchor"],
  },
  'schema-contract': {
    L1: ["schema-contract-gql-ops"],
    L2: ["schema-contract-proto-tag","schema-contract-gql-bang","schema-contract-proto-oneof"],
    L3: ["schema-contract-proto-reserved","schema-contract-gql-union"],
  },
  'staff-notation': {
    L1: ["staff-notation-clefs","staff-notation-accidentals"],
    L2: ["staff-notation-chords","staff-notation-repeat"],
    L3: [],
  },
  'chemistry': {
    L1: ["chemistry-equil","chemistry-bonds","chemistry-gas-ppt","chemistry-periodic"],
    L2: ["chemistry-nuclide","chemistry-alchemy"],
    L3: [],
  },
  'braille': {
    L1: ["braille-cell","braille-letters"],
    L2: ["braille-number-capital","braille-punctuation"],
    L3: ["braille-contractions","braille-8dot-unicode"],
  },
  'morse': {
    L1: ["morse-dot-dash","morse-spacing","morse-sos"],
    L2: ["morse-frequency-design","morse-digits","morse-chinese-telegraph","morse-legacy"],
    L3: [],
  },
  'railway-signalling': {
    L1: ["railway-signalling-semaphore","railway-signalling-colors"],
    L2: ["railway-signalling-block-home","railway-signalling-speed-route"],
    L3: ["railway-signalling-interlocking","railway-signalling-atp"],
  },
  'chess-notation': {
    L1: ["chess-notation-move","chess-notation-special","chess-notation-pgn-result"],
    L2: ["chess-notation-eval","chess-notation-disambig","chess-notation-go-coord"],
    L3: [],
  },
  'ipa': {
    L1: ["ipa-brackets","ipa-stress-len"],
    L2: ["ipa-consonants","ipa-tone-bars"],
    L3: [],
  },
  'labanotation': {
    L1: ["labanotation-staff","labanotation-directions","labanotation-levels"],
    L2: ["labanotation-turns"],
    L3: [],
  },
  'jianpu': {
    L1: ["jianpu-scale","jianpu-octave-dots","jianpu-duration","jianpu-rest","jianpu-key"],
    L2: ["jianpu-accidentals","jianpu-barlines"],
    L3: [],
  },
  'xiangqi': {
    L1: ["xiangqi-pieces","xiangqi-files","xiangqi-moves","xiangqi-opening-read"],
    L2: ["xiangqi-ambiguity","xiangqi-special-moves"],
    L3: ["xiangqi-numeric"],
  },
  'esperanto': {
    L1: ["esperanto-word-classes","esperanto-tense-endings","esperanto-j-n","esperanto-mal","esperanto-supersignoj"],
    L2: ["esperanto-correlatives","esperanto-ig-igh","esperanto-deriv-suffix","esperanto-compound"],
    L3: [],
  },
  'lojban': {
    L1: ["lojban-bridi","lojban-cu","lojban-connectives","lojban-attitudinal"],
    L2: ["lojban-lo-le","lojban-fa","lojban-se","lojban-gismu"],
    L3: ["lojban-terminators","lojban-abstractions"],
  },
  'toki-pona': {
    L1: ["toki-pona-li","toki-pona-e","toki-pona-ala","toki-pona-seme"],
    L2: ["toki-pona-la","toki-pona-taso","toki-pona-prepositions","toki-pona-kin-en"],
    L3: ["toki-pona-pi","toki-pona-nanpa"],
  },
};
