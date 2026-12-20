# Writing content

## Portfolio pages

| Content                           | File                      |
| --------------------------------- | ------------------------- |
| Name, role, contact, social links | `src/content/profile.ts`  |
| Experience and skills             | `src/content/about.ts`    |
| Featured projects                 | `src/content/projects.ts` |
| Site title, navigation, links     | `src/config/site.ts`      |

The files are typed, so `npm run typecheck` reports missing or misspelled
fields.

## Blog posts

Add each post as a Markdown file in `src/content/blog/`. The filename becomes
the URL: `wsl-systemd-user-session.md` is published at
`/blog/wsl-systemd-user-session`. Use lowercase letters, digits, and single
hyphens. `search` and `tags` are reserved.

Start the file with frontmatter:

```yaml
---
title: 'Article title'
date: '2026-12-05'
summary: 'A short description.'
tags: ['git']
---
```

| Field     | Rule                                                                      |
| --------- | ------------------------------------------------------------------------- |
| `title`   | Nonblank text                                                             |
| `date`    | A real calendar date, quoted, as `YYYY-MM-DD`                             |
| `summary` | Nonblank text, used in lists, search, RSS, and social previews            |
| `tags`    | At least one key from `blogTags` in `src/content/posts.ts`, no duplicates |

To use a new tag, add its key and label to `blogTags` first. The tag gets its
own archive page at `/blog/tags/<key>`.

### Structure

- Start with prose. Don't add an "Introduction" heading.
- Use level-two (`##`) headings for sections and level-three (`###`) headings
  for subsections. They become the "In this article" contents list on wide
  screens; small screens don't show the list.
- Use fenced code blocks with a language name, and Markdown tables for
  comparisons. Wide tables scroll horizontally.
- Posts need no styling; `src/styles/blog.module.css` styles them.

The article page, tag archives, related articles, search, RSS feed, and sitemap
entries are generated automatically.

### Publishing

1. Run `npm run validate:blog`. The build runs it too and stops on any error.
2. Run `npm run dev` and review the article in both themes and on a narrow
   window.
3. Open a pull request titled `docs(blog): …` and review the Vercel preview.

### Published posts

Once a post is published, leave its wording and layout as they are. Change it
only to fix outdated links. Prettier skips `src/content/blog/` for the same
reason.

## Styling

Theme colors are CSS custom properties in `src/styles/global.css`, exposed to
Tailwind as `page`, `surface`, `ink`, `muted`, `accent`, and `line`. Use them
instead of fixed colors, so both themes stay correct, and write complete class
names such as `text-accent` rather than building them from variables, so
Tailwind can find them.
