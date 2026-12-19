# G’s portfolio and blog

[![Repo Views](https://hits.sh/github.com/gbgabiola/gbgabiola.github.io.svg?label=Repo%20Views&color=5fe2d1&logo=github)](https://hits.sh/github.com/gbgabiola/gbgabiola.github.io/)

[View portfolio](https://gbgabiola.vercel.app) · [Cloudflare staging](https://portfolio.gbgabiola.workers.dev)

Static portfolio and Markdown blog built with Astro, TypeScript, and Tailwind CSS.
The theme follows system preferences and remembers manual choices.

## Development

Use the Node version in `.nvmrc`.

```sh
nvm use
npm ci
npm run dev
```

## Validation

```sh
npm run lint
npm run typecheck
npm run test:content
npm run build
```

Run `npm start`, then `npm run test:smoke` in another terminal.
Stop the server before running browser tests:

```sh
npx playwright install --with-deps chromium webkit
npm run test:browser
```

For Lighthouse, run `npm run build` and `npm start`, then audit
`http://127.0.0.1:3000`. The development server includes debugging tools and
unminified assets, so its results do not represent production performance.

## Content

Profile, experience, and featured projects live in `src/content/`.
Site metadata and navigation live in `src/config/site.ts`.

Add posts as lowercase, hyphen-separated Markdown filenames in `src/content/blog/`.
Include frontmatter:

```yaml
---
title: 'Article title'
date: '2026-12-05'
summary: 'A short description.'
tags: ['git']
---
```

Use tag keys from `src/content/posts.ts` and level-two or level-three headings.
Titles, article navigation, tag archives, RSS, and sitemap entries are generated
automatically. Run `npm run validate:blog` and review the preview before publishing.

Theme tokens live in `src/styles/global.css`. Use complete Tailwind class names
in UI files; blog posts need no styling configuration.

## Deployment

`npm run build` generates `dist/`. Vercel uses `vercel.json`.
Cloudflare staging uses the `portfolio` Worker configured in `wrangler.jsonc`.
Vercel remains production; staging points canonical links to Vercel and sends
`X-Robots-Tag: noindex`. The two deployments are independent. After building:

```sh
npm run check:cloudflare
npm run deploy:cloudflare
```

For automatic Cloudflare deployments, connect the Worker to this repository,
select `main`, use build command `npm run build` and deploy command
`npm run deploy:cloudflare`. Node is pinned in `.nvmrc`.

Set the build variable `SITE_URL` to the final HTTPS hostname when switching
production. It controls canonical links, RSS, social metadata, and the sitemap.
Until then, Cloudflare staging keeps the Vercel canonical URL.

Open PRs from short-lived branches to `main` with Conventional Commit titles.
Review previews and required checks, then use **Squash and merge**; the PR title
and description become the commit on `main`, and GitHub deletes the branch.
Verify production with the **Production smoke** workflow, then push an annotated
`vX.Y.Z` tag from the verified `main` commit. The **Release** workflow checks the
version and production routes before publishing GitHub release notes.
Include version bumps with the relevant changes and keep published tags unchanged.

Before changing domains, also set the GitHub repository variable `SITE_URL` for
production smoke checks, configure redirects, and verify search ownership.
Google Search Console uses the HTML tag method; its token lives in
`src/config/site.ts` and renders on the home page only.

## License

[MIT](LICENSE). Contact icons by [Font Awesome](https://fontawesome.com/) are used
under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
