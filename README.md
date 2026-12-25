# Chrome 拡張機能の公開ページ

拡張ごとの紹介、プライバシーポリシー、お問い合わせ（必要なら利用規約）を GitHub Pages で公開します。

- 中身: `extensions/<slug>.json` ／ サイト全体の設定: `site.config.json` ／ ひな形: `templates/`
- `docs/` は自動で書き出されるので、手で直さないでください。
- 一度公開した slug（URL）は変えないでください。

```
node scripts/build.mjs   # docs/ を書き出す
node scripts/check.mjs   # 公開前チェック
npx serve docs           # 手元で表示
```

Node.js 18 以上で動きます。依存パッケージはありません。

GitHub Pages の設定: Settings → Pages → Deploy from a branch → `main` / `/docs`
