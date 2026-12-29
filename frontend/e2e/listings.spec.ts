import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const items = [
  'Le grimoire des brumes',
  'Jeu de cartes fantastiques',
  'Figurine de gargouille',
  'Carnet de curiosités',
  'Collection de fanzines',
  'Les mystères du grenier',
].map((title, i) => ({
  title,
  id: '12345678-0000-0000-0000-123456789ab' + i,
  type: i % 2 ? 'ECHANGE' : 'DON',
  status: 'PUBLISHED',
  description:
    i === 0
      ? 'Un roman illustré à découvrir à la lueur des bougies.'
      : i === 1
        ? 'Je cherche un jeu de société en échange de ces cartes.'
        : null,
  createdAt: '2026-12-17T12:30:00Z',
}));
test('liste publique paginée, détail et retour', async ({ page }, info) => {
  const headers: string[] = [];
  await page.route('**/api/listings**', (route) => {
    const req = route.request();
    if (req.headers()['authorization']) headers.push('présent');
    const url = new URL(req.url());
    return route.fulfill({
      json: url.pathname.endsWith('/listings')
        ? url.searchParams.get('page') === '0'
          ? items
          : []
        : items[0],
    });
  });
  await page.goto('/annonces');
  await expect(page.getByRole('article')).toHaveCount(6);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: info.outputPath('catalogue.png'), fullPage: true });
  expect((await new AxeBuilder({ page }).analyze()).violations.map((v) => v.id)).toEqual([]);
  await page.getByText('Suivante').click();
  await expect(page.getByRole('status')).toContainText('Aucune autre');
  await page.getByText('Précédente').click();
  await page.getByRole('link', { name: /Voir l’annonce Le grimoire/ }).click();
  await expect(page.getByRole('heading', { name: items[0].title })).toBeVisible();
  await expect(page.getByRole('button', { name: /^(Modifier|Retirer)$/ })).toHaveCount(0);
  await expect(page.getByText('Signaler cette annonce')).toHaveCount(0);
  await page.screenshot({ path: info.outputPath('detail.png'), fullPage: true });
  await page.getByText('Retour aux annonces').click();
  await expect(page.getByRole('article')).toHaveCount(6);
  expect(headers).toEqual([]);
});
test('chargement, indisponibilité, liste vide et détail retiré', async ({ page }) => {
  let ready!: () => void;
  const wait = new Promise<void>((resolve) => (ready = resolve));
  await page.route('**/api/listings?*', async (route) => {
    await wait;
    await route.fulfill({ status: 503 });
  });
  await page.goto('/annonces');
  await expect(page.getByRole('status')).toContainText('Chargement');
  ready();
  await expect(page.getByRole('alert')).toContainText('indisponible');
  await page.route('**/api/listings?*', (route) => route.fulfill({ json: [] }));
  await page.getByText('Réessayer').click();
  await expect(page.getByRole('status')).toContainText('Aucune annonce');
  await page.route('**/api/listings/*', (route) => route.fulfill({ status: 404 }));
  await page.goto('/annonces/' + items[0].id);
  await expect(page.getByRole('alert')).toContainText('introuvable');
});

test('réessayer au clavier puis ouvrir la fiche sans débordement', async ({ page }) => {
  let failed = false;
  await page.route('**/api/listings**', (route) => {
    if (!failed) {
      failed = true;
      return route.fulfill({ status: 503 });
    }
    const detail = route.request().url().endsWith(items[0].id);
    return route.fulfill({ json: detail ? items[0] : [items[0]] });
  });
  await page.goto('/annonces');
  const retry = page.getByRole('button', { name: 'Réessayer' });
  await expect(page.getByRole('alert')).toBeVisible();
  await retry.focus();
  await page.keyboard.press('Enter');
  const link = page.getByRole('link', { name: /Voir l’annonce Le grimoire/ });
  await link.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: items[0].title })).toBeVisible();
  await expect(page.getByText(items[0].description!)).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const audit = await new AxeBuilder({ page }).analyze();
  expect(audit.violations.map((v) => v.id)).toEqual([]);
  expect(audit.passes.some((r) => r.id === 'color-contrast')).toBe(true);
});
