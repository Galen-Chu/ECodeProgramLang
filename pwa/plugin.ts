import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Plugin } from 'vite';

/** 瀏覽器都支援 woff2；KaTeX 另附的舊格式字型不必預先下載。og.png 只給分享連結的網站讀取。 */
const SKIP = /\.(ttf|woff|map)$|^sw\.js$|^og\.png$/;

/** 建置完成後，把 dist/ 的檔案清單與版本寫進 dist/sw.js。 */
export function offlinePlugin(): Plugin {
  let template = '';
  return {
    name: 'symboline-offline',
    apply: 'build',
    configResolved(config) {
      template = join(config.root, 'pwa/sw.js');
    },
    writeBundle({ dir }) {
      if (!dir) return;
      const files = readdirSync(dir, { recursive: true, withFileTypes: true })
        .filter((e) => e.isFile())
        .map((e) => join(e.parentPath, e.name).slice(dir.length + 1).replaceAll('\\', '/'))
        .filter((f) => !SKIP.test(f))
        .sort();
      const source = readFileSync(template, 'utf8');
      const hash = createHash('sha256').update(source);
      for (const f of files) hash.update(f).update(readFileSync(join(dir, f)));
      const urls = files.map((f) => (f === 'index.html' ? './' : f));
      writeFileSync(
        join(dir, 'sw.js'),
        source
          .replace("'__VERSION__'", JSON.stringify(hash.digest('hex').slice(0, 12)))
          .replace("['__FILES__']", JSON.stringify(urls)),
      );
    },
  };
}
