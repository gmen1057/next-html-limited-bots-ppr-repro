# Repro: custom `htmlLimitedBots` UA (not in built-in list) breaks PPR resume and drops all metadata

With `cacheComponents: true`, when a request's user agent matches the **custom** `htmlLimitedBots`
regex from `next.config.mjs` but does **not** match Next's built-in `HTML_LIMITED_BOT_UA_RE`
(`next/dist/shared/lib/router/utils/html-bots.js`), the PPR resume fails with:

```
⨯ Error: Expected the resume to render <div> in this slot but instead it rendered <__next_metadata_boundary__>.
The tree doesn't match so React will fallback to client rendering.
```

and — worse — the response HTML contains **no metadata at all**: no `<title>`, no
`<meta name="description">`, no canonical. Since html-limited bots don't execute JS,
those crawlers never see any metadata for the page.

UAs that match **both** the custom regex and the built-in list (e.g. `Twitterbot`) are fine.

## Setup

```bash
npm install
npm run build
PORT=3622 npm start
```

`next.config.mjs`:

```js
const nextConfig = {
  cacheComponents: true,
  htmlLimitedBots: /GoogleOther|MySpecialBot|Twitterbot/i,
};
```

The page is `app/[locale]/items/[slug]/page.js` — fully static, `generateMetadata` from params,
`generateStaticParams` on the `[locale]` level only (article slugs are not prerendered,
mirroring a CMS/encyclopedia setup). Build shows `◐ (Partial Prerender)`.

## Reproduce

```bash
# 1. UA matching ONLY the custom regex → resume error + metadata missing
curl -s -A 'MySpecialBot/1.0' http://localhost:3622/en/items/a | grep -c '<title>'   # 0 (!)
# server log: "Expected the resume to render <div> in this slot but instead it rendered <__next_metadata_boundary__>"

# 2. Same class of UA, e.g. GoogleOther (Google's crawler) → same failure
curl -s -A 'Mozilla/5.0 (compatible; GoogleOther)' http://localhost:3622/en/items/b | grep -c '<title>'   # 0 (!)

# 3. UA matching BOTH custom regex and built-in HTML_LIMITED_BOT_UA_RE → works
curl -s -A 'Twitterbot/1.0' http://localhost:3622/en/items/c | grep -c '<title>'   # 1, no server error

# 4. Regular browser UA → works (metadata streamed)
curl -s http://localhost:3622/en/items/d | grep -c '<title>'   # 1, no server error
```

## Expected

A UA matching the configured `htmlLimitedBots` behaves like any built-in html-limited bot:
blocking metadata rendered into `<head>`, no resume mismatch.

## Actual

Configured-but-not-built-in bot UAs get: server-side resume error on every request +
a response with **no metadata anywhere in the HTML**.

## Suspected cause

Some code path in the PPR resume / metadata pipeline consults the built-in
`HTML_LIMITED_BOT_UA_RE` constant directly instead of the resolved `htmlLimitedBots`
config, so the two layers disagree about the rendering mode for these UAs.

## Real-world impact

Discovered in production on a Next 16.2.10 site with
`htmlLimitedBots: /bot|crawler|spider|yandex|google|.../i`: every `GoogleOther`, `GPTBot`,
`AhrefsBot` etc. request to non-prerendered PPR pages logged the resume error (~50/day)
and received pages without `<title>`/canonical/description. `Googlebot` and `YandexBot`
(matching the built-in lists) were unaffected.
