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
    })).toEqual(['More articles', 'Share this article', 'Support the blog']);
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
