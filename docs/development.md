# Development

## Setup

Use the Node.js version in `.nvmrc`; `package.json` accepts any Node.js 26
release.

```sh
nvm use
npm ci
npm run dev
```

The development server runs at `http://127.0.0.1:4321`.

## Scripts

| Script                       | Purpose                                                        |
| ---------------------------- | -------------------------------------------------------------- |
| `npm run dev`                | Start the Astro development server                             |
| `npm run build`              | Validate blog posts, then build the static site into `dist/`   |
| `npm start`                  | Serve `dist/` at `http://127.0.0.1:3000` (`--port` changes it) |
| `npm run check`              | Run lint, formatting, type, and content checks, then build     |
| `npm run lint`               | Lint with ESLint                                               |
| `npm run format`             | Format files with Prettier                                     |
| `npm run format:check`       | Check formatting without changing files                        |
| `npm run typecheck`          | Type-check with `astro check`                                  |
| `npm run validate:blog`      | Check blog frontmatter                                         |
| `npm run test:content`       | Run Node tests in `scripts/*.test.mjs`                         |
| `npm run test:smoke`         | Request every route from a running server                      |
| `npm run test:browser`       | Run the Playwright tests                                       |
| `npm run preview:cloudflare` | Serve `dist/` with the local Cloudflare Workers runtime        |
| `npm run check:cloudflare`   | Dry-run the Cloudflare deployment                              |
| `npm run deploy:cloudflare`  | Deploy `dist/` to Cloudflare staging                           |

## Testing

CI runs every check below on each pull request; see
[Releasing](releasing.md#continuous-integration).

- **Content tests** (`scripts/*.test.mjs`) use Node's built-in test runner.
  They cover the frontmatter rules, article sections, search, related articles,
  the site URL, and that `vercel.json` and `public/_headers` send the same
  headers.
- **Smoke checks** (`scripts/smoke.mjs`) request every page, article, and tag
  route and check titles, content, canonical links, and the
  `portfolio-version` meta tag. Run `npm run build` and `npm start`, then
  `npm run test:smoke` in another terminal. Set `SMOKE_BASE_URL` to check
  another server.
- **Browser tests** (`tests/*.spec.ts`) run in Chromium, plus a WebKit subset
  for tables and skip navigation. They include axe accessibility scans. Install
  the browsers once, build, and stop any server on port 3000 first:

  ```sh
  npx playwright install --with-deps chromium webkit
  npm run test:browser
  ```

  Playwright starts its own server on port 3100 and keeps a trace of failed
  tests in `test-results/`.

For Lighthouse, run `npm run build` and `npm start`, then audit
`http://127.0.0.1:3000`. The development server includes debugging tools and
unminified assets, so its results do not represent production performance.

## Formatting and linting

Prettier formats the whole repository with single quotes and the Astro plugin.
`.prettierignore` skips published articles, so their wording and layout stay
as published, and files that npm and release-please write. ESLint uses the
recommended TypeScript and Astro rules.

## Configuration files

| File                            | Purpose                                                    |
| ------------------------------- | ---------------------------------------------------------- |
| `.nvmrc`                        | Node.js version for local work, CI, and Cloudflare builds  |
| `astro.config.mjs`              | Site URL, static output, URL format, and Markdown pipeline |
| `tsconfig.json`                 | Strict Astro TypeScript settings and the `@/` alias        |
| `eslint.config.mjs`             | Lint rules and ignored build output                        |
| `.prettierrc.json`              | Formatting rules                                           |
| `.prettierignore`               | Files Prettier leaves alone                                |
| `playwright.config.ts`          | Browsers, test server, and traces                          |
| `vercel.json`                   | Production build, headers, and clean URLs                  |
| `wrangler.jsonc`                | Cloudflare staging Worker and static assets                |
| `public/_headers`               | Cloudflare staging headers                                 |
| `release-please-config.json`    | How release-please versions and tags releases              |
| `.release-please-manifest.json` | The current released version, updated by release-please    |
| `.github/dependabot.yml`        | Monthly npm and GitHub Actions update pull requests        |
| `.github/workflows/`            | CI, pull request title, release, and production checks     |
