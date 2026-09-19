# umar.ac — minimal portfolio & blog

Minimal single-page portfolio and blog for **Umar Pathan (umar0x)** — security
researcher & reverse engineer. Paper-white, hairline borders, serif headings;
the design language is inherited from [Opensource UI](https://opensourceui.in)
(MIT) and rebuilt as a lean personal site.

## Stack

- **Next.js 16** (App Router, static export → `out/`)
- **React 19** + TypeScript
- **Tailwind CSS v4**
- **marked** for build-time markdown rendering
- **Fingerprint** (`@fingerprint/react`, agent v4) — visitor identification
- **PostHog** (`posthog-js`) — privacy-conscious product analytics

## Develop

```bash
npm install
npm run dev        # http://localhost:3000
```

> Disable your ad blocker for localhost — both Fingerprint and PostHog load
> from their CDN/API endpoints and ad blockers will silence them.

## Build & deploy

```bash
npm run build      # static export into ./out
npm run preview    # serve the production build locally
```

The `out/` directory is fully static — deploy it to Vercel, Cloudflare,
Netlify, GitHub Pages, or any static host.

## Features

**Reading experience**

- Sticky **table of contents** — right-margin rail on xl+ screens (article
  column stays perfectly centered), collapsible sticky bar below xl, active
  section tracked with a deterministic scroll tracker that never goes stale
- 1px **reading progress** hairline at the top of the viewport (rAF-throttled,
  reduced-motion safe)
- Build-time markdown rendering with heading anchors, dark code blocks,
  copy-code buttons, horizontal-scroll fade hints, scroll-safe tables
- End matter: share chips (X / copy link / RSS), author card, prev/next
  post navigation, related posts by shared tags
- **Print stylesheet** — nav, TOC, share chips and the footer art retire on
  paper; code wraps, headings avoid page breaks

**Blog engine**

- **Config-driven behaviour** — `content/blog/config.ts` is the single typed
  switchboard (reading time, tags, TOC depth, series, share links, author
  card, related-post count, drafts, words-per-minute…). Flip a boolean and
  every surface — index, post pages, tag pages, feeds — follows on rebuild
- `/blog/tag/[tag]` pages with an all-tags cloud (counts included)
- **Series support** — posts can declare `series: { name, order }` and get a
  quiet "name · part N" chip above the title
- **Drafts** — `draft: true` hides a post from listings, feeds, the sitemap
  and tag pages (and 404s the route) until you're ready
- Featured posts pin to the top of the index; the index itself is plain
  server-rendered HTML — no client-side search or filtering, fully crawlable
- **RSS 2.0** feed at `/rss.xml` with autodiscovery `<link>` on every page
- **`/llms.txt`** — machine-readable site map for LLM crawlers
- **`/.well-known/security.txt`** (RFC 9116) — vulnerability disclosure contact
- `sitemap.xml` / `robots.txt` / `manifest.webmanifest`, all generated from
  the same build-time content index

**SEO**

- Person + WebSite `@graph`, `BlogPosting` + `BreadcrumbList` JSON-LD
- Per-post Open Graph `article` metadata (published/modified time, tags,
  post-specific OG image) and large-image Twitter cards
- Canonical URLs everywhere, RSS autodiscovery, preconnects for both
  analytics origins

**Accessibility & polish**

- Single `<main>` landmark per page + skip-to-content link
- Refined `:focus-visible` outlines, 44px touch targets in the TOC,
  `prefers-reduced-motion` respected throughout
- `text-wrap: balance/pretty` on headings and lede paragraphs
- `public/_headers` with immutable cache rules for Cloudflare Pages deploys

## Structure

```
app/
  (marketing)/          home, /blog, /blog/[slug], /blog/tag/[tag] + shared components
  _shared/              nav loader, path memory, scroll-to-top, status shell
  rss.xml/ llms.txt/    statically-exported route handlers
  .well-known/          security.txt (RFC 9116)
components/blog/        TOC, reading progress, share links, author card, tag chips
components/             copy-email, copy-code buttons, analytics, loaders
content/blog/           posts, types and the blog behaviour config
content/home/           home page content (typed, build-time)
lib/                    site config, seo, markdown, display font, analytics
public/                 avatar, favicons, og images, pgp key, footer art
```

## Editing the home page

All home page copy lives in `content/home/index.ts` — same pattern as the
blog: typed content imported at build time, so edits are one-file changes
and typos fail `typecheck`, not the deploy. Paragraphs are lists of
segments; a segment is plain text, a link (`{ text, href }`) or the
click-to-copy email affordance (`{ text, email: true }`).

## Writing a post

Add `content/blog/posts/my-post.ts`:

```ts
import type { BlogPost } from "../types";

const post: BlogPost = {
  slug: "my-post",
  title: "my post",
  date: "2026-09-18",
  summary: "One or two sentences for listings and meta descriptions.",
  tags: ["security"],
  body: `## Heading

Markdown **body**…`,
};

export default post;
```

Then register it in the array in `content/blog/index.ts`. Reading time, word
count, dates, tags, siblings/related wiring, RSS, llms.txt and sitemap entries
all update automatically.

Optional front-matter: `updated` (ISO date, shown as `rev …`), `featured`
(pins the post to the top of the index), `draft` (hidden until ready),
`series: { name, order }` (shows the series chip), `image` (per-post OG
image), `readingTimeMinutes` (manual override).

### Blog behaviour switches

`content/blog/config.ts` controls the blog globally: `showReadingTime`,
`showWordCount`, `showTags`, `showAllTags`, `showRssLink`, `showSeries`,
`showUpdatedNotice`, `tocMinHeadings`, `showPostNavigation`,
`showRelatedPosts` + `relatedPostsCount`, `showShareLinks`, `showAuthorCard`,
`showReadingProgress`, `showCopyCode`, `featuredFirst`, `includeDrafts`,
`wordsPerMinute` and the author block.

## Analytics & identification

Both integrations are public-key client-side services, configured with safe
defaults baked in (see `.env.example` to repoint them):

- **Fingerprint** — initialized once via `FingerprintProvider` (region `ap`).
  On load the visitor is identified; the `visitor_id` and `event_id` are
  logged to the console and the visitor id is mirrored into PostHog as the
  distinct id.
- **PostHog** — pageviews (debounced) + pageleave, `identified_only` person
  profiles.

For production, consider a custom subdomain or proxy integration to protect
the Fingerprint agent from ad blockers:
https://docs.fingerprint.com/docs/protecting-the-javascript-agent-from-adblockers

## Optional display font — Priestacy (off by default)

Set this in `.env.local` and rebuild to render the **home page name**
("Umar Pathan") in **Priestacy** (SRON Studio):

```
NEXT_PUBLIC_DISPLAY_FONT=priestacy
```

- Scope is deliberately narrow: only the home page `<h1>` swaps. Every
  other title — the blog index heading, post titles, tag pages — keeps
  Instrument Serif, so the display face stays a signature, not a theme.
- The flag resolves at **build time** — rebuild (or restart the dev
  server) after changing it. Any other value (or unset) keeps the default.
- The Priestacy webfont is self-hosted as a latin-subset 14 KB woff2 in
  `app/_fonts/` (see `lib/display-font.ts`) and is **not preloaded** — the
  browser fetches it only when the flag applies it.
- Licence: Priestacy is free for **personal use** (commercial use needs a
  paid licence) — appropriate for a personal portfolio; swap it out before
  using this codebase commercially.
- Design note: Priestacy is a high-contrast calligraphic display face. It
  reads as a signature at large sizes (the name on the home page) but can
  feel ornamental on functional headings — which is why it ships off by
  default and Instrument Serif (OFL) remains the shipped identity.

## Credits

- Design system derived from [opensourceui](https://github.com/bidyut10/opensourceui) by Bidyut Kundu (MIT).
- Blog engine patterns ported from the previous umar.ac codebase (TanStack
  Start build): central blog config, series/draft/featured post schema,
  heading anchors and the all-tags cloud.
