# Deployment

`npm run build` produces a static site in `dist/`. Two independent hosts deploy
it from `main`:

| Environment | Host               | URL                                     | Configuration    |
| ----------- | ------------------ | --------------------------------------- | ---------------- |
| Production  | Vercel             | https://gbgabiola.vercel.app            | `vercel.json`    |
| Staging     | Cloudflare Workers | https://portfolio.gbgabiola.workers.dev | `wrangler.jsonc` |

Pull requests get a Vercel preview and a Cloudflare Workers build check.

## Vercel (production)

Vercel's Git integration builds every push to `main` with `npm ci` and
`npm run build`, and serves `dist/`. `vercel.json` keeps these settings in the
repository instead of the Vercel dashboard. It also:

- serves `/about.html` at `/about` and removes trailing slashes;
- sets the security headers and content types listed below.

## Cloudflare Workers (staging)

The `portfolio` Worker serves `dist/` as static assets, with `404.html` for
unknown paths. Staging keeps the Vercel URL in canonical links and sends
`X-Robots-Tag: noindex`, so search engines index only production.

For automatic deployments, connect the Worker to this repository in the
Cloudflare dashboard, select `main`, and use build command `npm run build` and
deploy command `npm run deploy:cloudflare`. To deploy by hand after a build:

```sh
npm run check:cloudflare
npm run deploy:cloudflare
```

## Headers

Both hosts send the same headers:

| Path                    | Headers                                                                                        |
| ----------------------- | ---------------------------------------------------------------------------------------------- |
| All paths               | `Content-Security-Policy: frame-ancestors 'none'`, `Referrer-Policy`, `X-Content-Type-Options` |
| `/feed.xml`             | RSS content type                                                                               |
| `/manifest.webmanifest` | Web app manifest content type                                                                  |
| `/opengraph-image`      | PNG content type                                                                               |
| `/_astro/*`             | One-year immutable caching for fingerprinted assets                                            |

Vercel reads them from `vercel.json` and Cloudflare from `public/_headers`.
Change both files together; a content test fails when they differ.

## Site URL

The `SITE_URL` build variable sets the origin for canonical links, RSS, social
metadata, and the sitemap. It must be an HTTPS origin without a path and
defaults to `https://gbgabiola.vercel.app`. Staging leaves it unset, so its
pages point to production.

## Production checks

Vercel reports each deployment to GitHub. When a production deployment is
ready, the **Production smoke** workflow (`production-smoke.yml`) checks it,
whether or not it is a release:

1. It runs the smoke checks against the deployment's own URL, which serves
   exactly that commit's build, including the `vercel.json` headers.
2. It waits up to 5 minutes for the production domain to serve the version in
   that commit's `package.json`, so a release is confirmed on the live domain.

A newer production deployment cancels the check for an older one. Preview and
staging deployments are not checked; CI covers pull requests. To check
production by hand, run
`SMOKE_BASE_URL=https://gbgabiola.vercel.app npm run test:smoke` from the
deployed commit.

## Changing the production domain

1. Add the domain in Vercel.
2. Set the `SITE_URL` build variable in Vercel and the `SITE_URL` repository
   variable in GitHub, which CI and the production checks use.
3. Redirect the old domain to the new one, keeping paths.
4. Verify ownership of the new domain in Google Search Console. The current
   HTML tag token is `googleSiteVerification` in `src/config/site.ts`; it
   renders on the home page only.
5. Update the staging URL in `public/_headers` if the Worker name changes.

Vercel remains production and Cloudflare staging until a migration is decided.
