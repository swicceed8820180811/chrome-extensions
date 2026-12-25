// 公開前チェック: 未設定、日英の書き漏れ、禁止の記述、外部の読み込み、build し忘れ。
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { LANGS } from '../templates/common.mjs';
import { DOCS, loadExtensions, loadSite, render } from './build.mjs';

const banned = [
  /example\.com/i,
  /replace-me/i,
  /stripe/i,
  /workers\.dev/i,
  /checkout/i,
  /PRO\s?版/,
  /特商法|特定商取引/,
  /powered by/i,
  /公式アプリ/,
  /提携/,
];
// 外部のフォント・スクリプト・画像・計測の読み込み（リンクの <a> と canonical は対象外）
const externalLoad = [
  /<script\b/i,
  /<iframe\b/i,
  /\bsrc\s*=\s*["']?(https?:)?\/\//i,
  /<link\b(?=[^>]*rel="(?!canonical")[^"]*")(?=[^>]*href="(https?:)?\/\/)/i,
  /@import/i,
  /url\(\s*["']?(https?:)?\/\//i,
];

const problems = [];
const add = (where, message) => problems.push(`${where}: ${message}`);
const isDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s ?? '') && !Number.isNaN(Date.parse(s));

/** 日英の組になっている値をたどり、片方でも空なら報告する。 */
function checkText(value, where) {
  if (Array.isArray(value)) return value.forEach((v, i) => checkText(v, `${where}[${i}]`));
  if (value === null || typeof value !== 'object') return;
  if (LANGS.some((lang) => lang in value)) {
    for (const lang of LANGS) if (!value[lang]?.trim()) add(where, `${lang} が空です`);
    return;
  }
  for (const [k, v] of Object.entries(value)) checkText(v, `${where}.${k}`);
}

function checkDates(dates, where) {
  for (const key of ['effective', 'updated']) if (!isDate(dates?.[key])) add(where, `${key} の日付がありません（YYYY-MM-DD）`);
  if (dates?.updated < dates?.effective) add(where, 'updated が effective より前です');
}

function checkExtension({ file, ext }) {
  const where = `extensions/${file}`;
  if (!/^[a-z0-9-]+$/.test(ext.slug ?? '')) add(where, 'slug は英小文字・数字・ハイフンだけにしてください');
  if (`${ext.slug}.json` !== file) add(where, 'slug とファイル名が違います');
  for (const key of ['name', 'tagline']) if (LANGS.some((lang) => !ext[key]?.[lang])) add(where, `${key} がありません`);
  for (const key of ['features', 'requirements', 'notices', 'dataSent', 'notSent', 'dataStored', 'permissions', 'thirdParties'])
    if (!Array.isArray(ext[key])) add(where, `${key} がありません（なければ [] にする）`);
  if (typeof ext.noDeveloperServer !== 'boolean') add(where, 'noDeveloperServer を true / false で書いてください');
  if (ext.storeUrl && !ext.storeUrl.startsWith('https://chromewebstore.google.com/')) add(where, 'storeUrl がストアのURLではありません');
  checkText(ext, where);
  checkDates(ext.policy, `${where} policy`);
  if (ext.terms) checkDates(ext.terms, `${where} terms`);
  // 送信先のホストは、権限の欄にも書かれているはず（利用者が決める送信先は日英の文で書き、対象外）
  for (const d of ext.dataSent ?? [])
    if (typeof d.destination === 'string' && !(ext.permissions ?? []).some((p) => p.name.startsWith(`${d.destination}/`)))
      add(where, `送信先 ${d.destination} が permissions にありません`);
}

const site = loadSite();
const extensions = loadExtensions();
if (!site.developerName?.trim()) add('site.config.json', 'developerName（開発者の表示名）が未設定です');
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(site.contactEmail ?? '')) add('site.config.json', 'contactEmail（連絡先メール）が未設定です');
if (!/^https:\/\//.test(site.siteUrl ?? '')) add('site.config.json', 'siteUrl が未設定です');
checkText(site, 'site.config.json');
extensions.forEach(checkExtension);

let expected = null;
try {
  expected = render(site, extensions);
} catch (e) {
  add('build', `ページを作れません（${e.message}）`);
}

if (expected) {
  const actual = existsSync(DOCS)
    ? readdirSync(DOCS, { recursive: true, withFileTypes: true })
        .filter((d) => d.isFile() && d.name !== '.DS_Store')
        .map((d) => relative(DOCS, join(d.parentPath ?? d.path, d.name)).split(sep).join('/'))
    : [];
  const stale =
    actual.some((p) => !expected.has(p)) ||
    [...expected].some(([p, c]) => !actual.includes(p) || readFileSync(join(DOCS, p), 'utf8') !== c);
  if (stale) add('docs/', '設定やひな形と一致しません。node scripts/build.mjs を実行してください');

  for (const [path, content] of expected) {
    for (const re of banned) {
      const hit = content.match(re);
      if (hit) add(`docs/${path}`, `禁止の記述「${hit[0]}」があります`);
    }
    for (const re of externalLoad) if (re.test(content)) add(`docs/${path}`, `外部の読み込みまたはスクリプトがあります（${re}）`);
  }
}

if (problems.length) {
  console.error(`公開前チェック NG（${problems.length} 件）`);
  for (const p of problems) console.error(`- ${p}`);
  process.exit(1);
}
console.log('公開前チェック OK');
