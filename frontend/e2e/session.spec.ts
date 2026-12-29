import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('la page de session est protégée et la connexion utilise PKCE', async ({ page }, info) => {
  await page.goto('/session');
  await expect(page).toHaveURL('/');
  await expect(page.getByRole('alert')).toContainText('Connectez-vous');
  if (info.project.name !== 'desktop') await page.getByRole('button', { name: 'Menu' }).click();
  const button = page.getByRole('button', { name: 'Connexion' });
  await expect(button).toBeEnabled();
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map((v) => v.id)).toEqual([]);
  const endpoint = 'http://127.0.0.1:18081/realms/pme/protocol/openid-connect/auth';
  // La CI intercepte uniquement le départ vers Keycloak, sans serveur d’identité externe.
  await page.route(endpoint + '?*', (route) => route.fulfill({ status: 200, body: 'Départ OIDC' }));
  const outgoing = page.waitForRequest((request) => request.url().startsWith(endpoint + '?'));
  await button.click();
  const params = new URL((await outgoing).url()).searchParams;
  expect(params.get('client_id')).toBe('pme-angular');
  expect(params.get('response_type')).toBe('code');
  expect(params.get('redirect_uri')).toBe('http://127.0.0.1:4329/session');
  expect(params.get('code_challenge_method')).toBe('S256');
  for (const key of ['code_challenge', 'state', 'nonce']) expect(params.has(key)).toBe(true);
  for (const key of ['code_verifier', 'client_secret', 'access_token'])
    expect(params.has(key)).toBe(false);
});

test('un retour non sollicité ne crée aucune session', async ({ page }) => {
  const calls: string[] = [];
  page.on('request', (req) => {
    if (req.url().includes('/openid-connect/token')) calls.push(req.method());
  });
  await page.goto('/session#state=inconnu&code=fictif');
  await expect(page).toHaveURL('/');
  await expect(page.getByRole('alert')).toBeVisible();
  expect(calls).toEqual([]);
});

test('la publication exige une connexion', async ({ page }) => {
  await page.goto('/publier');
  await expect(page).toHaveURL('/');
  await expect(page.getByRole('alert')).toContainText('Connectez-vous');
  await expect(page.locator('form')).toHaveCount(0);
});

test('les annonces personnelles exigent une connexion', async ({ page }) => {
  await page.goto('/mes-annonces');
  await expect(page).toHaveURL('/');
  await expect(page.getByRole('alert')).toContainText('Connectez-vous');
});

test('la file de modération reste privée avant la connexion', async ({ page }) => {
  const calls: string[] = [];
  page.on('request', (req) => {
    if (new URL(req.url()).pathname.startsWith('/api/reports')) calls.push(req.method());
  });
  await page.goto('/moderation');
  await expect(page).toHaveURL('/');
  await expect(page.getByRole('alert')).toContainText('Connectez-vous');
  await expect(page.locator('[data-report]')).toHaveCount(0);
  expect(calls).toEqual([]);
});
