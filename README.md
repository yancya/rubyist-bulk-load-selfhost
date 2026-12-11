# rubyist-bulk-load-selfhost

https://rubyist-bulk-load-selfhost.yancya.dev のソースコード。

**Rubyist Bulk Load Selfhost** の告知サイト。RubyKaigi 2027（2027-04-14〜16、宮崎）へ、神戸三宮発の宮崎カーフェリーの同じ便を各自で予約して乗り合わせよう、と呼びかけるビーコン的な告知ページ（取りまとめ・申し込み受付はしない）。ビルド工程のない静的サイト。

## 構成

- `docs/` … 配信される静的ファイル一式
  - `ja/index.html` / `en/index.html` … 告知ページ本文（日本語／英語）。内容を変えるときは両方そろえる
  - `images/hero.svg` … ヒーロー用オリジナルイラスト（日本語／英語ページ共通、文字なし）
  - `main.css` … スタイル（ライト／ダークモード対応）
  - `lang-switch.js` … 言語切り替えリンクを押したとき Cookie `lang` に覚えさせる
- `src/index.js` … `/`（と `/index.html`）へのアクセスだけを受ける Worker。クエリ文字列は引き継ぐ。Cookie `lang` → `Accept-Language` の順で言語を決めて `/ja/` か `/en/` へ 302 する（`Accept-Language` が無ければ日本語、対応言語が無ければ英語）
- `test/` … `src/index.js` のテスト（`node --test`）
- `wrangler.jsonc` … Cloudflare Workers の設定。custom domain `rubyist-bulk-load-selfhost.yancya.dev`、`run_worker_first: ["/", "/index.html"]` で入口だけ Worker に通す

もともとは [yancya/penlight](https://github.com/yancya/penlight)（penlight.yancya.dev）と同じ静的アセットのみの構成で、言語の振り分けのために Worker スクリプトを足した。package.json は置かず、wrangler は npx で呼ぶ。

## テスト

```sh
node --test
```

## ローカル確認

```sh
npx wrangler dev
```

`/` の振り分けまで確認できる。ページの見た目だけなら `ruby -run -e httpd docs -p 8080` で `/ja/` `/en/` を開けばよい。

## デプロイ

```sh
npx wrangler deploy
```

Worker `rubyist-bulk-load-selfhost`（yancya アカウント）に `docs/` がアップロードされる。DNS レコードは custom domain 設定により Cloudflare が自動で作成・管理する（手動で CNAME を作らないこと）。

`cf deploy` は wrangler.jsonc を読まず `cloudflare.config.ts` 等を自動生成しようとし、custom domain も引き継がないので、現状は wrangler を使う（2026-12-09 確認、cf 1.0.0-rc.2）。

## 方針

取りまとめはしない。申し込み・人数集計・一括予約はせず、`<section id="join">` で「申し込み不要、同じ便を各自予約」と案内し、目印として X のハッシュタグ `#rubyist_bulk_load_selfhost` を案内する。
個人情報を集めるフォームや送信機能はこのサイトに置かない。

DNS の記録は [yancya/domains](https://github.com/yancya/domains) の `yancya.dev.md` を参照。
