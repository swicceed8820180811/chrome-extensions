import { datesHtml, developerSection, joinBlocks, list, pick, section, subPage } from './common.mjs';

const T = {
  ja: { title: '利用規約', intro: (n) => `「${n}」（以下「本拡張機能」）を利用した時点で、この規約に同意したものとみなします。` },
  en: { title: 'Terms of Use', intro: (n) => `By using "${n}" (the "extension") you agree to these terms.` },
};

export const terms = (site, ext) =>
  subPage({
    site,
    ext,
    sub: 'terms/',
    titles: T,
    body: (lang) => {
      const t = T[lang];
      return joinBlocks([
        datesHtml(ext.terms, lang),
        `<p>${t.intro(pick(ext.name, lang))}</p>`,
        ...ext.terms.sections.map((s) => section(s.title[lang], list(s.items, lang))),
        developerSection(site, lang),
      ]);
    },
  });
