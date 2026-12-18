import { expect, test } from '@playwright/test';
import { posts } from '../src/content/posts';
import { siteUrl } from '../src/config/site-url';

const path = '/blog/preventing-duplicate-orders';
const canonical = siteUrl + path;

test('sharing uses the canonical URL and preserves heading navigation', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto(
    path + '?source=preview#post-lock-the-cart-to-handle-different-keys',
  );
  const section = page.getByRole('region', {
    name: 'Share this article',
    exact: true,
  });
  await expect(section).toHaveCount(1);
  await section.getByRole('button', { name: 'Copy link', exact: true }).click();
  await expect(section.getByRole('status')).toHaveText('Link copied.');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    canonical,
  );
  await expect(page).toHaveURL(
    /source=preview#post-lock-the-cart-to-handle-different-keys$/,
  );
  const position = await section.evaluate((element) => {
    const article = document.querySelector('article')!;
    return Boolean(
      article.compareDocumentPosition(element) &
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
  });
  expect(position).toBe(true);
});

test('copy failures provide a selectable article URL', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: () =>
          Promise.reject(new DOMException('Denied', 'NotAllowedError')),
      },
    });
  });
  await page.goto(path);
  const section = page.getByRole('region', {
    name: 'Share this article',
    exact: true,
  });
  await section.getByRole('button', { name: 'Copy link', exact: true }).click();
  await expect(section.getByRole('status')).toHaveText(
    'Copy unavailable. Select and copy the article link.',
  );
  const input = section.getByRole('textbox', { name: 'Article link' });
  await expect(input).toHaveValue(canonical);
  await expect(input).toBeFocused();
  await expect(input).toHaveAttribute('readonly', '');
});

test('native sharing sends canonical data and treats cancellation as normal', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'share', {
      value: (data: ShareData) => {
        sessionStorage.setItem('shared-article', JSON.stringify(data));
        return Promise.reject(new DOMException('Cancelled', 'AbortError'));
      },
    });
  });
  await page.goto(path);
  const section = page.getByRole('region', {
    name: 'Share this article',
    exact: true,
  });
  const button = section.getByRole('button', { name: 'Share', exact: true });
  await button.click();
  expect(
    await page.evaluate(() =>
      JSON.parse(sessionStorage.getItem('shared-article')!),
    ),
  ).toEqual({
    title: 'Preventing Duplicate Orders with NestJS, Prisma, and PostgreSQL',
    url: canonical,
  });
  await expect(section.getByRole('status')).toBeEmpty();
  await expect(button).toBeEnabled();
});

test('unsupported native sharing stays hidden and mobile controls fit', async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'share', { value: undefined }),
  );
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto(path);
  const section = page.getByRole('region', {
    name: 'Share this article',
    exact: true,
  });
  await expect(
    section.getByRole('button', { name: 'Share', exact: true }),
  ).toHaveCount(0);
  await expect(
    section.getByRole('button', { name: 'Copy link', exact: true }),
  ).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
});

test('every article has usable share links without JavaScript', async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    baseURL,
  });
  const page = await context.newPage();
  try {
    for (const post of posts) {
      await page.goto('/blog/' + post.slug);
      const section = page.getByRole('region', {
        name: 'Share this article',
        exact: true,
      });
      await expect(section).toHaveCount(1);
      await expect(section.getByRole('button')).toHaveCount(0);
      const linkedin = new URL(
        (await section
          .getByRole('link', { name: /Share on LinkedIn/ })
          .getAttribute('href'))!,
      );
      expect(linkedin.origin).toBe('https://www.linkedin.com');
      expect(linkedin.searchParams.get('url')).toBe(
        siteUrl + '/blog/' + post.slug,
      );
      const x = new URL(
        (await section
          .getByRole('link', { name: /Share on X/ })
          .getAttribute('href'))!,
      );
      expect(x.origin).toBe('https://x.com');
      expect(x.searchParams.get('url')).toBe(siteUrl + '/blog/' + post.slug);
      expect(x.searchParams.get('text')).toBe(post.title);
    }
    await page.goto('/blog');
    await expect(
      page.getByRole('region', { name: 'Share this article', exact: true }),
    ).toHaveCount(0);
  } finally {
    await context.close();
  }
});

test('missing clipboard support keeps manual copying available', async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', { value: undefined }),
  );
  await page.goto(path);
  const section = page.getByRole('region', {
    name: 'Share this article',
    exact: true,
  });
  await section.getByRole('button', { name: 'Copy link', exact: true }).click();
  await expect(
    section.getByRole('textbox', { name: 'Article link' }),
  ).toHaveValue(canonical);
  await expect(section.getByRole('status')).toContainText('Copy unavailable.');
});

test('native share errors offer an alternative without claiming success', async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'share', {
      value: () =>
        Promise.reject(new DOMException('Denied', 'NotAllowedError')),
    }),
  );
  await page.goto(path);
  const section = page.getByRole('region', {
    name: 'Share this article',
    exact: true,
  });
  await section.getByRole('button', { name: 'Share', exact: true }).click();
  await expect(section.getByRole('status')).toHaveText(
    'Sharing unavailable. Copy the link or use a share link instead.',
  );
  await expect(
    section.getByRole('button', { name: 'Copy link', exact: true }),
  ).toBeEnabled();
});
