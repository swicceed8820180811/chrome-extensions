import { esc, joinBlocks, link, listSection, page, pick } from './common.mjs';

const T = {
  ja: { beta: 'ベータ版のため、機能や表示は予告なく変わることがあります。', store: 'Chrome ウェブストアで見る', soon: '公開準備中', features: 'できること', req: '必要なもの', notices: 'ご注意' },
  en: { beta: 'This is a beta release. Features and screens may change without notice.', store: 'View on the Chrome Web Store', soon: 'Not yet available in the store', features: 'What it does', req: 'What you need', notices: 'Please note' },
};

export const intro = (site, ext) =>
  page({
    site,
    ext,
    title: ext.name,
    description: ext.tagline.ja,
    body: (lang) => {
      const t = T[lang];
      const texts = (items) => items.map((i) => pick(i, lang));
      return joinBlocks([
        `<p class="lead">${pick(ext.tagline, lang)}</p>`,
        `<p class="store">${ext.storeUrl ? link(ext.storeUrl, t.store) : t.soon}</p>`,
        listSection(t.features, texts(ext.features)),
        listSection(t.req, texts(ext.requirements)),
        listSection(t.notices, [...(ext.beta ? [esc(t.beta)] : []), ...texts(ext.notices)]),
      ]);
    },
  });
