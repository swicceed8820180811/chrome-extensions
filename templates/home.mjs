import { page, pick } from './common.mjs';

export const home = (site, exts) =>
  page({
    site,
    title: site.siteName,
    description: `${site.siteName.ja} / ${site.siteName.en}`,
    body: (lang) =>
      `<ul class="cards">\n${exts
        .map(
          (e) =>
            `<li><a href="./${e.slug}/">${pick(e.name, lang)}</a><p>${pick(e.tagline, lang)}</p></li>`,
        )
        .join('\n')}\n</ul>`,
  });
