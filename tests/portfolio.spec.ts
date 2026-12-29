import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { blogTags, posts } from '../src/content/posts';

// Any published article with at least three level-two headings works here.
const layoutFixture = 'ssh-agent-windows-git-bash';

const viewportSizes = [
  { width: 1440, height: 900 },
  { width: 1280, height: 720 },
  { width: 768, height: 1024 },
  { width: 390, height: 844 },
  { width: 360, height: 640 },
  { width: 320, height: 568 },
  { width: 844, height: 390 },
];

for (const viewport of viewportSizes) {
  test(`Contact fits and Home stays within the width at ${viewport.width}×${viewport.height}`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);

    for (const path of ['/', '/contact']) {
      await page.goto(path);
      await expect(page.locator('h1')).toBeVisible();
      const documentSize = await page.evaluate(() => ({
        width: document.documentElement.scrollWidth,
        height: document.documentElement.scrollHeight,
      }));
      expect(documentSize.width, `${path} document width`).toBeLessThanOrEqual(
        viewport.width,
      );
      if (path === '/contact') {
        expect(
          documentSize.height,
          `${path} document height`,
        ).toBeLessThanOrEqual(viewport.height);
      }
    }
  });
}

test('footer links to Home, GitHub, and Contact without a version label', async ({
  page,
}) => {
  await page.goto('/contact');
  const footer = page.getByRole('contentinfo');
  const home = footer.getByRole('link', { name: 'gbgabiola' });
  const links = footer.getByRole('navigation', { name: 'Footer' });

  await expect(footer).toContainText(/© 2018–\d{4} gbgabiola/);
  await expect(home).toHaveAttribute('href', '/');
  await expect(links.getByRole('link', { name: 'GitHub' })).toHaveAttribute(
    'href',
    'https://github.com/gbgabiola',
  );
  await expect(
    links.getByRole('link', { name: 'Articles', exact: true }),
  ).toHaveAttribute('href', '/blog');
  await expect(
    links.getByRole('link', { name: 'Get in touch' }),
  ).toHaveAttribute('href', '/contact');
  await expect(footer).not.toContainText(/Portfolio v\d+\.\d+\.\d+/);

  await home.click();
  await expect(page).toHaveURL('/');
});

test('Contact shows icons and the original account names', async ({ page }) => {
  await page.goto('/contact');
  const contact = page.getByRole('region', { name: 'Get in touch' });
  await expect(contact.locator('svg[aria-hidden="true"]')).toHaveCount(4);

  for (const [label, username] of [
    ['LinkedIn', 'gbgabiola'],
    ['Twitter', '@gbgabiola'],
    ['GitHub', 'gbgabiola'],
  ]) {
    await expect(
      contact.getByRole('link', { name: `${label}: ${username}` }),
    ).toHaveText(username);
  }
});

test('navigation sits in a rail on wide screens and a top bar on small ones', async ({
  page,
}) => {
  await page.goto('/about');
  const header = page.getByRole('banner');
  const nav = header.getByRole('navigation', { name: 'Main navigation' });
  const brand = header.getByRole('link', { name: 'G home' });
  const theme = header.getByRole('button', { name: 'Dark mode' });

  await expect(
    nav.getByRole('link', { name: 'Home', exact: true }),
  ).toHaveCount(0);

  async function boxes() {
    const parts = await Promise.all(
      [brand, nav, theme, page.getByRole('main')].map((part) =>
        part.boundingBox(),
      ),
    );
    return parts.map((box) => {
      if (!box) throw new Error('Header controls are missing');
      return box;
    });
  }

  for (const height of [720, 540]) {
    await page.setViewportSize({ width: 1280, height });
    const [brandBox, navBox, themeBox, mainBox] = await boxes();
    expect(brandBox.y + brandBox.height).toBeLessThan(navBox.y);
    expect(navBox.y + navBox.height).toBeLessThan(themeBox.y);
    expect(themeBox.y + themeBox.height).toBeLessThanOrEqual(height);
    expect(navBox.x + navBox.width).toBeLessThanOrEqual(mainBox.x + 1);
  }
  await page.evaluate(() => window.scrollTo(0, 400));
  await expect(brand).toBeInViewport();

  await page.setViewportSize({ width: 320, height: 568 });
  const [brandBox, navBox, themeBox] = await boxes();
  expect(brandBox.x + brandBox.width).toBeLessThan(navBox.x);
  expect(navBox.x + navBox.width).toBeLessThan(themeBox.x);
  expect(
    Math.abs(navBox.y + navBox.height / 2 - themeBox.y - themeBox.height / 2),
  ).toBeLessThan(2);

  await brand.click();
  await expect(page).toHaveURL('/');
  await expect(nav.locator('a[aria-current]')).toHaveCount(0);
});

test('header and footer links offer at least 24px touch targets on small screens', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/');
  const links = page.locator('nav[aria-label="Main navigation"] a, footer a');
  const sizes = await links.evaluateAll((elements) =>
    elements.map((element) => {
      const { width, height } = element.getBoundingClientRect();
      return { name: element.textContent?.trim(), width, height };
    }),
  );
  expect(sizes.length).toBeGreaterThan(0);
  for (const { name, width, height } of sizes) {
    expect(
      Math.min(width, height),
      `${name} target size`,
    ).toBeGreaterThanOrEqual(24);
  }
});

test('main navigation identifies the current page or blog section', async ({
  page,
}) => {
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Main navigation' });
  const activeLink = nav.locator('a[aria-current]');
  await expect(activeLink).toHaveCount(0);

  for (const [label, path] of [
    ['About', '/about'],
    ['Works', '/works'],
    ['Contact', '/contact'],
    ['Articles', '/blog'],
  ]) {
    await nav.getByRole('link', { name: label, exact: true }).click();
    await expect(page).toHaveURL(path);
    await expect(activeLink).toHaveAttribute('href', path);
    await expect(activeLink).toHaveAttribute('aria-current', 'page');
  }

  for (const path of [
    '/blog/' + layoutFixture,
    '/blog/tags',
    '/blog/tags/git',
  ]) {
    await page.goto(path);
    await expect(activeLink).toHaveAttribute('href', '/blog');
    await expect(activeLink).toHaveAttribute('aria-current', 'location');
  }
});

test('theme persists across navigation and reload', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  const theme = page.getByRole('button', { name: 'Dark mode' });
  await expect(theme).toHaveAttribute('aria-pressed', 'true');
  await theme.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(theme).toHaveAttribute('aria-pressed', 'false');
  await page.getByRole('link', { name: 'Contact', exact: true }).click();
  await expect(page).toHaveURL('/contact');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(theme).toHaveAttribute('aria-pressed', 'false');
  await theme.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('theme switch remains distinguishable with forced colors and reduced motion', async ({
  page,
}) => {
  await page.emulateMedia({
    forcedColors: 'active',
    reducedMotion: 'reduce',
    colorScheme: 'dark',
  });
  await page.goto('/');
  const theme = page.getByRole('button', { name: 'Dark mode' });

  for (const dark of [true, false]) {
    await expect(theme).toHaveAttribute('aria-pressed', String(dark));
    const styles = await theme.evaluate((button) => {
      const thumb = getComputedStyle(button, '::before');
      const dark = button.getAttribute('aria-pressed') === 'true';
      const icon = button.querySelectorAll('svg')[dark ? 1 : 0];
      return {
        thumbAdjustment: thumb.forcedColorAdjust,
        thumbColor: thumb.backgroundColor,
        iconAdjustment: getComputedStyle(icon).forcedColorAdjust,
        iconColor: getComputedStyle(icon).color,
        transitionDuration: thumb.transitionDuration,
      };
    });
    expect(styles.thumbAdjustment).toBe('none');
    expect(styles.iconAdjustment).toBe('none');
    expect(styles.thumbColor).not.toBe('rgba(0, 0, 0, 0)');
    expect(styles.iconColor).not.toBe(styles.thumbColor);
    expect(styles.transitionDuration).toBe('0s');
    await theme.focus();
    await page.keyboard.press('Space');
  }
});

test('articles link to the author, headings, and tag archives', async ({
  page,
}) => {
  const post = posts.find(({ slug }) => slug === layoutFixture);
  if (!post) throw new Error(`Missing fixture article ${layoutFixture}`);
  const [firstTag] = post.tags;
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/blog/' + post.slug);

  const article = page.getByRole('article');
  await expect(
    article.getByRole('link', { name: 'gbgabiola' }),
  ).toHaveAttribute('href', '/about');
  await expect(
    article.getByRole('link', { name: 'All articles', exact: false }),
  ).toHaveAttribute('href', '/blog');

  const breadcrumb = article.getByRole('navigation', { name: 'Breadcrumb' });
  await expect(breadcrumb.getByRole('link')).toHaveText(['Home', 'Articles']);
  await expect(breadcrumb.getByRole('link', { name: 'Home' })).toHaveAttribute(
    'href',
    '/',
  );
  await expect(
    breadcrumb.getByRole('link', { name: 'Articles' }),
  ).toHaveAttribute('href', '/blog');
  const sidebar = article.getByRole('complementary', {
    name: 'Article navigation',
  });
  const contents = sidebar.getByRole('navigation', { name: 'In this article' });
  const sectionLinks = contents.getByRole('link');
  const headings = article.locator('.article-body h2');
  const opening = headings.first();
  await expect(sidebar).toBeHidden();
  await expect(opening).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);

  await page.setViewportSize({ width: 1280, height: 540 });
  await expect(contents).toBeVisible();
  await expect(contents.getByRole('list').first()).toHaveCSS(
    'list-style-type',
    'none',
  );
  const openingId = await opening.getAttribute('id');
  expect(openingId).toMatch(/^post-/);
  await expect(sectionLinks.first()).toHaveText(
    (await opening.innerText()).trim(),
  );
  await expect(sectionLinks.first()).toHaveAttribute('href', `#${openingId}`);
  const backLink = sidebar.getByRole('link', {
    name: 'All articles',
    exact: false,
  });
  const title = article.getByRole('heading', { level: 1 });
  await expect(title).toHaveText(post.title);
  const repeatedTitle = sidebar.getByText(post.title, { exact: true });
  await expect(backLink).toHaveAttribute('href', '/blog');

  const [
    desktopSidebar,
    desktopOpening,
    desktopTitle,
    desktopBack,
    desktopRepeated,
    desktopContents,
  ] = await Promise.all(
    [sidebar, opening, title, backLink, repeatedTitle, contents].map((part) =>
      part.boundingBox(),
    ),
  );
  if (
    !desktopSidebar ||
    !desktopOpening ||
    !desktopTitle ||
    !desktopBack ||
    !desktopRepeated ||
    !desktopContents
  ) {
    throw new Error('Article layout is missing');
  }
  expect(desktopSidebar.x).toBeGreaterThan(
    desktopOpening.x + desktopOpening.width,
  );
  expect(desktopSidebar.y).toBeLessThan(desktopTitle.y);
  expect(desktopBack.y).toBeLessThan(desktopRepeated.y);
  expect(desktopRepeated.y).toBeLessThan(desktopContents.y);

  const stickyTop = await sidebar.evaluate((element) =>
    Number.parseFloat(getComputedStyle(element).top),
  );
  await page.evaluate(
    ({ start, offset }) => window.scrollTo(0, start - offset + 72),
    {
      start: desktopSidebar.y,
      offset: stickyTop,
    },
  );
  await expect
    .poll(async () => (await sidebar.boundingBox())?.y)
    .toBeCloseTo(stickyTop, 0);

  expect(await sectionLinks.count()).toBeGreaterThanOrEqual(3);
  const target = sectionLinks.nth(2);
  const targetHash = await target.getAttribute('href');
  if (!targetHash) throw new Error('Section link has no fragment');
  await target.click();
  await expect(page).toHaveURL(new RegExp(`${targetHash}$`));
  await expect(article.locator(targetHash)).toHaveText(
    (await target.innerText()).trim(),
  );

  await article
    .locator('header')
    .getByRole('link', { name: blogTags[firstTag], exact: true })
    .click();
  await expect(page).toHaveURL(`/blog/tags/${firstTag}`);
  await expect(
    page.getByRole('heading', {
      name: `Articles tagged ${blogTags[firstTag]}`,
    }),
  ).toBeVisible();
  await expect(
    page.getByRole('link', { name: post.title, exact: true }),
  ).toHaveAttribute('href', `/blog/${post.slug}`);
  const tagTrail = page.getByRole('navigation', { name: 'Breadcrumb' });
  await expect(tagTrail.getByRole('link')).toHaveText([
    'Home',
    'Articles',
    'Tags',
  ]);
  await expect(tagTrail.locator('[aria-current="page"]')).toHaveText(
    blogTags[firstTag],
  );
  await tagTrail.getByRole('link', { name: 'Tags' }).click();
  await expect(page).toHaveURL('/blog/tags');
  await expect(
    page
      .getByRole('navigation', { name: 'Breadcrumb' })
      .locator('[aria-current="page"]'),
  ).toHaveText('Tags');
  for (const tag of post.tags) {
    await expect(
      page.getByRole('link', { name: blogTags[tag], exact: true }),
    ).toHaveAttribute('href', `/blog/tags/${tag}`);
  }
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`portfolio routes pass automated accessibility checks in the ${colorScheme} theme`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme });
    for (const path of [
      '/',
      '/about',
      '/works',
      '/contact',
      '/blog',
      '/blog/tags',
      '/blog/' + layoutFixture,
    ]) {
      await page.goto(path);
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze();
      expect(results.violations, path).toEqual([]);
    }
  });
}

test('theme follows system changes until overridden', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.getByRole('button', { name: 'Dark mode' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});

test('featured projects use three, two, and one columns as the viewport narrows', async ({
  page,
}) => {
  await page.goto('/works');
  const cards = page.getByRole('main').getByRole('article');
  await expect(cards).toHaveCount(3);

  for (const [width, columns] of [
    [1440, 3],
    [768, 2],
    [390, 1],
  ]) {
    await page.setViewportSize({ width, height: 900 });
    const boxes = await cards.evaluateAll((elements) =>
      elements.map((element) => {
        const { x, y } = element.getBoundingClientRect();
        return { x, y };
      }),
    );
    for (let index = 1; index < boxes.length; index++) {
      if (index < columns) {
        expect(boxes[index].y).toBeCloseTo(boxes[0].y);
        expect(boxes[index].x).toBeGreaterThan(boxes[index - 1].x);
      } else {
        expect(boxes[index].y).toBeGreaterThan(boxes[index - columns].y);
      }
    }
  }
});
