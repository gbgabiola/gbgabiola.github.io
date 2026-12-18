import { expect, test } from '@playwright/test';
import { posts } from '../src/content/posts';

test.use({ javaScriptEnabled: false });

test('blog index and every article link to support and sponsorship without JavaScript', async ({
  page,
}) => {
  await page.goto('/blog');
  const support = page.getByRole('region', {
    name: 'Support the blog',
    exact: true,
  });
  await expect(support).toHaveCount(1);
  await expect(
    support.getByRole('link', { name: 'Support the blog', exact: true }),
  ).toHaveAttribute('href', 'https://buymeacoffee.com/gbgabiola');
  await expect(
    support.getByRole('link', { name: 'Get in touch', exact: true }),
  ).toHaveAttribute('href', '/contact');

  for (const post of posts) {
    await page.goto('/blog/' + post.slug);
    await expect(support).toHaveCount(1);
    await expect(support).toContainText('Found this helpful?');
    await expect(
      support.getByRole('link', { name: 'Buy me a coffee', exact: true }),
    ).toHaveAttribute('href', 'https://buymeacoffee.com/gbgabiola');
    await expect(
      support.getByRole('link', { name: 'Get in touch', exact: true }),
    ).toHaveAttribute('href', '/contact');
    expect(
      await support.evaluate((element) => {
        const sharing = document.querySelector('[data-article-share]')!;
        return Boolean(
          sharing.compareDocumentPosition(element) &
          Node.DOCUMENT_POSITION_FOLLOWING,
        );
      }),
    ).toBe(true);
  }
});

test('support stays out of other pages and the global footer', async ({
  page,
}) => {
  for (const path of ['/', '/about', '/works', '/contact', '/blog/tags']) {
    await page.goto(path);
    await expect(
      page.getByRole('region', { name: 'Support the blog', exact: true }),
    ).toHaveCount(0);
  }
  await page.goto('/blog');
  await expect(
    page
      .getByRole('contentinfo')
      .getByRole('link', { name: /support|coffee|sponsor/i }),
  ).toHaveCount(0);
});

test('support text wraps within small screens', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/blog/preventing-duplicate-orders');
  await expect(
    page.getByRole('region', { name: 'Support the blog', exact: true }),
  ).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
});
