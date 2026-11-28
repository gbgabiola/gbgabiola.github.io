import { expect, test } from '@playwright/test';

test.use({ javaScriptEnabled: false });

test('keyboard users can skip the header and open the Works page', async ({
  page,
}) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(
    page.getByRole('link', { name: 'Skip to content' }),
  ).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/#main');
  await page.keyboard.press('Tab');
  await expect(
    page.getByRole('link', { name: 'Open to part-time work' }),
  ).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'View work' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/works');
});
