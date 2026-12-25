import { developerHtml, pick, subPage } from './common.mjs';

const T = {
  ja: { title: 'お問い合わせ', lead: (n) => `「${n}」の不具合の報告、ご質問、ご要望は、次のメールアドレスへお送りください。`, mail: 'メール', tips: '不具合の場合は、拡張機能のバージョン、Chrome のバージョン、起きたことと手順を書いていただくと調べやすくなります。', warn: 'API キーやパスワードは、メールに書かないでください。' },
  en: { title: 'Contact', lead: (n) => `For bug reports, questions and requests about "${n}", please email the address below.`, mail: 'Email', tips: 'For bugs, it helps to include the extension version, your Chrome version, what happened and the steps to reproduce it.', warn: 'Please do not include API keys or passwords in your email.' },
};

export const contact = (site, ext) =>
  subPage({
    site,
    ext,
    sub: 'contact/',
    titles: T,
    body: (lang) => {
      const t = T[lang];
      return `<p>${t.lead(pick(ext.name, lang))}</p>
${developerHtml(site, lang, t.mail)}
<p>${t.tips}</p>
<p><strong>${t.warn}</strong></p>`;
    },
  });
