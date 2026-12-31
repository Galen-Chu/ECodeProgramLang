import { content as bnf } from './bnf';
import { content as makeDocker } from './make-docker';
import { content as tex } from './tex';
import { content as htmlXml } from './html-xml';
import { content as graphSyntax } from './graph-syntax';
import { content as url } from './url';
import { content as css } from './css';
import { content as xpath } from './xpath';
import { content as yamlMarkdown } from './yaml-markdown';
import { content as schemaContract } from './schema-contract';
import type { LineContent } from '../../../types/learning';

// 標記・樣式與定址語法月台：順序同 lines.ts
export const LINE_CONTENTS: LineContent[] = [
  bnf,
  makeDocker,
  tex,
  htmlXml,
  graphSyntax,
  url,
  css,
  xpath,
  yamlMarkdown,
  schemaContract,
];
