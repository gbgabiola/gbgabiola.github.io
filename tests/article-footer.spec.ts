import { expect, test } from '@playwright/test';
import { posts } from '../src/content/posts';

test.use({ javaScriptEnabled: false });

test('every article ends with discovery links, sharing, and support under one divider', async ({ page }) => {
  for (const post of posts) {
    await page.goto('/blog/' + post.slug);
    const navigation = page.getByRole('navigation', { name: 'More articles' });
    await expect(navigation.getByRole('link', { name: 'All articles', exact: false }))
      .toHaveAttribute('href', '/blog');
    await expect(navigation.getByRole('link', { name: 'Subscribe via RSS', exact: false }))
      .toHaveAttribute('href', '/feed.xml');
    const footer = navigation.locator('..');
    const sharing = footer.getByRole('region', { name: 'Share this article', exact: true });
    const support = footer.getByRole('region', { name: 'Support the blog', exact: true });
    await expect(sharing).toBeVisible();
    await expect(support).toBeVisible();
    await expect(footer).toHaveCSS('border-top-width', '1px');
    await expect(sharing).toHaveCSS('border-top-width', '0px');
    await expect(support).toHaveCSS('border-top-width', '0px');
    expect(await footer.evaluate((element) => {
      const parts = Array.from(element.querySelectorAll(':scope > nav, :scope > section'));
      return parts.map((part) => part.getAttribute('aria-label'));
    })).toEqual(['Adjacent articles', 'More articles', 'Share this article', 'Support the blog']);
  }
});

test('article-end links work on mobile without extending the global footer', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/blog/preventing-duplicate-orders');
  const navigation = page.getByRole('navigation', { name: 'More articles' });
  await navigation.getByRole('link', { name: 'All articles', exact: false }).click();
  await expect(page).toHaveURL('/blog');
  await expect(page.getByRole('navigation', { name: 'More articles' })).toHaveCount(0);
  const support = page.getByRole('region', { name: 'Support the blog', exact: true });
  await expect(support).toHaveCSS('border-top-width', '1px');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await expect(page.getByRole('contentinfo').getByRole('link', { name: /Explore|Connect|RSS/ })).toHaveCount(0);
});

test('previous and next links use article titles and hide unavailable directions', async ({ page }) => {
  const ordered = [...posts].sort((a, b) => a.date.localeCompare(b.date) || a.slug.localeCompare(b.slug));
  for (const [index, post] of ordered.entries()) {
    await page.goto('/blog/' + post.slug);
    const navigation = page.getByRole('navigation', { name: 'Adjacent articles' });
    const previous = navigation.getByRole('link', { name: /Previous article/ });
    const next = navigation.getByRole('link', { name: /Next article/ });
    if (index > 0) {
      await expect(previous).toHaveAttribute('href', '/blog/' + ordered[index - 1].slug);
      await expect(previous).toContainText(ordered[index - 1].title);
    } else {
      await expect(previous).toHaveCount(0);
    }
    if (index < ordered.length - 1) {
      await expect(next).toHaveAttribute('href', '/blog/' + ordered[index + 1].slug);
      await expect(next).toContainText(ordered[index + 1].title);
    } else {
      await expect(next).toHaveCount(0);
    }
  }
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/blog/' + ordered[1].slug);
  const navigation = page.getByRole('navigation', { name: 'Adjacent articles' });
  const previous = navigation.getByRole('link', { name: /Previous article/ });
  const next = navigation.getByRole('link', { name: /Next article/ });
  const first = await previous.boundingBox();
  const second = await next.boundingBox();
  if (!first || !second) throw new Error('Article navigation is missing');
  expect(second.y).toBeGreaterThanOrEqual(first.y + first.height);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await next.click();
  await expect(page).toHaveURL('/blog/' + ordered[2].slug);
});

test('article cards distinguish labels and titles and respond to hover and keyboard focus', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/blog/cloudflare-tunnel-guide');
  const navigation = page.getByRole('navigation', { name: 'Adjacent articles' });
  const card = navigation.getByRole('link', { name: /Previous article/ });
  const label = card.locator('span');
  const title = card.locator('strong');
  const labelSize = await label.evaluate((element) => parseFloat(getComputedStyle(element).fontSize));
  const titleSize = await title.evaluate((element) => parseFloat(getComputedStyle(element).fontSize));
  expect(titleSize).toBeGreaterThan(labelSize);
  const labelColor = await label.evaluate((element) => getComputedStyle(element).color);
  const titleColor = await title.evaluate((element) => getComputedStyle(element).color);
  expect(titleColor).not.toBe(labelColor);
  const border = await card.evaluate((element) => getComputedStyle(element).borderTopColor);
  await card.hover();
  await expect.poll(() => card.evaluate((element) => getComputedStyle(element).borderTopColor)).not.toBe(border);
  await page.mouse.move(0, 0);
  await card.focus();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Shift+Tab');
  await expect(card).toBeFocused();
  await expect.poll(() => card.evaluate((element) => getComputedStyle(element).outlineStyle)).toBe('solid');
  const articleLink = page.locator('.article-body a').first();
  const originalColor = await articleLink.evaluate((element) => getComputedStyle(element).color);
  await articleLink.hover();
  await expect.poll(() => articleLink.evaluate((element) => getComputedStyle(element).color))
    .not.toBe(originalColor);
});
