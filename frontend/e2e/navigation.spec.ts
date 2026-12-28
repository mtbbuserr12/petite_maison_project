import { test, expect, type Page, type TestInfo } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

async function checkPage(page: Page, info: TestInfo, name: string) {
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
  await page.screenshot({ path: info.outputPath(name + '.png'), fullPage: true });
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map(({ id, help }) => ({ id, help }))).toEqual([]);
}

test('le clavier permet de passer le menu ou de le parcourir', async ({ page }, info) => {
  await page.route('**/api/listings?*', (route) => route.fulfill({ json: [] }));
  await page.goto('/');
  const press = (key: string) => page.keyboard.press(key);
  const nav = page.getByRole('navigation');
  const menu = page.getByRole('button', { name: 'Menu' });
  const main = page.getByRole('main');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await press('Tab');
  await expect(page.getByRole('link', { name: 'Aller au contenu' })).toBeFocused();
  await press('Enter');
  await expect(main).toBeFocused();
  await press('Shift+Tab');
  if (info.project.name !== 'desktop') {
    await expect(menu).toBeFocused();
    await expect(nav).toBeHidden();
    await press('Enter');
    await expect(nav).toBeVisible();
    await checkPage(page, info, 'menu');
    await press('Tab');
    await expect(nav.getByText('Accueil')).toBeFocused();
    await press('Escape');
    await expect(menu).toBeFocused();
    await expect(nav).toBeHidden();
    await press('Space');
    await expect(nav).toBeVisible();
    await press('Tab');
    await expect(nav.getByText('Accueil')).toBeFocused();
    await press('Tab');
  } else {
    await expect(menu).toBeHidden();
    await expect(nav.getByRole('button', { name: 'Connexion' })).toBeFocused();
    await press('Shift+Tab');
    await press('Shift+Tab');
  }
  await expect(nav.getByText('Annonces')).toBeFocused();
  await press('Enter');
  await expect(page).toHaveURL('/annonces');
  await expect(main).toBeFocused();
  if (info.project.name !== 'desktop') await expect(nav).toBeHidden();
  await expect(page.locator('nav [aria-current="page"]')).toHaveText('Annonces');
});

test('accueil, annonces, guide, historique et adresse inconnue', async ({ page }, info) => {
  await page.route('**/api/listings?*', (route) => route.fulfill({ json: [] }));
  await page.goto('/');
  await page.getByRole('link', { name: 'Découvrir les annonces' }).click();
  await expect(page.getByRole('heading', { name: 'Annonces' })).toBeVisible();
  await checkPage(page, info, 'listings');
  await page.getByText('Lire le guide des échanges').click();
  await expect(page).toHaveURL('/guide');
  await expect(page.getByRole('heading', { name: 'Guide des échanges' })).toBeVisible();
  await page.getByText('Comment décrire mon objet').click();
  await expect(page.getByText('Commencez par le nom', { exact: false })).toBeVisible();
  await checkPage(page, info, 'guide');
  await page.getByText('Découvrir les annonces').click();
  await expect(page).toHaveURL('/annonces');
  await expect(page.getByRole('banner')).toBeInViewport();
  await page.goBack();
  await expect(page).toHaveURL('/guide');
  await page.goBack();
  await expect(page).toHaveURL('/annonces');
  await page
    .getByRole('banner')
    .getByLabel(/La Petite Maison/)
    .click();
  await page.getByText('Comment ça marche').click();
  await expect(page).toHaveURL('/guide');
  await page.goto('/adresse/inconnue');
  await expect(page.getByRole('heading', { name: 'Page introuvable' })).toBeVisible();
  await checkPage(page, info, 'not-found');
  await page.getByText('Retour à l’accueil').click();
  await expect(page).toHaveURL('/');
});
