# rubyist-bulkload-selfhost

https://rubyist-bulkload-selfhost.yancya.dev のソースコード。

**Rubyist Bulkload Selfhost** の告知サイト。RubyKaigi 2027（2027-04-14〜16、宮崎）へ、神戸三宮発の宮崎カーフェリーの同じ便を各自で予約して乗り合わせよう、と呼びかけるビーコン的な告知ページ（取りまとめ・申し込み受付はしない）。ビルド工程のない静的サイト。

## 構成

- `docs/` … GitHub Pages で配信される本体（CNAME = rubyist-bulkload-selfhost.yancya.dev）
  - `index.html` … 告知ページ本文
  - `main.css` … スタイル（ライト／ダークモード対応）
- `.github/workflows/static.yml` … `main` への push で `docs/` を GitHub Pages にデプロイする

構成とデプロイ方式は [yancya-club/bon-voyage](https://github.com/yancya-club/bon-voyage) に合わせている。

## ローカル確認

```sh
ruby -run -e httpd docs -p 8080
```

## 方針

取りまとめはしない。申し込み・人数集計・一括予約はせず、`<section id="join">` で「申し込み不要、同じ便を各自予約」と案内する。
個人情報を集めるフォームや送信機能はこのサイトに置かない。

## 公開手順（未実施）

1. GitHub に `yancya/rubyist-bulkload-selfhost` を作成して push
2. Settings → Pages で Source を「GitHub Actions」にし、Custom domain に `rubyist-bulkload-selfhost.yancya.dev` を設定
3. Cloudflare の yancya.dev ゾーンに `rubyist-bulkload-selfhost` CNAME → `yancya.github.io` を **DNS only** で追加
4. 証明書発行後に Enforce HTTPS を有効化（`.dev` は HSTS preload 対象のため、HTTPS が通るまでブラウザからは開けない）

DNS の記録は [yancya/domains](https://github.com/yancya/domains) の `yancya.dev.md` を参照。
