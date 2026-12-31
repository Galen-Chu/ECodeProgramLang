import { content as progUniversal } from './prog-universal';
import { content as vhdl } from './vhdl';
import { content as verilog } from './verilog';
import { content as assembly } from './assembly';
import { content as cpp } from './cpp';
import { content as go } from './go';
import { content as rust } from './rust';
import { content as lean } from './lean';
import { content as zig } from './zig';
import { content as rattle } from './rattle';
import { content as ruby } from './ruby';
import { content as javaCsharp } from './java-csharp';
import { content as kotlin } from './kotlin';
import { content as dart } from './dart';
import { content as swift } from './swift';
import { content as lisp } from './lisp';
import { content as erlangElixir } from './erlang-elixir';
import { content as haskell } from './haskell';
import { content as ocamlFsharp } from './ocaml-fsharp';
import { content as python } from './python';
import { content as lua } from './lua';
import { content as rLang } from './r-lang';
import { content as php } from './php';
import { content as typescript } from './typescript';
import { content as julia } from './julia';
import { content as prolog } from './prolog';
import { content as sql } from './sql';
import { content as shell } from './shell';
import { content as apl } from './apl';
import { content as wolfram } from './wolfram';
import type { LineContent } from '../../../types/learning';

// 程式語言月台（七大演化系統）：順序同 lines.ts
export const LINE_CONTENTS: LineContent[] = [
  progUniversal,
  vhdl,
  verilog,
  assembly,
  cpp,
  go,
  rust,
  lean,
  zig,
  rattle,
  ruby,
  javaCsharp,
  kotlin,
  dart,
  swift,
  lisp,
  erlangElixir,
  haskell,
  ocamlFsharp,
  python,
  lua,
  rLang,
  php,
  typescript,
  julia,
  prolog,
  sql,
  shell,
  apl,
  wolfram,
];
