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

Open PRs from short-lived branches to `main` with
[Conventional Commits](https://www.conventionalcommits.org) titles, such as
`fix(blog): keep the active section visible`; a check rejects other titles.
Review previews and required checks, then use **Squash and merge**; the PR title
and description become the commit on `main`, and GitHub deletes the branch.

Releases follow [Semantic Versioning](https://semver.org) and are tagged
`vX.Y.Z`. After each merge, [release-please](https://github.com/googleapis/release-please)
updates a release PR with the next version in `package.json` and `CHANGELOG.md`
entries: `fix` and `perf` bump the patch version, `feat` the minor version, and
a `!` after the type or a `BREAKING CHANGE:` footer the major version. Other
types don't start a release on their own. PRs opened by workflows don't trigger
checks, so the **Release** workflow starts the required checks on the release PR.
Merge the release PR to tag the release and publish it on GitHub; the workflow
then waits for production to serve the new version and runs the smoke checks.
Don't edit versions, `CHANGELOG.md` or tags by hand. Run the **Production smoke**
workflow to check any other production deployment.

Before changing domains, also set the GitHub repository variable `SITE_URL` for
production smoke checks, configure redirects, and verify search ownership.
Google Search Console uses the HTML tag method; its token lives in
`src/config/site.ts` and renders on the home page only.

## License

[MIT](LICENSE). Contact icons by [Font Awesome](https://fontawesome.com/) are used
under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
