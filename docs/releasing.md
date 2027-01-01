# Releasing

The repository follows [GitHub Flow](https://docs.github.com/en/get-started/using-github/github-flow)
and [Semantic Versioning](https://semver.org). Versions are set by
[release-please](https://github.com/googleapis/release-please) from pull
request titles; nothing is versioned by hand.

## Pull requests

1. Branch from `main` with a short, descriptive name such as
   `fix/article-contents` or `docs/blog-wsl-systemd`.
2. Open a pull request to `main` with a
   [Conventional Commits](https://www.conventionalcommits.org) title, such as
   `fix(blog): keep the active section visible`. The **Pull request** workflow
   rejects other titles.
3. Review the Vercel preview and wait for the required `validate` and `title`
   checks.
4. Merge with **Squash and merge**. The pull request title and description
   become the single commit on `main`, and GitHub deletes the branch.

The `Protect main` ruleset enforces this on the default branch, with no bypass:
changes reach `main` only through a pull request, squash merging is the only
allowed method, history stays linear, the `validate` and `title` checks must
pass, and force pushes and deletion are blocked. Branches don't need to be up
to date with `main` before merging.

## Continuous integration

The **Portfolio validation** workflow (`ci.yml`) runs on every pull request and
push to `main`. It installs dependencies, then runs lint, formatting, type
checks, content tests, the build, a Cloudflare deployment dry run, the smoke
checks against a local server, and the browser tests. Its `validate` job is the
required check.

## Versions

The squash commit title decides the next version:

| Title                                                                         | Release           | Example       |
| ----------------------------------------------------------------------------- | ----------------- | ------------- |
| `fix:` or `perf:`                                                             | Patch             | 5.1.1 → 5.1.2 |
| `feat:`                                                                       | Minor             | 5.1.1 → 5.2.0 |
| `!` after the type, or a `BREAKING CHANGE:` footer                            | Major             | 5.1.1 → 6.0.0 |
| `docs:`, `chore:`, `ci:`, `build:`, `refactor:`, `test:`, `style:`, `revert:` | None on their own | —             |

New articles use `docs(blog): …`, so they deploy without a release.

## Release flow

1. After each merge to `main`, the **Release** workflow runs release-please.
   When there are releasable changes, it opens or updates a pull request titled
   `chore(main): release X.Y.Z`, which bumps `package.json` and
   `.release-please-manifest.json` and adds the entries to `CHANGELOG.md`.
2. release-please acts as the **gbgabiola-release** GitHub App, so the release
   pull request is opened by `gbgabiola-release[bot]` and runs the required
   checks like any other pull request. If the default workflow token
   opened it, GitHub would hold those checks until someone approved them.
3. Review the release pull request and merge it with **Squash and merge**.
4. release-please tags the merge commit `vX.Y.Z` and publishes a GitHub
   release with the same notes.
5. Vercel deploys the release commit, and the **Production smoke** workflow
   checks the deployment and confirms the production domain serves the new
   version. See [Deployment](deployment.md#production-checks).

The App's credentials are the `RELEASE_APP_CLIENT_ID` and
`RELEASE_APP_PRIVATE_KEY` repository secrets. A private key belongs to the App,
not to one repository: any of its keys can create tokens for every repository
the App is installed on. Keep it only in these secrets, and if it leaks, delete
it in the App settings and replace the secret with a new key.

Don't edit versions, `CHANGELOG.md`, the manifest, or tags by hand. For a
deliberate version jump, set `release-as` in `release-please-config.json` for
one release and remove it afterwards.

## Release files

| File                            | Role                                                                       |
| ------------------------------- | -------------------------------------------------------------------------- |
| `.github/workflows/release.yml` | Runs release-please with the release App token                             |
| `release-please-config.json`    | Release type `node`, tags without a component, and the history start point |
| `.release-please-manifest.json` | The last released version; release-please reads and updates it             |
| `CHANGELOG.md`                  | Release notes; earlier entries come from the GitHub releases               |

## Dependencies

Dependabot opens grouped pull requests:

- **npm, weekly:** minor and patch updates. Major updates are done by hand in
  their own pull requests.
- **GitHub Actions, monthly:** all updates, including major ones. Third-party
  actions are pinned to a full commit SHA.
- **Security, when an alert has a fix:** npm security updates, which can include
  major versions. Review those like a major update.

Security updates depend on a repository setting: **Settings**, then **Advanced
Security**, then **Dependabot security updates**. Dependabot can't fix a
transitive dependency when its parent package doesn't allow the fixed version;
use an override for those.

`overrides` in `package.json` raises two packages that `svgo`, an Astro
dependency, still pins to older major versions with security advisories:

- `css-what` 8.1.0. Remove the override once `npm view svgo dependencies` lists
  `css-what` 8.1.0 or later.
- `css-select` 7.0.0, which brings in a fixed `domutils` (4.1.0 or later).
  Remove the override once `npm view svgo dependencies` lists `css-select` 7.0.0
  or later.
