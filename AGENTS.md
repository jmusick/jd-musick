# AGENTS.md

Guidance for AI coding agents working in this repo.

## What this is

Official site for JD Musick, an electric blues and soul recording artist.
Astro static pages deploy to Cloudflare Pages; the contact endpoint is the only
server-side route. Read `README.md` before changing visual styling or public copy.

## Stack

- **Astro 7** (static output), TypeScript, no UI framework — components are
  `.astro` files with inline `<style>`/`<script>`. `compressHTML: true` in
  `astro.config.mjs` is deliberate: Astro 7's default `'jsx'` whitespace rules
  drop the space before inline links in body copy.
- Styling is hand-written CSS. Design tokens and shared component styles live
  in `public/universal.css`.
- Icons via `astro-icon` + `@iconify-json/simple-icons` / `lucide`. Local SVG
  icons go in `src/icons/` (kept with `.gitkeep`; astro-icon warns and skips
  icon type generation if the directory is missing).
- Deploy target: Cloudflare Pages project `jdmusick` via `wrangler.toml`
  (`npx wrangler pages deploy dist`).

## Structure

- This checkout (`C:\Users\JD\source\jd-musick`) owns website code and
  versioned Markdown guidance. Keep original media in the separate working
  project, `C:\Users\JD\projects\jd-musick`, whose README maps the masters,
  artwork and brand files. Nothing here builds from it.
- `docs/operations.md` — the contact endpoint's log format and Cloudflare
  dashboard settings.
  Audit findings and other work are tracked in GitHub Issues with category and
  priority labels.

- `src/pages/` — routes (`index.astro`, `about.astro`, `music.astro`,
  `contact.astro`, `privacy-policy.astro`, `404.astro`).
- `src/components/` — `SiteHeader.astro`, `SiteFooter.astro`, and `SocialIcons.astro`
  (the icon nav from `ACTIVE_SOCIALS`, shared by the header, footer and Contact page).
- `src/layouts/Layout.astro` — shared page shell.
- `src/config/site.ts` — single source of truth for site URL, name, tagline,
  and `SOCIALS` (streaming/social links). Entries with `href: null` are
  auto-hidden everywhere `ACTIVE_SOCIALS` is listed (header, footer, Music,
  About and Contact pages) — don't special-case missing links elsewhere, just
  fill in the `href`.
- `src/data/album.ts` — album/track data for `The Road Still Knows`. Track order,
  durations, and release date here are the single source for the Home and
  Music pages and the structured data; don't hardcode track info in components.
- `src/lib/structured-data.ts` — the JSON-LD artist and album entities, with
  stable `@id`s shared across pages.
- `src/assets/` — images Astro processes at build time (the album cover).
- `public/` — static assets served as-is: `universal.css`, `favicon.svg`,
  `robots.txt`, `og.png` (1200×630 default share image) and `_headers`
  (security headers).
- `functions/api/contact.ts` — the only server-side code. It validates Contact
  page submissions, verifies Turnstile, and uses Cloudflare Email Sending.

## Commands

```bash
npm run dev       # astro dev, http://localhost:4321
npm run build     # astro build -> dist/
npm run preview   # serve the built output
npm run check     # tsc --noEmit; type-checks the .ts files, not .astro files
npm test          # node:test suite in tests/ (contact Function invariants)
npm run build && npx wrangler pages dev dist  # include Pages Functions
npm run audit:deps  # npm audit --audit-level=high; fails on high/critical
```

Astro 7 starts `astro dev` as a detached background process when it detects an
AI coding agent; manage it with `npx astro dev status|logs|stop`, or set
`ASTRO_DEV_BACKGROUND=0` to keep it in the foreground.

`audit:deps` audits the whole tree, including devDependencies: on this static
site every package is build tooling, so the dev/prod split is not a deployment
boundary. Moderate and low findings print without failing; triage them by
whether the vulnerable code can see untrusted input. The image pipeline only
processes images committed to `src/assets/`, so review the current sharp and
Astro image advisories before adding remote, CMS-sourced or uploaded images.

No linter is configured. Verify changes with `npm run check`, `npm test` and
`npm run build`, and, for anything visual, `npm run dev` + a browser check.

`tests/contact.test.mjs` imports `functions/api/contact.ts` directly; Node
strips its types (on by default from Node 22.18, so the `engines` floor
covers it). It calls `onRequest` with a stubbed `globalThis.fetch` and mocked
timers, and asserts statuses, `code` values, headers and log fields rather
than user-facing copy. Keep tests in `tests/` as `.mjs`: Pages turns every file
under `functions/` into a route, and a `.ts` test would need `@types/node` to
type-check. When you change a contact-form invariant below, update its test.

## CI

`.github/workflows/ci.yml` calls the shared `jmusick/ci` workflows (Baseline:
secret scan, lockfile and npm audit checks; Web app: `npm ci`,
`npm run check`, `npm test` and `npm run build`) and ends in a **CI gate**
job, the one check to require. The `jmusick/ci` references are pinned by commit SHA with the
release tag as a comment; `.github/dependabot.yml` proposes new releases and keeps every action
pin current, so keep any new action on a full SHA, not a floating tag. Add a
lint command to the `web-app` job's `with:` block if the repo gains one.

## Conventions

- Folders in the media working project use lowercase kebab-case:
  `assets/albums/the-road-still-knows/audio/`, the sibling `artwork/`, and
  `assets/brand/`. Preserve original master filenames unless a rename is
  explicitly requested. Keep distribution artwork separate from web derivatives
  in `src/assets/` and `public/`; do not copy WAV masters into the repository.
- Put media format/provenance notes in the asset project's README files. Keep
  build/deploy instructions and coding guidance here.
- To publish an asset, keep the master in the working project and add a web
  derivative to `src/assets/` (Astro-processed) or `public/` (exact static
  filename). Record its source when replacing a derivative.
- Album metadata comes from the released Spotify listing, not the WAVs: don't
  take track order from alphabetical WAV filenames or overwrite released
  timings with rounded WAV durations.

- Keep the site static except for `POST /api/contact`; it is a Pages Function
  because the Email Sending token cannot ship to the browser. Do not add other
  server routes or client-side data fetching without an explicit requirement.
  Content changes go through `src/config/site.ts` / `src/data/album.ts`, not
  component-level hardcoding.
- Social links with `href: null` are intentionally hidden. Do not invent public
  profiles or replace them with similarly named artists.
- `astro.config.mjs` `site`, `src/config/site.ts` `SITE_URL`,
  `public/robots.txt`'s `Sitemap:` line, and the domain defaults in
  `functions/api/contact.ts` (`DEFAULT_FROM`, `DEFAULT_TURNSTILE_HOSTNAMES` and
  the email body text) must all point at `jdmusick.band`.

## Security headers and share image

- `public/_headers` sets the CSP, HSTS, `X-Frame-Options`, `nosniff`,
  `Referrer-Policy`, COOP and `Permissions-Policy` for static routes. Pages
  Functions must set appropriate response headers in code; `_headers` does not
  apply to their responses. Its CSP is an
  allowlist: when adding a third-party origin (fonts, embeds, scripts, API
  calls), add it to the matching directive or the browser will silently block it.
  Current origins: `fonts.googleapis.com` / `fonts.gstatic.com` (fonts),
  `challenges.cloudflare.com` (Turnstile), `open.spotify.com` (album embed).
- `script-src`/`style-src` keep `'unsafe-inline'` because Astro inlines small
  scripts and styles. The Spotify iframe is sandboxed; retest playback if you
  change its `sandbox` or `allow` attributes.
- `Layout.astro` defaults `socialImageUrl` to `${SITE_URL}/og.png` and emits
  `og:image` / `twitter:image` on every page. Pages may override it; don't make
  it conditional again.

## Contact form and email

- Mail uses Cloudflare Email Sending's REST API. The token must have
  `Email Sending: Edit` permission.
- Keep `from` on the connected and verified domain. Put the visitor's address
  in the API's top-level snake_case `reply_to` field; `replyTo` is invalid.
- Treat success as `data.success`, not merely an HTTP 2xx response.
- Return every response through the `json()` helper so the API security
  headers and `no-store` stay on all statuses. Do not add CORS headers.
- Keep the stream-read 32 KiB body cap (413), the JSON-only content type
  (415), object/string-field validation and the 254/64-octet email bounds. If
  you change a field limit, update the `maxlength` in `contact.astro` and
  check that the body cap still has headroom.
- Every upstream `fetch` goes through `withDeadline` (Siteverify and Email
  Sending: 10 s each). The client deadline in `contact.astro` (25 s) must stay
  longer than their sum. Never resend after an email timeout, because delivery
  may already have happened.
- Log only through `log()`. Events carry the operation, outcome, statuses, a
  sanitized code and a request ID. Never log names, emails, subjects,
  messages, tokens, IP addresses or raw upstream text.
- `docs/operations.md` records the log format and the Cloudflare dashboard
  settings (rate-limiting rule, sending quota, Email preview). Keep it current
  when the log fields or those settings change.
- `CLOUDFLARE_ACCOUNT_ID` is plaintext in `wrangler.toml`. The API token and
  `TURNSTILE_SECRET` are Pages secrets and must never be committed.
- The public production Turnstile site key has a committed fallback in
  `src/config/site.ts`; `PUBLIC_TURNSTILE_SITE_KEY` optionally overrides it at
  build time. It is public configuration, not a secret.
  `astro dev` uses Cloudflare's test key, but does not serve the Function; use
  a build with `wrangler pages dev dist` for end-to-end local tests.
- Keep the contact-form data description in `privacy-policy.astro` accurate if
  fields, providers, storage, or retention behavior change.
