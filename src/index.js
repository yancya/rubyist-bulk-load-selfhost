// /（と /index.html）へのアクセスだけをこの Worker が受け、言語別ページ（/ja/ /en/）へ振り分ける。
// それ以外のパスは静的アセット（docs/）がそのまま返す（wrangler.jsonc の run_worker_first 参照）。

export const SUPPORTED = ["ja", "en"];
const FALLBACK = "en"; // 対応言語が Accept-Language に無いとき
const NO_HEADER = "ja"; // Accept-Language 自体が無いとき
const ENTRY_PATHS = ["/", "/index.html"]; // wrangler.jsonc の run_worker_first と揃える

function cookieLang(cookie) {
  for (const part of (cookie ?? "").split(";")) {
    const [key, value] = part.trim().split("=");
    if (key === "lang" && SUPPORTED.includes(value)) return value;
  }
  return null;
}

function acceptLang(header) {
  const candidates = header
    .split(",")
    .map((entry, index) => {
      const [tag, ...params] = entry.trim().split(";");
      const qParam = params.map((p) => p.trim().toLowerCase()).find((p) => p.startsWith("q="));
      const q = qParam ? Number(qParam.slice(2)) : 1;
      const valid = Number.isFinite(q) && q >= 0 && q <= 1;
      return { lang: tag.trim().split("-")[0].toLowerCase(), q: valid ? q : 0, index };
    })
    .filter(({ lang, q }) => q > 0 && SUPPORTED.includes(lang))
    .sort((a, b) => b.q - a.q || a.index - b.index);
  return candidates[0]?.lang ?? FALLBACK;
}

export function pickLang({ cookie, acceptLanguage } = {}) {
  return cookieLang(cookie) ?? (acceptLanguage?.trim() ? acceptLang(acceptLanguage) : NO_HEADER);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!ENTRY_PATHS.includes(url.pathname)) return env.ASSETS.fetch(request);

    const lang = pickLang({
      cookie: request.headers.get("Cookie"),
      acceptLanguage: request.headers.get("Accept-Language"),
    });
    return new Response(null, {
      status: 302,
      headers: {
        Location: new URL(`/${lang}/${url.search}`, url).toString(),
        Vary: "Accept-Language, Cookie",
        "Cache-Control": "private, no-store",
      },
    });
  },
};
