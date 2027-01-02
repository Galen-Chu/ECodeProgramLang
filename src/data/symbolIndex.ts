import type { DifficultyLevel } from '../types/learning';

// 自動產生，請勿手改：修改 content/ 後執行 npm run gen:index
export const SYMBOL_INDEX: Record<string, Record<DifficultyLevel, string[]>> = {
  'syllogism': {
    L1: ["syllogism-aeio","syllogism-spm","syllogism-square","syllogism-because","syllogism-valid-sound"],
    L2: ["syllogism-conversion","syllogism-distribution","syllogism-subaltern","syllogism-obversion","syllogism-figures"],
    L3: ["syllogism-predicate","syllogism-reduction","syllogism-sorites","syllogism-antilogism"],
  },
  'fol': {
    L1: ["fol-neg","fol-and","fol-or","fol-implies","fol-iff","fol-forall","fol-exists","fol-therefore","fol-contrapositive","fol-predicate"],
    L2: ["fol-xor","fol-top","fol-bot","fol-exists-unique","fol-double-implies","fol-equality","fol-binding","fol-quantifier-negation","fol-quantifier-order"],
    L3: ["fol-turnstile","fol-double-turnstile","fol-denotation-brackets","fol-nand","fol-prenex","fol-skolem","fol-not-provable"],
  },
  'modal': {
    L1: ["modal-world"],
    L2: ["modal-box","modal-diamond","modal-deontic-o","modal-deontic-p","modal-accessibility","modal-next"],
    L3: ["modal-strict-imp","modal-epistemic-k","modal-temporal-g","modal-temporal-f","modal-until-operator","modal-axioms"],
  },
  'proof-theory': {
    L1: ["proof-theory-infer-bar","proof-theory-and-rules"],
    L2: ["proof-theory-discharge","proof-theory-typing","proof-theory-or-elim","proof-theory-raa","proof-theory-induction"],
    L3: ["proof-theory-sequent","proof-theory-beta-red","proof-theory-godel","proof-theory-forcing","proof-theory-epsilon-zero","proof-theory-structural"],
  },
  'fuzzy-linear': {
    L1: ["fuzzy-linear-fuzzy","fuzzy-linear-kleene","fuzzy-linear-alpha-cut"],
    L2: ["fuzzy-linear-lollipop","fuzzy-linear-counterfactual","fuzzy-linear-lukasiewicz","fuzzy-linear-intuitionistic","fuzzy-linear-t-norm"],
    L3: ["fuzzy-linear-linear-ops","fuzzy-linear-bang","fuzzy-linear-plus","fuzzy-linear-paraconsistent","fuzzy-linear-might","fuzzy-linear-dual"],
  },
  'set-theory': {
    L1: ["set-theory-in","set-theory-subseteq","set-theory-cup","set-theory-cap","set-theory-emptyset","set-theory-naturals","set-theory-integers","set-theory-rationals","set-theory-reals","set-theory-approx","set-theory-define","set-theory-cardinality","set-theory-complement","set-theory-product","set-theory-interval","set-theory-builder"],
    L2: ["set-theory-setminus","set-theory-complex","set-theory-mapsto","set-theory-compose","set-theory-congruent","set-theory-big-union","set-theory-bijection","set-theory-equivalence","set-theory-symdiff"],
    L3: ["set-theory-powerset","set-theory-ordinal","set-theory-choice","set-theory-zfc"],
  },
  'analysis': {
    L1: ["analysis-sum","analysis-int","analysis-epsilon","analysis-infinity","analysis-limit","analysis-derivative","analysis-delta","analysis-log"],
    L2: ["analysis-prod","analysis-partial","analysis-norm","analysis-floor","analysis-binom","analysis-lambda","analysis-taylor","analysis-sup","analysis-argmax","analysis-multi-int"],
    L3: ["analysis-nabla","analysis-aleph","analysis-gamma","analysis-uniform"],
  },
  'geometry': {
    L1: ["geometry-geom","geometry-sim-cong","geometry-radian","geometry-cross"],
    L2: ["geometry-topo-closure","geometry-div-curl","geometry-rotation","geometry-metric","geometry-ball","geometry-euler-char"],
    L3: ["geometry-oint-wedge","geometry-homeo-laplace","geometry-tangent"],
  },
  'algebra': {
    L1: ["algebra-divides","algebra-gcd","algebra-group"],
    L2: ["algebra-quotient","algebra-euler-phi","algebra-ker-im","algebra-modinv","algebra-cycle","algebra-order","algebra-coset"],
    L3: ["algebra-normal-iso","algebra-semidirect","algebra-field"],
  },
  'prob-stat': {
    L1: ["prob-stat-cond-prob","prob-stat-expectation","prob-stat-prop","prob-stat-transpose","prob-stat-variance","prob-stat-sample-mean","prob-stat-matinv","prob-stat-normal"],
    L2: ["prob-stat-dist","prob-stat-inner","prob-stat-det","prob-stat-covariance","prob-stat-hypothesis","prob-stat-estimator","prob-stat-binomial","prob-stat-poisson","prob-stat-cdf","prob-stat-ci","prob-stat-rank"],
    L3: ["prob-stat-indep","prob-stat-tensor","prob-stat-d-separation","prob-stat-entropy"],
  },
  'math-physics': {
    L1: ["math-physics-dimension","math-physics-dot"],
    L2: ["math-physics-braket","math-physics-fourier-conv","math-physics-laplace-delta","math-physics-dagger","math-physics-lagrangian","math-physics-phasor","math-physics-hamiltonian"],
    L3: ["math-physics-commutator","math-physics-einstein","math-physics-functional-derivative","math-physics-minkowski"],
  },
  'category': {
    L1: ["category-big-o","category-graph","category-digraph"],
    L2: ["category-little-o","category-morphism","category-complete","category-adjacency","category-recurrence","category-product"],
    L3: ["category-functor-nat","category-adjoint","category-yoneda-embedding","category-np","category-monad"],
  },
  'prog-universal': {
    L1: ["prog-universal-assign","prog-universal-eq","prog-universal-mod","prog-universal-and","prog-universal-or","prog-universal-ternary"],
    L2: ["prog-universal-bit-and","prog-universal-bit-xor","prog-universal-shift","prog-universal-regex-anchors","prog-universal-regex-quant","prog-universal-generics"],
    L3: ["prog-universal-regex-lookahead","prog-universal-pipe","prog-universal-regex-backref","prog-universal-bit-not"],
  },
  'vhdl': {
    L1: ["vhdl-sig-var","vhdl-port-map","vhdl-rising","vhdl-literal"],
    L2: ["vhdl-neq-concat","vhdl-entity-arch","vhdl-when-else","vhdl-unsigned","vhdl-generic","vhdl-case-is"],
    L3: ["vhdl-generate","vhdl-testbench","vhdl-resolution","vhdl-attributes"],
  },
  'verilog': {
    L1: ["verilog-nonblocking","verilog-bit-literal","verilog-posedge","verilog-blocking","verilog-module"],
    L2: ["verilog-bus-concat","verilog-slice","verilog-case","verilog-delay"],
    L3: ["verilog-case-eq","verilog-generate","verilog-signed","verilog-fork"],
  },
  'assembly': {
    L1: ["assembly-bit-set","assembly-bit-clear","assembly-hex-mmio","assembly-mov","assembly-cmp-jump"],
    L2: ["assembly-asm-addr","assembly-asm-label","assembly-xor-zero","assembly-call-stack"],
    L3: ["assembly-lea","assembly-att","assembly-syscall","assembly-cmpxchg"],
  },
  'cpp': {
    L1: ["cpp-deref","cpp-addr","cpp-member-arrow","cpp-include","cpp-printf","cpp-range-for"],
    L2: ["cpp-scope","cpp-stream","cpp-define","cpp-lambda","cpp-template","cpp-destructor","cpp-structured-binding"],
    L3: ["cpp-rvalue","cpp-unique-ptr","cpp-spaceship","cpp-coroutine"],
  },
  'go': {
    L1: ["go-short-decl","go-blank","go-receiver","go-slice","go-map","go-defer","go-goroutine"],
    L2: ["go-chan-arrow","go-variadic","go-fmt-verbs","go-interface","go-type-assert","go-iota"],
    L3: ["go-struct-tag","go-generics","go-select"],
  },
  'rust': {
    L1: ["rust-borrow","rust-range","rust-macro","rust-let-mut","rust-option","rust-match"],
    L2: ["rust-try","rust-closure","rust-derive","rust-if-let","rust-trait-bound","rust-module"],
    L3: ["rust-lifetime","rust-turbofish","rust-box-dyn","rust-async","rust-unsafe"],
  },
  'lean': {
    L1: ["lean-inductive","lean-eval-check","lean-fun"],
    L2: ["lean-by-tactic","lean-unicode-logic","lean-tactics","lean-lean3-to-lean4","lean-have"],
    L3: ["lean-anon-ctor","lean-implicit","lean-calc"],
  },
  'zig': {
    L1: ["zig-err-union","zig-try-catch","zig-opt-orelse","zig-const-var","zig-capture"],
    L2: ["zig-dot-lit","zig-comptime","zig-defer","zig-switch","zig-slice"],
    L3: ["zig-pointers","zig-allocator","zig-anytype","zig-packed"],
  },
  'rattle': {
    L1: ["rattle-result","rattle-ops-proof"],
    L2: ["rattle-requires","rattle-ensures","rattle-total","rattle-old-new","rattle-linear","rattle-prove"],
    L3: ["rattle-hoare-quant","rattle-invariant","rattle-ghost"],
  },
  'ruby': {
    L1: ["ruby-block","ruby-symbol","ruby-pred-bang","ruby-interp","ruby-ivar"],
    L2: ["ruby-spaceship","ruby-amp-proc","ruby-safe-nav","ruby-splat"],
    L3: ["ruby-case-in","ruby-define-method","ruby-prepend","ruby-refine"],
  },
  'java-csharp': {
    L1: ["java-csharp-annotation","java-csharp-var","java-csharp-lambda","java-csharp-foreach","java-csharp-null-ops"],
    L2: ["java-csharp-method-ref","java-csharp-csharp-expr","java-csharp-record","java-csharp-text-block","java-csharp-type-pattern","java-csharp-switch-expr","java-csharp-using","java-csharp-async"],
    L3: ["java-csharp-wildcard","java-csharp-range","java-csharp-yield","java-csharp-constraint"],
  },
  'kotlin': {
    L1: ["kotlin-elvis","kotlin-it-range","kotlin-val-var","kotlin-template"],
    L2: ["kotlin-bang-as","kotlin-scope-let","kotlin-member-ref","kotlin-destruct-when","kotlin-data-class","kotlin-extension"],
    L3: ["kotlin-reified","kotlin-variance","kotlin-delegate","kotlin-receiver"],
  },
  'dart': {
    L1: ["dart-cascade","dart-spread-null","dart-private-underscore","dart-null-assign","dart-interp","dart-optional"],
    L2: ["dart-arrow-named","dart-late-final","dart-future","dart-mixin"],
    L3: ["dart-record","dart-stream","dart-extension","dart-sealed"],
  },
  'swift': {
    L1: ["swift-optional","swift-range","swift-let-var","swift-interp","swift-if-let"],
    L2: ["swift-shorthand","swift-inout","swift-label","swift-enum"],
    L3: ["swift-async","swift-some-any","swift-weak","swift-wrapper"],
  },
  'lisp': {
    L1: ["lisp-sexpr","lisp-quote","lisp-define","lisp-let","lisp-cons","lisp-if"],
    L2: ["lisp-lambda","lisp-cond","lisp-set","lisp-apply"],
    L3: ["lisp-quasiquote","lisp-syntax-rules","lisp-callcc","lisp-delay"],
  },
  'erlang-elixir': {
    L1: ["erlang-elixir-pipe-match","erlang-elixir-cons","erlang-elixir-atom","erlang-elixir-interp","erlang-elixir-def"],
    L2: ["erlang-elixir-capture-actor","erlang-elixir-map","erlang-elixir-guard","erlang-elixir-receive","erlang-elixir-for"],
    L3: ["erlang-elixir-binary","erlang-elixir-with","erlang-elixir-genserver","erlang-elixir-link"],
  },
  'haskell': {
    L1: ["haskell-type-sig","haskell-fn-arrow","haskell-lambda","haskell-guard","haskell-list-comp"],
    L2: ["haskell-constraint","haskell-compose","haskell-data","haskell-do","haskell-class"],
    L3: ["haskell-fmap","haskell-bind","haskell-ap","haskell-gadt"],
  },
  'ocaml-fsharp': {
    L1: ["ocaml-fsharp-pipe","ocaml-fsharp-poly-tick","ocaml-fsharp-match","ocaml-fsharp-let-rec"],
    L2: ["ocaml-fsharp-float-dot","ocaml-fsharp-ref-mut","ocaml-fsharp-cons-semi","ocaml-fsharp-variant","ocaml-fsharp-record"],
    L3: ["ocaml-fsharp-computation","ocaml-fsharp-module-sig","ocaml-fsharp-functor","ocaml-fsharp-letop"],
  },
  'python': {
    L1: ["python-floor-div","python-pow","python-slice","python-fstring","python-is","python-in"],
    L2: ["python-unpack","python-decorator","python-comprehension","python-type-hint","python-with","python-lambda","python-except","python-dict-comp","python-dataclass"],
    L3: ["python-walrus","python-match","python-yield","python-async","python-scope"],
  },
  'lua': {
    L1: ["lua-neq","lua-concat","lua-len","lua-comment-vararg","lua-local","lua-ipairs"],
    L2: ["lua-colon-self","lua-table-meta","lua-and-or"],
    L3: ["lua-coroutine","lua-metamethods","lua-pcall","lua-close"],
  },
  'r-lang': {
    L1: ["r-lang-left-assign","r-lang-formula","r-lang-c","r-lang-na","r-lang-library","r-lang-for"],
    L2: ["r-lang-pipe-dollar","r-lang-matmul-in","r-lang-index","r-lang-lambda","r-lang-vector-logic","r-lang-ggplot"],
    L3: ["r-lang-s3","r-lang-trycatch","r-lang-superassign","r-lang-substitute"],
  },
  'php': {
    L1: ["php-dollar","php-dot-concat","php-obj-arrow","php-array-arrow","php-strict-eq"],
    L2: ["php-paamayim","php-null-spaceship","php-match","php-promotion"],
    L3: ["php-reference","php-generator","php-attribute","php-trait"],
  },
  'typescript': {
    L1: ["typescript-strict-eq","typescript-arrow","typescript-opt-chain","typescript-spread","typescript-template","typescript-destructure","typescript-optional"],
    L2: ["typescript-nullish","typescript-union-inter","typescript-async","typescript-as-const"],
    L3: ["typescript-non-null","typescript-type-guard","typescript-keyof","typescript-conditional","typescript-satisfies"],
  },
  'julia': {
    L1: ["julia-broadcast","julia-math-unicode","julia-pipe-comp","julia-range-comp","julia-index","julia-bang"],
    L2: ["julia-subtype","julia-macro","julia-dispatch","julia-do-block"],
    L3: ["julia-macro-def","julia-parametric","julia-where","julia-iterate"],
  },
  'prolog': {
    L1: ["prolog-neck","prolog-and-or","prolog-is","prolog-anon","prolog-arity"],
    L2: ["prolog-query-unify","prolog-compare","prolog-negation","prolog-findall","prolog-ite"],
    L3: ["prolog-list-cut","prolog-dcg","prolog-assert","prolog-clpfd"],
  },
  'sql': {
    L1: ["sql-neq","sql-like-wildcards","sql-star","sql-in-between","sql-null","sql-join"],
    L2: ["sql-concat","sql-cast","sql-group-by","sql-case","sql-placeholder","sql-cte","sql-union"],
    L3: ["sql-json-arrow","sql-window","sql-recursive","sql-upsert"],
  },
  'shell': {
    L1: ["shell-pipe","shell-redirect","shell-chain","shell-shebang","shell-quotes","shell-glob"],
    L2: ["shell-stderr-merge","shell-cmd-sub","shell-bg","shell-status","shell-args","shell-test","shell-param-default","shell-heredoc","shell-arith"],
    L3: ["shell-process-sub","shell-trap","shell-strict","shell-array"],
  },
  'apl': {
    L1: ["apl-iota","apl-rho","apl-reduce","apl-floor-ceil","apl-assign","apl-compress"],
    L2: ["apl-outer","apl-rotate","apl-dfn","apl-scan"],
    L3: ["apl-each","apl-tacit","apl-power","apl-domino"],
  },
  'wolfram': {
    L1: ["wolfram-list","wolfram-call","wolfram-part","wolfram-equal"],
    L2: ["wolfram-pure","wolfram-map-apply","wolfram-rule","wolfram-setdelay","wolfram-pattern","wolfram-assoc"],
    L3: ["wolfram-sugar","wolfram-module","wolfram-replace-repeated","wolfram-hold"],
  },
  'bnf': {
    L1: ["bnf-bnf-def","bnf-terminal","bnf-iso"],
    L2: ["bnf-ebnf-quant","bnf-group-except","bnf-ebnf-regex","bnf-precedence","bnf-recursion","bnf-epsilon"],
    L3: ["bnf-abnf","bnf-peg","bnf-ambiguity"],
  },
  'make-docker': {
    L1: ["make-docker-target","make-docker-docker","make-docker-workdir"],
    L2: ["make-docker-auto-vars","make-docker-make-assign","make-docker-make-prefix","make-docker-docker-args","make-docker-entrypoint","make-docker-functions","make-docker-user-health","make-docker-compose"],
    L3: ["make-docker-order-only","make-docker-recipe-shell","make-docker-call","make-docker-run-mount"],
  },
  'tex': {
    L1: ["tex-cmd-math","tex-sub-sup","tex-leftright","tex-spacing"],
    L2: ["tex-align-env","tex-mathfonts","tex-comment-pkg","tex-newcommand","tex-ref","tex-limits"],
    L3: ["tex-atom-class","tex-expansion","tex-xparse","tex-group"],
  },
  'html-xml': {
    L1: ["html-xml-tags","html-xml-entity","html-xml-doctype","html-xml-attr","html-xml-id-class"],
    L2: ["html-xml-comment-cdata","html-xml-void","html-xml-xmldecl","html-xml-numeric-ref"],
    L3: ["html-xml-xmlns","html-xml-dtd","html-xml-script-defer"],
  },
  'graph-syntax': {
    L1: ["graph-syntax-graph-arrows","graph-syntax-subgraph","graph-syntax-shapes"],
    L2: ["graph-syntax-svg-path","graph-syntax-dot-attr","graph-syntax-svg-hv","graph-syntax-sequence","graph-syntax-state","graph-syntax-viewbox"],
    L3: ["graph-syntax-svg-qa","graph-syntax-class","graph-syntax-er","graph-syntax-transform","graph-syntax-gantt"],
  },
  'url': {
    L1: ["url-scheme-auth","url-query-hash","url-relative"],
    L2: ["url-percent","url-glob-cidr","url-plus","url-data","url-gitignore"],
    L3: ["url-ipv6","url-punycode","url-text-fragment"],
  },
  'css': {
    L1: ["css-id-class","css-decl","css-units"],
    L2: ["css-combinators","css-pseudo","css-media","css-calc","css-layout"],
    L3: ["css-var-attr","css-has","css-nesting","css-container"],
  },
  'xpath': {
    L1: ["xpath-slash","xpath-dot-wild","xpath-text"],
    L2: ["xpath-attr-pred","xpath-jsonpath","xpath-jp-filter","xpath-functions","xpath-union","xpath-jp-bracket","xpath-count"],
    L3: ["xpath-axes","xpath-first","xpath-namespace","xpath-for"],
  },
  'yaml-markdown': {
    L1: ["yaml-markdown-markdown","yaml-markdown-yaml-basic","yaml-markdown-md-list","yaml-markdown-md-table","yaml-markdown-md-escape"],
    L2: ["yaml-markdown-yaml-block","yaml-markdown-cron","yaml-markdown-yaml-types","yaml-markdown-yaml-docs","yaml-markdown-md-ref"],
    L3: ["yaml-markdown-yaml-anchor","yaml-markdown-cron-or","yaml-markdown-yaml-chomp","yaml-markdown-yaml-tag"],
  },
  'schema-contract': {
    L1: ["schema-contract-gql-ops","schema-contract-proto-header","schema-contract-gql-alias","schema-contract-js-type"],
    L2: ["schema-contract-proto-tag","schema-contract-gql-bang","schema-contract-proto-oneof","schema-contract-proto-rpc","schema-contract-gql-input","schema-contract-js-required"],
    L3: ["schema-contract-proto-reserved","schema-contract-gql-union","schema-contract-js-ref","schema-contract-js-oneof"],
  },
  'staff-notation': {
    L1: ["staff-notation-clefs","staff-notation-accidentals","staff-notation-values","staff-notation-time","staff-notation-rests","staff-notation-dynamics","staff-notation-tempo"],
    L2: ["staff-notation-chords","staff-notation-repeat","staff-notation-keysig","staff-notation-artic","staff-notation-ornaments","staff-notation-fermata"],
    L3: ["staff-notation-figured-bass","staff-notation-roman","staff-notation-tuplet","staff-notation-transposing"],
  },
  'chemistry': {
    L1: ["chemistry-equil","chemistry-bonds","chemistry-gas-ppt","chemistry-periodic","chemistry-coef","chemistry-hydrate"],
    L2: ["chemistry-nuclide","chemistry-alchemy","chemistry-redox","chemistry-keq","chemistry-skeletal","chemistry-functional-groups"],
    L3: ["chemistry-smiles","chemistry-chirality","chemistry-ez","chemistry-cell"],
  },
  'braille': {
    L1: ["braille-cell","braille-letters","braille-decades"],
    L2: ["braille-number-capital","braille-punctuation","braille-numeric","braille-brackets","braille-wordsigns"],
    L3: ["braille-contractions","braille-8dot-unicode","braille-zhuyin","braille-typeform"],
  },
  'morse': {
    L1: ["morse-dot-dash","morse-spacing","morse-sos"],
    L2: ["morse-frequency-design","morse-digits","morse-chinese-telegraph","morse-legacy","morse-prosign","morse-qcode"],
    L3: ["morse-wpm","morse-tree","morse-cut-numbers","morse-rst"],
  },
  'railway-signalling': {
    L1: ["railway-signalling-semaphore","railway-signalling-colors","railway-signalling-three-kinds"],
    L2: ["railway-signalling-block-home","railway-signalling-speed-route","railway-signalling-distant","railway-signalling-aspects-jp","railway-signalling-block","railway-signalling-whistle"],
    L3: ["railway-signalling-interlocking","railway-signalling-atp","railway-signalling-trackcircuit"],
  },
  'chess-notation': {
    L1: ["chess-notation-move","chess-notation-special","chess-notation-pgn-result"],
    L2: ["chess-notation-eval","chess-notation-disambig","chess-notation-go-coord","chess-notation-fen","chess-notation-uci","chess-notation-advantage"],
    L3: ["chess-notation-variation","chess-notation-chess960","chess-notation-descriptive","chess-notation-iccf"],
  },
  'ipa': {
    L1: ["ipa-brackets","ipa-stress-len","ipa-plosives","ipa-vowels"],
    L2: ["ipa-consonants","ipa-tone-bars","ipa-affricates","ipa-fricatives","ipa-rhotics"],
    L3: ["ipa-diacritics","ipa-nonpulmonic","ipa-secondary","ipa-boundary"],
  },
  'labanotation': {
    L1: ["labanotation-staff","labanotation-directions","labanotation-levels","labanotation-columns","labanotation-start"],
    L2: ["labanotation-turns","labanotation-backdiag","labanotation-duration","labanotation-narrow","labanotation-wide"],
    L3: ["labanotation-jump","labanotation-hold","labanotation-path","labanotation-contact"],
  },
  'jianpu': {
    L1: ["jianpu-scale","jianpu-octave-dots","jianpu-duration","jianpu-rest","jianpu-key"],
    L2: ["jianpu-accidentals","jianpu-barlines","jianpu-slur","jianpu-triplet","jianpu-minor"],
    L3: ["jianpu-modulation","jianpu-grace","jianpu-chord","jianpu-cadenza"],
  },
  'xiangqi': {
    L1: ["xiangqi-pieces","xiangqi-files","xiangqi-moves","xiangqi-opening-read","xiangqi-board","xiangqi-cannon"],
    L2: ["xiangqi-ambiguity","xiangqi-special-moves","xiangqi-wxf","xiangqi-stalemate"],
    L3: ["xiangqi-numeric","xiangqi-fen","xiangqi-perpetual","xiangqi-horse-cannon"],
  },
  'esperanto': {
    L1: ["esperanto-word-classes","esperanto-tense-endings","esperanto-j-n","esperanto-mal","esperanto-supersignoj"],
    L2: ["esperanto-correlatives","esperanto-ig-igh","esperanto-deriv-suffix","esperanto-compound"],
    L3: ["esperanto-participles","esperanto-direction-n","esperanto-reflexive","esperanto-quantity"],
  },
  'lojban': {
    L1: ["lojban-bridi","lojban-cu","lojban-connectives","lojban-attitudinal","lojban-questions"],
    L2: ["lojban-lo-le","lojban-fa","lojban-se","lojban-gismu","lojban-tense"],
    L3: ["lojban-terminators","lojban-abstractions","lojban-relative","lojban-quantifier"],
  },
  'toki-pona': {
    L1: ["toki-pona-li","toki-pona-e","toki-pona-ala","toki-pona-seme","toki-pona-o"],
    L2: ["toki-pona-la","toki-pona-taso","toki-pona-prepositions","toki-pona-kin-en","toki-pona-anu"],
    L3: ["toki-pona-pi","toki-pona-nanpa","toki-pona-preverb","toki-pona-names"],
  },
};
