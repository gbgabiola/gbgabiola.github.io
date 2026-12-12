---
title: "Building Accessible Article Search in Astro Without a Search Service"
date: "2026-12-12"
summary: "Add metadata search to an Astro blog with inline results, a native dialog, keyboard shortcuts, and a browsing fallback when JavaScript is unavailable."
tags: ["astro", "search", "accessibility"]
---

A reader remembers the topic of a guide, but not its title. Tag archives help narrow the list, while a search field gives them a direct way to find it.

For a small static blog, the browser can filter article metadata already rendered into the page. There is no search API to deploy, account to configure, or external index to synchronize. This guide follows the approach used in this portfolio: inline search on the article index and a search dialog available from each article.

The examples assume an existing Astro site with TypeScript, ordinary full-page navigation, and the `@/` alias pointing to `src/`. The site already has a shared layout and an article catalog. No additional dependency is required.

## Choose what search should do

The search matches titles, summaries, and tags. It does not search article bodies, rank relevance, correct spelling, or support quoted phrases.

Split the query into words and require every word to appear somewhere in the combined metadata. A query such as `astro accessibility` can match “Astro” in the title and “Accessibility” in the tags. Keep matching articles in their existing newest-first order.

Render all article links before adding JavaScript. If the script fails or the visitor disables it, the article list and tag navigation remain available. This is a browsing fallback, not keyword search without JavaScript.

The page will have one search component: inline on `/blog` and `/blog/search`, or a dialog on an individual article. This keeps input IDs unique and prevents multiple components from competing for the same keyboard shortcut.

## Keep matching separate from the interface

Create `src/lib/article-search.ts`.

```ts
function normalize(value: string) {
  return value.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase();
}

export function matchesArticle(text: string, query: string) {
  const normalized = normalize(text);
  return normalize(query)
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .every((term) => normalized.includes(term));
}
```

Normalization makes matching case-insensitive and removes combining marks, so a word such as `café` can match `cafe`. This is useful for this blog's content, but it is not a complete locale-aware search algorithm. Review the behavior for the languages your site publishes.

The empty query produces no terms, so `every()` returns true and all articles remain visible. The query is passed to `includes()`, not constructed as a regular expression. Characters such as `[` are treated literally.

This helper has no DOM dependency, which makes its behavior straightforward to test separately.

## Render searchable metadata with article links

Use your existing article catalog rather than maintaining another list for search. In this portfolio, `src/content/posts.ts` exports:

- `posts`: article records with `slug`, `title`, `summary`, `date`, and `tags`.
- `blogTags`: a mapping from tag keys to readable labels.
- `formatPostDate`: the date formatter used by the article index.

An Astro content collection can supply the same records. Adapt the import to your site; filtering does not depend on how those records are loaded.

Update the shared list component, `src/components/blog/PostList.astro`, to accept a `searchable` option. This version uses plain markup so it can inherit your site's typography.

```astro
---
import { blogTags, formatPostDate } from '@/content/posts';

interface Props {
  posts: readonly import('@/content/posts').Post[];
  searchable?: boolean;
}

const { posts, searchable = false } = Astro.props;
---

<ul>
  {[...posts]
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((post) => (
      <li
        data-search-text={searchable
          ? [
              post.title,
              post.summary,
              ...post.tags,
              ...post.tags.map((tag) => blogTags[tag]),
            ].join(' ')
          : undefined}
      >
        <article>
          <time datetime={post.date}>{formatPostDate(post.date)}</time>
          <h2><a href={'/blog/' + post.slug}>{post.title}</a></h2>
          <p>{post.summary}</p>
          {searchable && (
            <p>{post.tags.map((tag) => blogTags[tag]).join(' · ')}</p>
          )}
        </article>
      </li>
    ))}
</ul>
```

Both raw tag keys and readable labels are searchable. For example, a hyphenated key can still match the label readers see.

Astro escapes values rendered into normal attributes and text. Keep query handling in DOM properties rather than using `innerHTML`. The metadata is public page content; never include drafts, private notes, or credentials in these attributes.

Keep `searchable` optional so tag archives can continue using the same list without additional search metadata. If your existing stylesheet sets `display` on list items, ensure it does not override their native `hidden` behavior.

## Build one component for inline and dialog search

Create `src/components/blog/ArticleSearch.astro`.

```astro
---
import PostList from './PostList.astro';
import { posts } from '@/content/posts';

interface Props {
  mode?: 'inline' | 'dialog';
}
const { mode = 'inline' } = Astro.props;
const Panel = mode === 'dialog' ? 'dialog' : 'section';
---

<div
  class:list={['article-search', { 'dialog-search': mode === 'dialog' }]}
  data-article-search
  data-mode={mode}
>
  {mode === 'dialog' && (
    <a class="search-trigger" href="/blog/search" data-search-open>
      Search articles <kbd aria-hidden="true">/</kbd>
    </a>
  )}
  <Panel class="search-panel" data-search-panel aria-label="Search articles">
    <div class="search-heading">
      <h2>Search articles</h2>
      {mode === 'dialog' && (
        <button type="button" data-search-close>
          Close <kbd aria-hidden="true">Esc</kbd>
        </button>
      )}
    </div>
    <form
      role="search"
      aria-label="Search articles"
      action="/blog/search"
      method="get"
    >
      <label for="article-search-input">
        Search titles, summaries, or tags
      </label>
      <div class="search-controls">
        <input
          id="article-search-input"
          type="search"
          name="q"
          maxlength="160"
          placeholder="Try NestJS, Git, or deployment"
          autocomplete="off"
          data-search-input
        />
        <button type="submit">Search</button>
        <button type="button" data-search-clear hidden>
          Clear
        </button>
      </div>
      <p class="search-hint">
        Match all your keywords.{' '}
        <span class="keyboard-hint" hidden>
          Press <kbd>/</kbd> to focus search.
        </span>
      </p>
    </form>
    <p data-search-fallback>
      Interactive search needs JavaScript. Browse all articles below,{' '}
      <a href="/blog/tags">browse tags</a>, or use your browser’s Find command.
    </p>
    <p
      role="status"
      aria-live="polite"
      aria-atomic="true"
      data-search-status
    ></p>
    <p data-search-empty hidden>
      No articles found. Try another keyword or{' '}
      <a href="/blog/tags">browse tags</a>.
    </p>
    <PostList posts={posts} searchable />
  </Panel>
</div>

<script>
  import '@/scripts/article-search';
</script>
```

The inline version renders a section. The article-page version renders a native `dialog` and an ordinary link to `/blog/search`. JavaScript enhances that link only when the browser supports `showModal()`.

The input has a visible label; the placeholder is only an example. The submit button gives visitors an explicit action, while input events will provide immediate filtering. The clear button is revealed when a nonempty query exists.

Keep the status region in the original markup. Its text will announce the result count politely without moving focus away from the input. The list itself is not a live region, so every result does not need to be announced again. Announcement timing can vary, so test with the assistive technology you support. [MDN status role](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/status_role)

The fallback message is visible until search initializes successfully. A `noscript` message alone would not cover a failed script download or a blocked script.

A normal Astro `script` bundles the imported TypeScript for the browser. No React island or `client:load` directive is needed. [Astro scripts and event handling](https://docs.astro.build/en/guides/client-side-scripts/)

## Add filtering, query persistence, and keyboard behavior

Create `src/scripts/article-search.ts`.

```ts
import { matchesArticle } from '@/lib/article-search';

document
  .querySelectorAll<HTMLElement>('[data-article-search]')
  .forEach((root) => {
    const input = root.querySelector<HTMLInputElement>('[data-search-input]');
    const form = root.querySelector<HTMLFormElement>('form');
    const clear = root.querySelector<HTMLButtonElement>('[data-search-clear]');
    const status = root.querySelector<HTMLElement>('[data-search-status]');
    const empty = root.querySelector<HTMLElement>('[data-search-empty]');
    const panel = root.querySelector<HTMLElement>('[data-search-panel]');
    if (!input || !form || !clear || !status || !empty || !panel) return;
    const items = Array.from(
      root.querySelectorAll<HTMLElement>('[data-search-text]'),
    );
    const isDialog = root.dataset.mode === 'dialog';

    function filter(updateUrl = false) {
      if (!input || !clear || !status || !empty) return;
      const query = input.value.trim();
      let count = 0;
      for (const item of items) {
        item.hidden = !matchesArticle(item.dataset.searchText || '', query);
        if (!item.hidden) count++;
      }
      clear.hidden = !query;
      empty.hidden = count > 0;
      status.textContent = query
        ? `${count} ${count === 1 ? 'article' : 'articles'} found.`
        : '';
      if (updateUrl && !isDialog) {
        const url = new URL(window.location.href);
        if (query) url.searchParams.set('q', query);
        else url.searchParams.delete('q');
        window.history.replaceState(null, '', url);
      }
    }

    if (!isDialog)
      input.value = (
        new URLSearchParams(window.location.search).get('q') || ''
      ).slice(0, 160);
    filter();
    const fallback = root.querySelector<HTMLElement>('[data-search-fallback]');
    if (fallback) fallback.hidden = true;
    const hint = root.querySelector<HTMLElement>('.keyboard-hint');
    if (hint) hint.hidden = false;
    input.addEventListener('input', () => filter(true));
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      filter(true);
    });
    clear.addEventListener('click', () => {
      input.value = '';
      filter(true);
      input.focus();
    });

    const trigger = root.querySelector<HTMLAnchorElement>('[data-search-open]');
    const dialog =
      typeof HTMLDialogElement !== 'undefined' &&
      panel instanceof HTMLDialogElement
        ? panel
        : null;
    const modalSupported = dialog && typeof dialog.showModal === 'function';
    function open() {
      if (!input) return;
      if (isDialog) {
        if (!modalSupported || !dialog) {
          trigger?.click();
          return;
        }
        if (!dialog.open) dialog.showModal();
      }
      input.focus({ preventScroll: !isDialog });
    }

    if (modalSupported && trigger && dialog) {
      trigger.addEventListener('click', (event) => {
        if (
          event.button !== 0 ||
          event.ctrlKey ||
          event.metaKey ||
          event.altKey ||
          event.shiftKey
        )
          return;
        event.preventDefault();
        open();
      });
      root
        .querySelector('[data-search-close]')
        ?.addEventListener('click', () => dialog.close());
      dialog.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && !event.isComposing) {
          event.preventDefault();
          dialog.close();
        }
      });
      dialog.addEventListener('close', () =>
        trigger.focus({ preventScroll: true }),
      );
    }
    window.addEventListener('keydown', (event) => {
      if (
        event.key !== '/' ||
        event.defaultPrevented ||
        event.repeat ||
        event.ctrlKey ||
        event.altKey ||
        event.metaKey
      )
        return;
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          target.closest('input, textarea, select, [role="textbox"]'))
      )
        return;
      if (document.querySelector('dialog[open]')) return;
      event.preventDefault();
      open();
    });
  });
```

Filtering toggles the native `hidden` property on each list item. This removes nonmatching links from the displayed results and normal keyboard navigation. Counts use `textContent`, so the query cannot become executable markup.

On inline pages, `URLSearchParams` restores the query after reload. `history.replaceState()` updates the current URL without navigating or creating a new history entry for every keystroke. Dialog queries stay local to the open article.

The clear action restores all articles and keeps focus in the input. A no-results message offers tag navigation instead of leaving an unexplained blank list.

### Open the dialog without replacing native links

A normal click opens the dialog, while modifier clicks retain the link's normal navigation behavior. If the dialog API is unavailable, the link still leads to the standalone search page.

`showModal()` puts the dialog in the browser's top layer and makes the background document inert. Opening with the `open` attribute alone does not provide the same modal behavior. Explicitly focus the input after opening, and return focus to the trigger after closing. There is no custom Tab loop to maintain. [MDN dialog element](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog)

The explicit Escape handler matters for a search input: browsers can consume Escape to clear its value before dismissing the dialog. Here Escape closes the dialog directly unless an input-method composition is active.

### Keep the slash shortcut optional

The visible search link and input remain the primary controls. The `/` shortcut is an additional convenience, not the only way to search.

Ignore repeated keys, modifier combinations, existing dialogs, and typing targets such as inputs, textareas, selects, and editable content. A slash typed into the search field remains part of its query.

These listeners initialize once for a normal page load. If your site uses Astro's `ClientRouter`, adapt initialization and cleanup to its navigation lifecycle before adopting this script. Repeated navigation must not accumulate global listeners.

## Add responsive styles and visible focus

Append the following `style` block to `ArticleSearch.astro`. These rules use the portfolio's existing theme tokens: `--background`, `--surface`, `--foreground`, `--muted`, `--primary`, and `--border`. Map them to your site's palette if your names differ.

```css
  .article-search {
    max-width: 44rem;
  }
  .dialog-search {
    display: flex;
    justify-content: flex-end;
    margin-bottom: 1.25rem;
  }
  .search-trigger {
    display: inline-flex;
    align-items: center;
    gap: 0.75rem;
    text-decoration: none;
  }
  .search-heading {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 1rem;
    margin-bottom: 0.75rem;
  }
  h2 {
    margin: 0;
    font-size: 1.125rem;
  }
  label {
    display: block;
    margin-bottom: 0.5rem;
    font-size: 0.875rem;
    color: var(--muted);
  }
  .search-controls {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }
  input {
    flex: 1 1 12rem;
    min-width: 0;
    padding: 0.65rem 0.75rem;
    border: 1px solid var(--border);
    border-radius: 0.5rem;
    background: var(--surface);
    color: var(--foreground);
    font: inherit;
  }
  button,
  .search-trigger {
    min-height: 2.5rem;
    padding: 0.45rem 0.7rem;
    border: 1px solid var(--border);
    border-radius: 0.5rem;
    background: var(--surface);
    color: var(--primary);
    font: inherit;
    font-size: 0.875rem;
    cursor: pointer;
  }
  button:is(:hover, :focus-visible),
  .search-trigger:is(:hover, :focus-visible) {
    border-color: var(--primary);
  }
  kbd {
    padding: 0.05rem 0.35rem;
    border: 1px solid var(--border);
    border-radius: 0.25rem;
    font: inherit;
    font-size: 0.75rem;
  }
  .search-hint {
    margin: 0.6rem 0 1rem;
    font-size: 0.8rem;
    color: var(--muted);
  }
  [data-search-status]:empty {
    margin: 0;
  }
  dialog {
    width: min(44rem, calc(100% - 2rem));
    max-height: calc(100dvh - 3rem);
    padding: 1.5rem;
    border: 1px solid var(--border);
    border-radius: 0.75rem;
    background: var(--background);
    color: var(--foreground);
    overflow-y: auto;
  }
  dialog::backdrop {
    background: rgb(0 0 0 / 0.6);
  }
  :global(html:has(dialog[data-search-panel][open])) {
    overflow: hidden;
  }
  @media (max-width: 600px) {
    dialog {
      padding: 1rem;
    }
    kbd,
    .keyboard-hint {
      display: none;
    }
  }
```

Keep visible keyboard focus in your global stylesheet. For example:

```css
:focus-visible {
  outline: 3px solid var(--primary);
  outline-offset: 4px;
}
```

The dialog has its own scrollable content area and a height bounded by the viewport. Avoid overriding its default closed state with an unconditional `display: block` rule. Its backdrop dims the article, and background scrolling is disabled while it is open.

The controls can wrap on narrow screens. The shortcut hint is hidden on small screens, while the visible search action remains available.

## Place search on the index and article pages

Import the component in `src/pages/blog/index.astro`:

```astro
---
import ArticleSearch from '@/components/blog/ArticleSearch.astro';
---
```

Keep the existing imports and layout. Replace the article-list render with:

```astro
<ArticleSearch />
```

Keep your page heading, tag links, and RSS link. The component already renders the article list, so do not render another copy beneath it.

In your individual article template, such as `src/pages/blog/[slug].astro`, import the same component and place the dialog version before the article:

```astro
<ArticleSearch mode="dialog" />
```

Create a standalone `src/pages/blog/search.astro` route for the link fallback. This example assumes the existing layout accepts a `noindex` prop that emits a robots meta tag.

```astro
---
import Layout from '@/layouts/Base.astro';
import ArticleSearch from '@/components/blog/ArticleSearch.astro';
---

<Layout
  title="Search articles"
  description="Find articles by title, summary, or topic."
  noindex
>
  <a href="/blog">← All articles</a>
  <h1>Search articles</h1>
  <ArticleSearch />
</Layout>
```

If your layout does not have that prop, add `<meta name="robots" content="noindex" />` through its head slot or metadata mechanism. Keep this utility page out of the sitemap and reserve `search` as a route name so an article slug cannot shadow it.

Without JavaScript, submitting the form reaches this page with a query parameter, but the static HTML still shows all articles. The visible fallback message explains that limitation and offers browsing alternatives. Server-side keyword filtering would require a separate implementation.

## Verify the reader experience

Run your site's existing content checks, type checking, and production build. Review the built site rather than relying only on the development server.

Test the matcher independently with a small synthetic fixture:

```ts
import assert from 'node:assert/strict';
import { matchesArticle } from './src/lib/article-search.ts';

assert.equal(matchesArticle('Astro search Accessibility', 'astro accessibility'), true);
assert.equal(matchesArticle('Café setup', 'cafe'), true);
assert.equal(matchesArticle('Astro search', ''), true);
assert.equal(matchesArticle('Astro search', 'unmatched topic'), false);
assert.equal(matchesArticle('Astro search', '['), false);
```

Check these observable behaviors in a browser:

1. On the article index, search for a known title word, a tag label, and a combination of words. Confirm only matching links remain.
2. Enter a query with no match. Confirm the empty state is understandable and the result count updates.
3. Clear the input. Confirm every article returns, the query parameter disappears, and focus stays in the field.
4. Load `/blog/search?q=astro`, then reload. Confirm the query and filtered results remain.
5. On an article, activate the visible search link and press `/` separately. Confirm both open the dialog and focus its input.
6. Use Tab and Shift+Tab. Confirm background page controls cannot receive focus while the dialog is open.
7. Enter text, then press Escape. Confirm the dialog closes and focus returns to its trigger. Test the close button too.
8. Type `/` in a textarea or editable field. Confirm it does not open search.
9. Disable JavaScript. Follow the article's search link and confirm the fallback page still exposes the complete article list and tag navigation.
10. Check narrow viewports, light and dark themes, zoom, keyboard focus, and screen-reader announcements.

Playwright can automate filtering, URL persistence, focus restoration, and script-disabled browsing. An automated accessibility scan complements those checks; it does not replace keyboard and screen-reader testing.

## Know when to use a different approach

Every search-enabled page includes the catalog's rendered metadata, including inside the closed article-page dialog. Filtering scans that list for each input event. For this small blog, that keeps the implementation simple and avoids another network request.

The tradeoff grows with the catalog. More articles mean more HTML, more DOM elements, and more work on each keystroke. Adding debouncing alone will not reduce the HTML payload.

If readers need full-text results, relevance ranking, language-specific analysis, or a much larger index, measure the current cost and evaluate a build-generated search index or a dedicated search system. There is no useful universal article-count threshold.

For a small metadata search, keep the article catalog as the source of truth and let new entries appear automatically on the next build. The portfolio's implementation follows this structure. [Search component source](https://github.com/gbgabiola/gbgabiola.github.io/blob/e52a9198212a2c13ad018cd3f5187f4c2a00f238/src/components/blog/ArticleSearch.astro)
