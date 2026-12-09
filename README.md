# rubyist-bulk-load-selfhost

https://rubyist-bulk-load-selfhost.yancya.dev のソースコード。

**Rubyist Bulk Load Selfhost** の告知サイト。RubyKaigi 2027（2027-04-14〜16、宮崎）へ、神戸三宮発の宮崎カーフェリーの同じ便を各自で予約して乗り合わせよう、と呼びかけるビーコン的な告知ページ（取りまとめ・申し込み受付はしない）。ビルド工程のない静的サイト。

## 構成

- `docs/` … 配信される静的ファイル一式
  - `index.html` … 告知ページ本文
  - `main.css` … スタイル（ライト／ダークモード対応）
- `wrangler.jsonc` … Cloudflare Workers（静的アセットのみ）の設定。custom domain `rubyist-bulk-load-selfhost.yancya.dev`

構成は [yancya/penlight](https://github.com/yancya/penlight)（penlight.yancya.dev）に合わせている。package.json は置かず、wrangler は npx で呼ぶ。

## ローカル確認

```sh
ruby -run -e httpd docs -p 8080
```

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
