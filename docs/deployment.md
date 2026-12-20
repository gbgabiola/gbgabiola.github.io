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

- After a release, the **Release** workflow waits for production to serve the
  new version, then runs the smoke checks against it. See
  [Releasing](releasing.md).
- For any other production deployment, run the **Production smoke** workflow
  from `main` in GitHub Actions. Enter the full commit SHA of the deployment;
  the workflow refuses to run if it differs from `main`.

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
