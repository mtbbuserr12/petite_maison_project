import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('la page de production s’affiche en français sans débordement', async ({ page }, testInfo) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('response', (response) => {
    if (!response.ok()) errors.push(String(response.status()));
  });
  const response = await page.goto('/');
  expect(response?.status()).toBe(200);
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
  const title = 'La Petite Maison de l’Épouvante';
  await expect(page).toHaveTitle(title);
  await expect(
    page.getByRole('main').getByRole('heading', { level: 1, name: title }),
  ).toBeVisible();
  await expect(page.getByText('Dons & échanges')).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
  await page.screenshot({ path: testInfo.outputPath('home.png'), fullPage: true });
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map(({ id, help }) => ({ id, help }))).toEqual([]);
  expect(errors).toEqual([]);
});
