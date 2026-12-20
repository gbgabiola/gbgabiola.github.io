# G’s portfolio and blog

[![Portfolio validation](https://github.com/gbgabiola/gbgabiola.github.io/actions/workflows/ci.yml/badge.svg)](https://github.com/gbgabiola/gbgabiola.github.io/actions/workflows/ci.yml)
[![Latest release](https://img.shields.io/github/v/release/gbgabiola/gbgabiola.github.io?color=5fe2d1)](https://github.com/gbgabiola/gbgabiola.github.io/releases/latest)
[![Repo Views](https://hits.sh/github.com/gbgabiola/gbgabiola.github.io.svg?label=Repo%20Views&color=5fe2d1&logo=github)](https://hits.sh/github.com/gbgabiola/gbgabiola.github.io/)

Portfolio and Markdown blog of G, Software Engineer and Full Stack Developer.

[View portfolio](https://gbgabiola.vercel.app) · [Cloudflare staging](https://portfolio.gbgabiola.workers.dev)

Built with Astro, TypeScript, and Tailwind CSS as a static site, and tested with
Playwright. Vercel hosts production and Cloudflare Workers hosts staging. The
theme follows the system setting and remembers a manual choice.

## Quick start

Use the Node.js version in `.nvmrc`.

```sh
nvm use
npm ci
npm run dev
```

## Commands

| Command                | Purpose                                                    |
| ---------------------- | ---------------------------------------------------------- |
| `npm run dev`          | Start the development server at `http://127.0.0.1:4321`    |
| `npm run build`        | Validate blog posts and build the site into `dist/`        |
| `npm start`            | Serve the build at `http://127.0.0.1:3000`                 |
| `npm run check`        | Run lint, formatting, type, and content checks, then build |
| `npm run test:browser` | Run the Playwright browser and accessibility tests         |

See [Development](docs/development.md) for every script and test.

## Documentation

- [Architecture](docs/architecture.md): structure, routes, content model, Markdown pipeline, and theme
- [Development](docs/development.md): setup, scripts, tests, and configuration files
- [Writing content](docs/content.md): portfolio data, blog posts, frontmatter, and tags
- [Deployment](docs/deployment.md): Vercel production, Cloudflare staging, headers, and domains
- [Releasing](docs/releasing.md): pull requests, CI, Semantic Versioning, and release-please
- [Changelog](CHANGELOG.md), [Contributing](CONTRIBUTING.md), and [Security](SECURITY.md)

## Workflow

Branch from `main`, open a pull request with a
[Conventional Commits](https://www.conventionalcommits.org) title, and use
**Squash and merge** once the checks pass. release-please turns `fix`, `feat`,
and breaking changes into a release pull request; merging it tags `vX.Y.Z` and
publishes the release. See [Releasing](docs/releasing.md).

## License

[MIT](LICENSE). Contact icons by [Font Awesome](https://fontawesome.com/) are used
under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
