import { expect, test } from '@playwright/test';
import { posts, postSearchText } from '../src/content/posts';
import { matchesArticle } from '../src/lib/article-search';
import AxeBuilder from '@axe-core/playwright';

/** Expected matches, newest first, as the article list renders them. */
function searchResults(query: string) {
  const results = posts
    .filter((post) => matchesArticle(postSearchText(post), query))
    .sort((a, b) => b.date.localeCompare(a.date));
  expect(
    results.length,
    `fixture query "${query}" matches an article`,
  ).toBeGreaterThan(0);
  return results;
}

function foundStatus(count: number) {
  return `${count} ${count === 1 ? 'article' : 'articles'} found.`;
}

test('blog search filters titles and tags, reports empty results, and clears', async ({
  page,
}) => {
  await page.goto('/blog');
  const search = page.getByRole('search', { name: 'Search articles' });
  const input = search.getByRole('searchbox', {
    name: 'Search titles, summaries, or tags',
  });
  await page.keyboard.press('/');
  await expect(input).toBeFocused();
  for (const query of ['Prisma', 'Next.js']) {
    const results = searchResults(query);
    await input.fill(query);
    await expect(page.getByRole('status')).toHaveText(
      foundStatus(results.length),
    );
    await expect(page.locator('[data-search-text]:visible')).toHaveCount(
      results.length,
    );
    await expect(
      page.getByRole('heading', { name: results[0].title, exact: true }),
    ).toBeVisible();
  }
  await input.fill('unmatched-search-fixture');
  await expect(
    page.getByText('No articles found.', { exact: false }),
  ).toBeVisible();
  await expect(page.locator('[data-search-text]:visible')).toHaveCount(0);
  await search.getByRole('button', { name: 'Clear', exact: true }).click();
  await expect(input).toBeFocused();
  await expect(page.locator('[data-search-text]:visible')).toHaveCount(
    posts.length,
  );
  await expect(page).toHaveURL('/blog');
});

test('slash opens article search, Escape returns focus, and typing fields keep slash', async ({
  page,
}) => {
  await page.goto('/blog/preventing-duplicate-orders');
  const trigger = page.getByRole('link', {
    name: 'Search articles',
    exact: true,
  });
  const dialog = page.getByRole('dialog', { name: 'Search articles' });
  await page.keyboard.press('/');
  await expect(dialog).toBeVisible();
  const input = dialog.getByRole('searchbox');
  await expect(input).toBeFocused();
  await input.fill('git');
  await page.keyboard.type('/');
  await expect(input).toHaveValue('git/');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
  await page.evaluate(() => {
    const draft = document.createElement('textarea');
    draft.setAttribute('aria-label', 'Draft note');
    document.body.append(draft);
    draft.focus();
  });
  await page.keyboard.type('/');
  await expect(page.getByRole('textbox', { name: 'Draft note' })).toHaveValue(
    '/',
  );
  await expect(dialog).toBeHidden();
  await trigger.click();
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'Close', exact: false }).click();
  await expect(trigger).toBeFocused();
});

test('closing search returns focus to the control that opened it', async ({
  page,
}) => {
  await page.goto('/blog/preventing-duplicate-orders');
  const dialog = page.getByRole('dialog', { name: 'Search articles' });
  const author = page.getByRole('article').getByRole('link', {
    name: 'gbgabiola',
  });
  await author.focus();
  await page.keyboard.press('/');
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(author).toBeFocused();
});

test('search links navigate to results and queries survive reloading', async ({
  page,
}) => {
  const results = searchResults('prisma');
  await page.goto('/blog/search?q=prisma');
  const input = page.getByRole('searchbox');
  await expect(input).toHaveValue('prisma');
  await expect(page.locator('[data-search-text]:visible')).toHaveCount(
    results.length,
  );
  await page.reload();
  await expect(input).toHaveValue('prisma');
  await page
    .locator('[data-search-text]:visible')
    .first()
    .getByRole('link')
    .click();
  await expect(page).toHaveURL('/blog/' + results[0].slug);
});

test('article search remains usable on a small screen', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/blog');
  await page.getByRole('searchbox').fill('git');
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
  await page.goto('/blog/preventing-duplicate-orders');
  await page
    .getByRole('link', { name: 'Search articles', exact: true })
    .click();
  const dialog = page.getByRole('dialog', { name: 'Search articles' });
  await expect(dialog.getByRole('searchbox')).toBeFocused();
  const box = await dialog.boundingBox();
  if (!box) throw new Error('Search dialog is missing');
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(320);
});

test('without JavaScript the search page preserves browsing and article fallback links', async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    baseURL,
  });
  const page = await context.newPage();
  try {
    await page.goto('/blog/preventing-duplicate-orders');
    await page
      .getByRole('link', { name: 'Search articles', exact: true })
      .click();
    await expect(page).toHaveURL('/blog/search');
    await expect(
      page.getByText('Interactive search needs JavaScript.', { exact: false }),
    ).toBeVisible();
    await expect(page.locator('[data-search-text]:visible')).toHaveCount(
      posts.length,
    );
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      'content',
      'noindex',
    );
    await page.locator('[data-search-text]').first().getByRole('link').click();
    await expect(page).toHaveURL(
      '/blog/' +
        [...posts].sort((a, b) => b.date.localeCompare(a.date))[0].slug,
    );
  } finally {
    await context.close();
  }
});

test('search dialog keeps background controls inert and passes automated accessibility checks', async ({
  page,
}) => {
  await page.goto('/blog/preventing-duplicate-orders');
  await page.keyboard.press('/');
  const dialog = page.getByRole('dialog', { name: 'Search articles' });
  await expect(dialog).toBeVisible();
  for (let index = 0; index < 18; index++) {
    await page.keyboard.press('Tab');
    // Native dialogs may yield focus to browser chrome between tab cycles.
    // No background page control may receive focus while the dialog is open.
    expect(
      await dialog.evaluate(
        (element) =>
          document.activeElement === document.body ||
          element.contains(document.activeElement),
      ),
    ).toBe(true);
  }
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
    .analyze();
  expect(results.violations).toEqual([]);
});
