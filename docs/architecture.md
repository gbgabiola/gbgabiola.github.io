# Architecture

The site is a static [Astro](https://astro.build) build. Every page is
rendered to HTML at build time; the only browser JavaScript is the theme switch,
the article contents highlight, and article search.

## Directory layout

| Path              | Contents                                                                   |
| ----------------- | -------------------------------------------------------------------------- |
| `src/pages/`      | Routes, including generated files such as the feed and sitemap             |
| `src/layouts/`    | `Base.astro`, the HTML shell shared by every page                          |
| `src/components/` | UI grouped by area: `blog`, `layout`, `sections`, `theme`, `ui`            |
| `src/content/`    | Profile, experience, projects, and blog posts                              |
| `src/config/`     | Site metadata, navigation, and the validated site URL                      |
| `src/lib/`        | Build-time helpers: Markdown layout, feed, search, related posts           |
| `src/scripts/`    | Browser scripts for article contents and search                            |
| `src/styles/`     | Theme tokens in `global.css` and CSS modules                               |
| `public/`         | Files copied as-is, including Cloudflare's `_headers`                      |
| `scripts/`        | Node scripts: preview server, smoke checks, blog validation, content tests |
| `tests/`          | Playwright browser and accessibility tests                                 |

Import from `src/` with the `@/` alias, for example `@/content/profile`.

## Routes

| Route                                       | Source                        |
| ------------------------------------------- | ----------------------------- |
| `/`, `/about`, `/works`, `/contact`         | `src/pages/*.astro`           |
| `/blog`, `/blog/search`                     | `src/pages/blog/`             |
| `/blog/<slug>`                              | `src/pages/blog/[slug].astro` |
| `/blog/tags`, `/blog/tags/<tag>`            | `src/pages/blog/tags/`        |
| `/feed.xml`, `/sitemap.xml`, `/robots.txt`  | `src/pages/*.ts`              |
| `/manifest.webmanifest`, `/opengraph-image` | `src/pages/*.ts`              |
| Any other path                              | `src/pages/404.astro`         |

URLs have no trailing slash. Astro writes each page as a file such as
`about.html` (`build.format: 'file'`). Vercel serves it at `/about` through the
rewrite in `vercel.json`, and Cloudflare through `html_handling` in
`wrangler.jsonc`.

## Content model

- `src/content/profile.ts`, `about.ts`, and `projects.ts` hold typed data for
  the portfolio pages.
- Blog posts are Markdown files in `src/content/blog/`. `posts.ts` reads them
  with `gray-matter`, applies the rules in `post-rules.ts`, and exports the
  post list and the tag registry (`blogTags`).
- Plain Node scripts, such as the smoke checks and `validate:blog`, import
  `posts.ts` directly, so the build, the dev server, and the tests share one
  rule set. `src/content.config.ts` declares the same collection for Astro and
  types its entries.

See [Writing content](content.md) for the authoring rules.

## Markdown pipeline

`astro.config.mjs` renders posts with `remark-gfm` for tables and task lists,
then `src/lib/article-layout.ts`. That rehype plugin adds heading IDs with
`rehype-slug` and builds the "In this article" contents list from level-two and
level-three headings. Smart quotes and syntax highlighting are off, so code
blocks keep their exact text.

## Theme

- Colors are CSS custom properties in `src/styles/global.css`, built around the
  teal accent, with a light and a dark set selected by `data-theme` on `<html>`.
- An inline script in `Base.astro` sets `data-theme` before the first paint,
  using the saved choice in `localStorage` (`theme`) or the system
  `prefers-color-scheme` setting. This prevents a flash of the wrong theme.
- `src/components/theme/theme-switch.astro` is a toggle between light and dark
  that saves the choice and keeps other open tabs in sync. Until a visitor uses
  it, the site follows the system setting, including changes while the page is
  open.

## Site configuration

- `src/config/site.ts` holds the title, description, navigation, and links. The
  brand and version come from `package.json`.
- Every page renders `<meta name="portfolio-version">` with the package version.
  The smoke checks and the Release workflow use it to confirm which release a
  deployment serves.
- `src/config/site-url.ts` reads `SITE_URL` and rejects anything other than an
  HTTPS origin. It defaults to the Vercel production URL and controls canonical
  links, RSS, social metadata, and the sitemap.
