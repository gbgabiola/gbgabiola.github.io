# Changelog

## [5.1.1](https://github.com/gbgabiola/gbgabiola.github.io/compare/v5.1.0...v5.1.1) (2026-12-18)

- docs(blog): add an accessible Astro search guide ([#46](https://github.com/gbgabiola/gbgabiola.github.io/pull/46))
- docs(blog): correct the SSH agent guide and pin outdated links ([#47](https://github.com/gbgabiola/gbgabiola.github.io/pull/47))
- chore(seo): verify Google ownership with a meta tag ([#48](https://github.com/gbgabiola/gbgabiola.github.io/pull/48))
- fix(blog): correct breadcrumbs and improve navigation accessibility ([#49](https://github.com/gbgabiola/gbgabiola.github.io/pull/49))

## [5.1.0](https://github.com/gbgabiola/gbgabiola.github.io/compare/v5.0.1...v5.1.0) (2026-12-07)

- feat(blog): highlight the current article section ([#40](https://github.com/gbgabiola/gbgabiola.github.io/pull/40))
- feat(blog): promote the active article section indicator ([#41](https://github.com/gbgabiola/gbgabiola.github.io/pull/41))
- chore(workflow): adopt GitHub flow around main ([#42](https://github.com/gbgabiola/gbgabiola.github.io/pull/42))
- build(deps): bump the npm-minor-and-patch group with 3 updates ([#43](https://github.com/gbgabiola/gbgabiola.github.io/pull/43))
- feat(blog): improve article discovery and reader interactions ([#44](https://github.com/gbgabiola/gbgabiola.github.io/pull/44))

## [5.0.1](https://github.com/gbgabiola/gbgabiola.github.io/compare/v5.0.0...v5.0.1) (2026-12-05)

- Add "Preventing Duplicate Orders with NestJS, Prisma, and PostgreSQL".
- Organize articles with concise URLs and focused topic tags.
- Replace the previous article URLs without redirects; old links return 404.
- Apply dependency security fixes and update accessibility testing tooling.
- Align Cloudflare Worker naming, staging configuration, and indexing controls.

## [5.0.0](https://github.com/gbgabiola/gbgabiola.github.io/compare/v4.2.2...v5.0.0) (2026-11-28)

- docs(blog): add system-aware theme switch guide ([#25](https://github.com/gbgabiola/gbgabiola.github.io/pull/25))
- docs(blog): publish the Next.js theme switch guide ([#26](https://github.com/gbgabiola/gbgabiola.github.io/pull/26))
- docs(blog): add Ubuntu and WSL dotfiles guide ([#27](https://github.com/gbgabiola/gbgabiola.github.io/pull/27))
- docs(blog): publish the Ubuntu and WSL dotfiles guide ([#28](https://github.com/gbgabiola/gbgabiola.github.io/pull/28))
- feat: rebuild portfolio and blog with Astro ([#29](https://github.com/gbgabiola/gbgabiola.github.io/pull/29))

## [4.2.2](https://github.com/gbgabiola/gbgabiola.github.io/compare/v4.2.1...v4.2.2) (2026-11-25)

- Default to the system theme with next-themes.
- Allow manual theme switching and persist the choice.
- Simplify the README to essential maintenance instructions.

## [4.2.1](https://github.com/gbgabiola/gbgabiola.github.io/compare/v4.2.0...v4.2.1) (2026-11-21)

- Match the theme switch's teal colors and sun and moon icons to the UI kit.
- Retain responsive switch sizing.
- Add forced-color support and verify reduced-motion and keyboard behavior.
- Add a footer link to /blog.
- Enable monthly Dependabot checks for GitHub Actions.

## [4.2.0](https://github.com/gbgabiola/gbgabiola.github.io/compare/v4.1.1...v4.2.0) (2026-11-17)

- Add an RSS feed for the blog at `/feed.xml`.
- Simplify the footer, link the copyright name to Home, and add a teal README views badge.
- Improve responsive image sizing and make wide article tables scrollable with the keyboard.
- Correct the PayMongo and TCP listener tutorials, clarify infrastructure prerequisites, and add build-time validation for the blog catalog.
- Move local development, CI, and Vercel to Node.js 26. Add an on-demand production smoke workflow and group routine npm updates with Dependabot.
- Add Google Search Console verification and tighten response headers.

## [4.1.1](https://github.com/gbgabiola/gbgabiola.github.io/compare/v4.1.0...v4.1.1) (2026-11-16)

- Use https://gbgabiola.vercel.app as the canonical portfolio address. Existing links redirect and preserve paths and query strings.
- Update Next.js and its ESLint preset to 16.4.6 and pin Node.js to the 24.22.3 security patch.
- Fix the minimatch advisory in the lint dependency tree.

## [4.1.0](https://github.com/gbgabiola/gbgabiola.github.io/releases/tag/v4.1.0) (2026-11-15)

First production release of the portfolio and blog on Next.js.

- Refresh the portfolio while preserving existing URLs.
- Add six articles migrated from Notes, tag archives, and automatic article navigation.
- Add a sitemap, social preview metadata, and automated browser and accessibility checks.
