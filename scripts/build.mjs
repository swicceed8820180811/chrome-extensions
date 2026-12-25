// 設定（site.config.json / extensions/*.json）とひな形から docs/ を書き出す。
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { pagesOf } from '../templates/common.mjs';
import { contact } from '../templates/contact.mjs';
import { home } from '../templates/home.mjs';
import { intro } from '../templates/intro.mjs';
import { privacy } from '../templates/privacy.mjs';
import { terms } from '../templates/terms.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const DOCS = join(ROOT, 'docs');

/** ページの位置（templates/common.mjs の PAGES）ごとのひな形。 */
const TEMPLATES = { '': intro, 'privacy/': privacy, 'terms/': terms, 'contact/': contact };

const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'));

export const loadSite = () => readJson(join(ROOT, 'site.config.json'));

export const loadExtensions = () =>
  readdirSync(join(ROOT, 'extensions'))
    .filter((f) => f.endsWith('.json'))
    .sort()
    .map((file) => ({ file, ext: readJson(join(ROOT, 'extensions', file)) }));

/** 出力するファイルを「docs/ からの相対パス → 中身」で返す（書き込みはしない）。 */
export function render(site, extensions) {
  const exts = extensions.map(({ ext }) => ext).filter((e) => !e.hidden);
  const files = new Map([
    ['.nojekyll', ''],
    ['assets/style.css', readFileSync(join(ROOT, 'assets/style.css'), 'utf8')],
    ['index.html', home(site, exts)],
  ]);
  for (const ext of exts)
    for (const { path } of pagesOf(ext)) files.set(`${ext.slug}/${path}index.html`, TEMPLATES[path](site, ext));
  return files;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  // 先に全ページを組み立て、失敗したら docs/ に触らない
  const files = render(loadSite(), loadExtensions());
  rmSync(DOCS, { recursive: true, force: true });
  for (const [path, content] of files) {
    const out = join(DOCS, path);
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, content);
  }
  console.log(`docs/ に ${files.size} ファイルを書き出しました`);
}
