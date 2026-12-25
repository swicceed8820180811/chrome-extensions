import { datesHtml, developerSection, esc, joinBlocks, link, list, listSection, pick, section, subPage } from './common.mjs';

const T = {
  ja: {
    title: 'プライバシーポリシー',
    intro: (n) => `このポリシーは、Chrome 拡張機能「${n}」が扱う情報について説明します。`,
    sent: '外部に送る情報', cols: ['送る情報', '送信先', '目的'],
    noSent: 'この拡張機能は、外部のサーバーと通信しません。', only: '送信先は上の表のとおりで、これ以外の外部サーバーとは通信しません。',
    notSent: '送らない情報', noServer: '開発者はサーバーを運営しておらず、開発者に情報が送られることはありません。',
    stored: 'ブラウザ内に保存する情報', storedLead: '次の情報を、お使いのブラウザ内（Chrome の拡張機能用ストレージ）に保存します。', noStored: 'この拡張機能は、情報を保存しません。',
    deletion: '情報の削除', uninstall: '拡張機能を削除すると、ブラウザ内に保存した情報はすべて消えます。',
    perms: '使用する権限', permCols: ['権限', '理由'], third: '外部サービス',
    use: '情報の利用と提供',
    useItems: ['利用状況の計測、広告、追跡は行いません。', '情報を販売したり、上記の目的以外に使ったり、上記の送信先以外の第三者に渡したりしません。', '拡張機能が扱う情報の利用は、限定的使用（Limited Use）の要件を含む Chrome ウェブストアのユーザーデータ ポリシーに従います。'],
    site: 'このサイトとお問い合わせ', siteItems: ['このサイトは GitHub Pages で公開しています。サイト独自の計測は行いませんが、GitHub がアクセス元の IP アドレスなどを記録する場合があります。', 'メールでお問い合わせいただいた場合、メールアドレスと内容は返信と対応のために使います。'],
    changes: '変更', changesBody: 'このポリシーを変更する場合は、このページを更新し、最終更新日を改めます。',
  },
  en: {
    title: 'Privacy Policy',
    intro: (n) => `This policy explains what information the Chrome extension "${n}" handles.`,
    sent: 'Information sent outside your browser', cols: ['Information', 'Sent to', 'Purpose'],
    noSent: 'This extension does not communicate with any external server.', only: 'The extension communicates with no external server other than those in the table above.',
    notSent: 'Information that is not sent', noServer: 'The developer runs no server, and nothing is sent to the developer.',
    stored: 'Information stored in your browser', storedLead: 'The following is stored in your browser (in Chrome extension storage).', noStored: 'This extension does not store any information.',
    deletion: 'Deleting information', uninstall: 'Uninstalling the extension removes everything it stored in your browser.',
    perms: 'Permissions', permCols: ['Permission', 'Reason'], third: 'External services',
    use: 'Use and sharing',
    useItems: ['There is no analytics, advertising or tracking.', 'Information is not sold, used for purposes other than those above, or passed to other third parties.', 'The use of information received through the extension adheres to the Chrome Web Store User Data Policy, including the Limited Use requirements.'],
    site: 'This website and inquiries', siteItems: ['This website is hosted on GitHub Pages. It has no analytics of its own, but GitHub may log visitor information such as IP addresses.', 'If you contact us by email, your address and message are used to reply and to handle your inquiry.'],
    changes: 'Changes', changesBody: 'If this policy changes, this page and its last-updated date will be updated.',
  },
};

const table = (cols, rows) =>
  `<div class="table"><table>\n<thead><tr>${cols.map((c) => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead>\n<tbody>\n${rows
    .map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`)
    .join('\n')}\n</tbody>\n</table></div>`;

export const privacy = (site, ext) =>
  subPage({
    site,
    ext,
    sub: 'privacy/',
    titles: T,
    body: (lang) => {
      const t = T[lang];
      const sent = ext.dataSent.length
        ? `${table(t.cols, ext.dataSent.map((d) => [pick(d.what, lang), typeof d.destination === 'string' ? `<code>${esc(d.destination)}</code>` : pick(d.destination, lang), pick(d.purpose, lang)]))}\n<p>${t.only}</p>`
        : `<p>${t.noSent}</p>`;
      return joinBlocks([
        datesHtml(ext.policy, lang),
        `<p>${t.intro(pick(ext.name, lang))}</p>`,
        section(t.sent, sent),
        listSection(t.notSent, ext.notSent.map((i) => pick(i, lang))),
        ext.noDeveloperServer ? `<p>${t.noServer}</p>` : '',
        section(t.stored, ext.dataStored.length ? `<p>${t.storedLead}</p>\n${list(ext.dataStored, lang)}` : `<p>${t.noStored}</p>`),
        ext.dataStored.length ? section(t.deletion, `<p>${ext.dataDeletion ? `${pick(ext.dataDeletion, lang)} ` : ''}${t.uninstall}</p>`) : '',
        section(t.perms, table(t.permCols, ext.permissions.map((p) => [`<code>${esc(p.name)}</code>`, pick(p.why, lang)]))),
        listSection(t.third, ext.thirdParties.map((p) => `${link(p.url, p.name)}: ${pick(p.note, lang)}`)),
        listSection(t.use, t.useItems.map(esc)),
        listSection(t.site, t.siteItems.map(esc)),
        section(t.changes, `<p>${t.changesBody}</p>`),
        developerSection(site, lang),
      ]);
    },
  });
