import { expect, test } from '@playwright/test';

test('article contents track scrolling, nested headings, and the end of the page', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/blog/stop-process-on-port');
  const contents = page.getByRole('navigation', { name: 'In this article' });
  const links = contents.getByRole('link');
  const current = contents.locator('[aria-current="location"]');

  const fragments = await links.evaluateAll((elements) =>
    elements.map((link) => link.getAttribute('href')!),
  );
  await expect(current).toHaveCount(1);
  await expect(current).toHaveAttribute('href', fragments[0]);
  for (const fragment of fragments.slice(1, -1)) {
    await page.evaluate((hash) => {
      const heading = document.getElementById(hash.slice(1))!;
      window.scrollTo(
        0,
        window.scrollY +
          heading.getBoundingClientRect().top -
          Number.parseFloat(getComputedStyle(heading).scrollMarginTop) +
          2,
      );
    }, fragment);
    await expect(current).toHaveAttribute('href', fragment);
    await expect(current).toHaveCount(1);
  }
  await page.evaluate(() =>
    window.scrollTo(0, document.documentElement.scrollHeight),
  );
  await expect(current).toHaveAttribute('href', fragments.at(-1)!);
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(current).toHaveAttribute('href', fragments[0]);
  await expect(page).not.toHaveURL(/#/);
});

test('article contents respect deep links and native link navigation', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/blog/preventing-duplicate-orders');
  const contents = page.getByRole('navigation', { name: 'In this article' });
  const link = contents.getByRole('link', {
    name: 'Lock the cart to handle different keys',
    exact: true,
  });
  const fragment = await link.getAttribute('href');
  await link.click();
  await expect(page).toHaveURL(new RegExp(fragment + '$'));
  await expect(link).toHaveAttribute('aria-current', 'location');
  const heading = page.locator(fragment!);
  await expect
    .poll(() =>
      heading.evaluate((element) => element.getBoundingClientRect().top),
    )
    .toBeGreaterThanOrEqual(0);
  await page.reload();
  await expect(link).toHaveAttribute('aria-current', 'location');

  await page.evaluate(() => {
    const heading = document.querySelector('.article-body h2')!;
    window.scrollTo(
      0,
      window.scrollY + heading.getBoundingClientRect().top + 500,
    );
  });
  await expect(
    contents.locator('[aria-current="location"]'),
  ).not.toHaveAttribute('href', fragment!);
});

test('article contents keep the active marker across themes and desktop resizing', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/blog/preventing-duplicate-orders');
  const sidebar = page.getByRole('complementary', {
    name: 'Article navigation',
  });
  const contents = sidebar.getByRole('navigation', { name: 'In this article' });
  const current = contents.locator('[aria-current="location"]');
  for (const theme of ['light', 'dark']) {
    await page.evaluate(
      (value) => (document.documentElement.dataset.theme = value),
      theme,
    );
    await expect(current).toHaveCount(1);
    const style = await current.evaluate((element) => {
      const computed = getComputedStyle(element);
      return {
        color: computed.color,
        border: computed.borderInlineStartColor,
        weight: computed.fontWeight,
      };
    });
    expect(style.border).toBe(style.color);
    expect(Number(style.weight)).toBeGreaterThanOrEqual(600);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(sidebar).toBeHidden();
  await expect(current).toHaveCount(0);
  await page.setViewportSize({ width: 1280, height: 720 });
  await expect(sidebar).toBeVisible();
  await expect(current).toHaveCount(1);
});
