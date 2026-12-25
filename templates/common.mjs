// 全ページ共通の部品。文言を全拡張で変えるときは templates/ を直す。

export const LANGS = ['ja', 'en'];

export const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/** 日英の文言の組から、指定言語の文字列を返す。 */
export const pick = (text, lang) => esc(text[lang]);

/** 箇条書き。items は HTML にした文字列。 */
export const ul = (items) => `<ul>\n${items.map((i) => `<li>${i}</li>`).join('\n')}\n</ul>`;

export const list = (items, lang) => ul(items.map((i) => pick(i, lang)));

export const section = (title, body) => `<h3>${esc(title)}</h3>\n${body}`;

/** 項目がなければ見出しごと出さない。 */
export const listSection = (title, items) => (items.length ? section(title, ul(items)) : '');

export const joinBlocks = (blocks) => blocks.filter(Boolean).join('\n');

export const link = (url, label) => `<a href="${esc(url)}">${esc(label)}</a>`;

// 未設定のときの表示（check.mjs が公開前に止める）
const PENDING = { ja: '準備中', en: 'Coming soon' };

const DEVELOPER = {
  ja: { title: '開発者と連絡先', dev: '開発者', mail: '連絡先' },
  en: { title: 'Developer and contact', dev: 'Developer', mail: 'Contact' },
};

/** 開発者名と連絡先の段落。mailLabel でメール欄の見出しを変えられる。 */
export function developerHtml(site, lang, mailLabel = DEVELOPER[lang].mail) {
  const mail = site.contactEmail ? link(`mailto:${site.contactEmail}`, site.contactEmail) : PENDING[lang];
  return `<p>${DEVELOPER[lang].dev}: ${esc(site.developerName || PENDING[lang])}<br>${mailLabel}: ${mail}</p>`;
}

export const developerSection = (site, lang) => section(DEVELOPER[lang].title, developerHtml(site, lang));

/** ポリシーと規約の日付の行。 */
export const datesHtml = ({ effective, updated }, lang) =>
  `<p class="dates">${{
    ja: `制定日: ${effective} ／ 最終更新日: ${updated}`,
    en: `Effective: ${effective} / Last updated: ${updated}`,
  }[lang]}</p>`;

/** 拡張ごとのページの一覧。ナビと build.mjs の出力はここから決まる。 */
const PAGES = [
  { path: '', label: '紹介 / About' },
  { path: 'privacy/', label: 'プライバシーポリシー / Privacy' },
  { path: 'terms/', label: '利用規約 / Terms', exists: (ext) => Boolean(ext.terms) },
  { path: 'contact/', label: 'お問い合わせ / Contact' },
];

export const pagesOf = (ext) => PAGES.filter((p) => !p.exists || p.exists(ext));

const navHtml = (ext, current, root) =>
  `<nav aria-label="ページ / Pages">\n${pagesOf(ext)
    .map(
      ({ path, label }) =>
        `<a href="${root}${ext.slug}/${path}"${path === current ? ' aria-current="page"' : ''}>${label}</a>`,
    )
    .join('\n')}\n</nav>`;

/**
 * 1ページ分の HTML。日本語と英語を縦に並べる。
 * ext がなければトップページ。sub は拡張のフォルダの中での位置（PAGES の path）、body は言語を受け取って本文を返す関数。
 */
export function page({ site, ext, sub = '', title, description, body }) {
  const path = ext ? `${ext.slug}/${sub}` : '';
  const root = '../'.repeat(path.split('/').length - 1) || './';
  const url = `${site.siteUrl.replace(/\/$/, '')}/${path}`;
  const blocks = LANGS.map(
    (lang) => `<section id="${lang}" lang="${lang}">\n<h2>${pick(title, lang)}</h2>\n${body(lang)}\n</section>`,
  ).join('\n');
  return `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title.ja === title.en ? title.ja : `${title.ja} / ${title.en}`)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(url)}">
<link rel="stylesheet" href="${root}assets/style.css">
</head>
<body>
<header>
<a class="home" href="${root}">${esc(site.siteName.ja)} / ${esc(site.siteName.en)}</a>
<p class="lang"><a href="#ja" lang="ja">日本語</a> <a href="#en" lang="en">English</a></p>
</header>
<main>
${ext ? navHtml(ext, sub, root) + '\n' : ''}${blocks}
</main>
</body>
</html>
`;
}

/** ポリシーなど、拡張の下のページ。題名に拡張の名前を付ける。 */
export const subPage = ({ site, ext, sub, titles, body }) =>
  page({
    site,
    ext,
    sub,
    title: { ja: `${titles.ja.title} - ${ext.name.ja}`, en: `${titles.en.title} - ${ext.name.en}` },
    description: `${titles.ja.title} / ${titles.en.title}: ${ext.name.en}`,
    body,
  });
