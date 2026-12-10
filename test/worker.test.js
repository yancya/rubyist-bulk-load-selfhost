import { test } from "node:test";
import assert from "node:assert/strict";
import worker, { pickLang } from "../src/index.js";

test("Cookie の lang が最優先", () => {
  assert.equal(pickLang({ cookie: "lang=en", acceptLanguage: "ja" }), "en");
  assert.equal(pickLang({ cookie: "foo=1; lang=ja", acceptLanguage: "en-US" }), "ja");
});

test("Cookie の lang が未対応の値なら無視する", () => {
  assert.equal(pickLang({ cookie: "lang=fr", acceptLanguage: "ja" }), "ja");
});

test("Accept-Language の主言語タグで判定する", () => {
  assert.equal(pickLang({ acceptLanguage: "ja-JP,ja;q=0.9" }), "ja");
  assert.equal(pickLang({ acceptLanguage: "en-US,en;q=0.9" }), "en");
});

test("Accept-Language の q 値が高い対応言語を選ぶ", () => {
  assert.equal(pickLang({ acceptLanguage: "fr;q=1, en;q=0.5, ja;q=0.8" }), "ja");
  assert.equal(pickLang({ acceptLanguage: "ja;q=0.3, en" }), "en");
});

test("q=0 の言語は選ばない", () => {
  assert.equal(pickLang({ acceptLanguage: "ja;q=0, fr" }), "en");
});

test("対応言語が無いブラウザは英語", () => {
  assert.equal(pickLang({ acceptLanguage: "fr-FR,de;q=0.8" }), "en");
});

test("Accept-Language が無ければ日本語", () => {
  assert.equal(pickLang({}), "ja");
});

test("/ は判定した言語のページへ 302 し、キャッシュさせない", async () => {
  const res = await worker.fetch(
    new Request("https://example.test/", { headers: { "Accept-Language": "en-US" } }),
    { ASSETS: { fetch: () => assert.fail("assets should not be called") } },
  );
  assert.equal(res.status, 302);
  assert.equal(res.headers.get("Location"), "https://example.test/en/");
  assert.match(res.headers.get("Vary"), /Accept-Language/);
  assert.match(res.headers.get("Vary"), /Cookie/);
  assert.match(res.headers.get("Cache-Control"), /no-store/);
});

test("/ 以外は静的アセットに任せる", async () => {
  const res = await worker.fetch(new Request("https://example.test/en/"), {
    ASSETS: { fetch: () => new Response("asset") },
  });
  assert.equal(await res.text(), "asset");
});

test("q パラメータは大文字小文字を区別しない", () => {
  assert.equal(pickLang({ acceptLanguage: "ja;Q=0.1, en;q=0.5" }), "en");
});

test("空白だけの Accept-Language はヘッダ無しと同じ扱い", () => {
  assert.equal(pickLang({ acceptLanguage: "   " }), "ja");
});

test("302 でクエリ文字列を引き継ぐ", async () => {
  const res = await worker.fetch(
    new Request("https://example.test/?utm_source=x", { headers: { "Accept-Language": "ja" } }),
    { ASSETS: { fetch: () => assert.fail("assets should not be called") } },
  );
  assert.equal(res.headers.get("Location"), "https://example.test/ja/?utm_source=x");
});

test("/index.html も言語別ページへ振り分ける", async () => {
  const res = await worker.fetch(
    new Request("https://example.test/index.html", { headers: { "Accept-Language": "en" } }),
    { ASSETS: { fetch: () => assert.fail("assets should not be called") } },
  );
  assert.equal(res.status, 302);
  assert.equal(res.headers.get("Location"), "https://example.test/en/");
});

test("言語タグ側の空白を無視する", () => {
  assert.equal(pickLang({ acceptLanguage: "ja ;q=1, en;q=0.5" }), "ja");
});

test("0〜1 の範囲外の q 値は無効として扱う", () => {
  assert.equal(pickLang({ acceptLanguage: "en;q=2, ja;q=0.5" }), "ja");
  assert.equal(pickLang({ acceptLanguage: "en;q=Infinity, ja;q=0.5" }), "ja");
});
