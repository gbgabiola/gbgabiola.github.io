import { expect, test } from '@playwright/test';
import { blogTags, posts } from '../src/content/posts';

test.use({ javaScriptEnabled: false });

test('every article ends with discovery links, sharing, and support under one divider', async ({
  page,
}) => {
  for (const post of posts) {
    await page.goto('/blog/' + post.slug);
    const navigation = page.getByRole('navigation', { name: 'More articles' });
    await expect(
      navigation.getByRole('link', { name: 'All articles', exact: false }),
    ).toHaveAttribute('href', '/blog');
    await expect(
      navigation.getByRole('link', { name: 'Subscribe via RSS', exact: false }),
    ).toHaveAttribute('href', '/feed.xml');
    const footer = navigation.locator('..');
    const sharing = footer.getByRole('region', {
      name: 'Share this article',
      exact: true,
    });
    const support = footer.getByRole('region', {
      name: 'Support the blog',
      exact: true,
    });
    await expect(sharing).toBeVisible();
    await expect(support).toBeVisible();
    await expect(footer).toHaveCSS('border-top-width', '1px');
    await expect(sharing).toHaveCSS('border-top-width', '0px');
    await expect(support).toHaveCSS('border-top-width', '0px');
    expect(
      await footer.evaluate((element) => {
        const parts = Array.from(
          element.querySelectorAll(':scope > nav, :scope > section'),
        );
        return parts.map(
          (part) =>
            part.getAttribute('aria-label') ??
            document.getElementById(part.getAttribute('aria-labelledby') ?? '')
              ?.textContent,
        );
      }),
    ).toEqual([
      ...(posts.some(
        (candidate) =>
          candidate.slug !== post.slug &&
          candidate.tags.some((tag) => post.tags.includes(tag)),
      )
        ? ['Related articles']
        : []),
      'More articles',
      'Share this article',
      'Support the blog',
    ]);
  }
});

test('article-end links work on mobile without extending the global footer', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/blog/preventing-duplicate-orders');
  const navigation = page.getByRole('navigation', { name: 'More articles' });
  await navigation
    .getByRole('link', { name: 'All articles', exact: false })
    .click();
  await expect(page).toHaveURL('/blog');
  await expect(
    page.getByRole('navigation', { name: 'More articles' }),
  ).toHaveCount(0);
  const support = page.getByRole('region', {
    name: 'Support the blog',
    exact: true,
  });
  await expect(support).toHaveCSS('border-top-width', '1px');
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
  await expect(
    page
      .getByRole('contentinfo')
      .getByRole('link', { name: /Explore|Connect|RSS/ }),
  ).toHaveCount(0);
});

test('related links share a topic, exclude the current article, and work on mobile', async ({
  page,
}) => {
  for (const post of posts) {
    await page.goto('/blog/' + post.slug);
    const navigation = page.getByRole('navigation', {
      name: 'Related articles',
    });
    const candidates = posts.filter(
      (candidate) =>
        candidate.slug !== post.slug &&
        candidate.tags.some((tag) => post.tags.includes(tag)),
    );
    if (!candidates.length) {
      await expect(navigation).toHaveCount(0);
      continue;
    }
    await expect(navigation).toHaveCount(1);
    const cards = navigation.getByRole('link');
    await expect(cards).toHaveCount(Math.min(3, candidates.length));
    for (const card of await cards.all()) {
      const href = await card.getAttribute('href');
      const target = candidates.find(
        (candidate) => href === '/blog/' + candidate.slug,
      );
      if (!target) throw new Error('Unrelated article suggested: ' + href);
      await expect(card).toContainText(target.title);
      const shared = target.tags
        .filter((tag) => post.tags.includes(tag))
        .map((tag) => blogTags[tag]);
      expect(shared).toContain(
        (await card.locator('span').textContent())?.trim(),
      );
    }
    await expect(
      page
        .getByRole('navigation', { name: 'More articles' })
        .getByRole('link', { name: 'Browse tags', exact: true }),
    ).toHaveAttribute('href', '/blog/tags');
  }
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/blog/cloudflare-tunnel-guide');
  const cards = page
    .getByRole('navigation', { name: 'Related articles' })
    .getByRole('link');
  const first = await cards.nth(0).boundingBox();
  const second = await cards.nth(1).boundingBox();
  if (!first || !second) throw new Error('Related articles are missing');
  expect(second.y).toBeGreaterThanOrEqual(first.y + first.height);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
  const href = await cards.first().getAttribute('href');
  await cards.first().click();
  await expect(page).toHaveURL(href!);
});

test('related links distinguish tags and titles and respond to hover and keyboard focus', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/blog/cloudflare-tunnel-guide');
  const navigation = page.getByRole('navigation', { name: 'Related articles' });
  const card = navigation.getByRole('link').first();
  const label = card.locator('span');
  const title = card.locator('strong');
  const labelSize = await label.evaluate((element) =>
    parseFloat(getComputedStyle(element).fontSize),
  );
  const titleSize = await title.evaluate((element) =>
    parseFloat(getComputedStyle(element).fontSize),
  );
  expect(titleSize).toBeGreaterThan(labelSize);
  const labelColor = await label.evaluate(
    (element) => getComputedStyle(element).color,
  );
  const titleColor = await title.evaluate(
    (element) => getComputedStyle(element).color,
  );
  expect(titleColor).not.toBe(labelColor);
  const originalTitleColor = await title.evaluate(
    (element) => getComputedStyle(element).color,
  );
  await card.hover();
  await expect
    .poll(() => title.evaluate((element) => getComputedStyle(element).color))
    .not.toBe(originalTitleColor);
  await page.mouse.move(0, 0);
  await card.focus();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Shift+Tab');
  await expect(card).toBeFocused();
  await expect
    .poll(() =>
      card.evaluate((element) => getComputedStyle(element).outlineStyle),
    )
    .toBe('solid');
  const articleLink = page.locator('.article-body a').first();
  const originalColor = await articleLink.evaluate(
    (element) => getComputedStyle(element).color,
  );
  await articleLink.hover();
  await expect
    .poll(() =>
      articleLink.evaluate((element) => getComputedStyle(element).color),
    )
    .not.toBe(originalColor);
});
