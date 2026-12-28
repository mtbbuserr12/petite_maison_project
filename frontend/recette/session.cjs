'use strict';
// Parcours local réservé aux comptes fictifs de l’instance de recette.
const fs = require('node:fs');
const path = require('node:path');
const { chromium, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;
const { start } = require('../../scripts/community.cjs');
const baseURL = 'http://127.0.0.1:4200';
const issuer = 'http://127.0.0.1:18082/realms/pme';
const endpoint = issuer + '/protocol/openid-connect/';
const apiURL = baseURL + '/api/listings/mine';
const output = path.join(__dirname, '../../.local/auth-recette');
let stage = 'démarrage';

async function publish(page, access) {
  stage = 'publication';
  await page.getByRole('link', { name: 'Publier une annonce' }).click();
  const title = 'Le cabinet des ombres';
  await page.getByLabel('Titre (obligatoire)').fill('   ');
  await page.getByRole('button', { name: 'Publier' }).click();
  await expect(page.getByRole('alert')).toContainText('titre');
  await page.getByLabel('Titre (obligatoire)').fill(title);
  await page.getByLabel('Échange', { exact: true }).check();
  await page
    .locator('textarea')
    .fill('Roman illustré en bon état, à échanger contre un recueil de nouvelles.');
  await page.screenshot({ path: path.join(output, 'form.png'), fullPage: true });
  const audit = await new AxeBuilder({ page }).analyze();
  if (audit.violations.length) {
    console.log(audit.violations.map((v) => v.id));
    throw Error();
  }
  const posted = page.waitForResponse(
    (r) => r.request().method() === 'POST' && r.url() === baseURL + '/api/listings',
  );
  await page.getByRole('button', { name: 'Publier' }).click();
  const result = await posted;
  if (result.status() !== 201) throw Error();
  const item = await result.json();
  if (item.title !== title || item.type !== 'ECHANGE' || !/^[a-f0-9-]{36}$/.test(item.id))
    throw Error();
  await expect(page.getByRole('status')).toContainText('publiée');
  await page.screenshot({ path: path.join(output, 'published.png'), fullPage: true });
  await page.getByText('Toutes les annonces').click();
  await expect(page.locator('a[href="/annonces/' + item.id + '"]')).toBeVisible();
  console.log('Publication 201, confirmation et visibilité vérifiées.');
  // Retirer seulement la donnée fictive créée par ce scénario.
  stage='retrait de la donnée de recette';
  const cleanup = await fetch(baseURL + '/api/listings/' + item.id, {
    method: 'DELETE',
    redirect: 'error',
    headers: { Authorization: 'Bearer ' + access },
  });
  if (cleanup.status !== 204) throw Error();
  console.log('Annonce de recette retirée, HTTP 204.');
  await page.getByRole('link', { name: 'Ma session' }).click();
}

async function verify(browser, role) {
  const name = 'pme-demo-' + role;
  const member = role === 'membre';
  const context = await browser.newContext({
    baseURL,
    locale: 'fr-FR',
    viewport: member ? { width: 1440, height: 900 } : { width: 390, height: 844 },
  });
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  const openLogin = async () => {
    if (!member) await page.getByRole('button', { name: 'Menu' }).click();
    await page.getByRole('button', { name: 'Connexion' }).click();
    await page.locator('#username').waitFor();
    const url = new URL(page.url());
    if (
      url.origin + url.pathname !== endpoint + 'auth' ||
      url.searchParams.get('code_challenge_method') !== 'S256' ||
      url.searchParams.get('redirect_uri') !== baseURL + '/session'
    )
      throw Error();
  };
  stage = 'départ OIDC ' + role;
  await page.goto('/');
  await openLogin();
  if (member) {
    await expect(page.locator('html')).toHaveAttribute('lang', /^fr/);
    await page.screenshot({ path: path.join(output, 'login.png'), fullPage: true });
    stage = 'refus des identifiants fictifs invalides';
    await page.locator('#username').fill(name);
    await page.locator('#password').fill('valeur-invalide-de-recette');
    await page.locator('#kc-login').click();
    await page
      .locator('[aria-invalid="true"], [role="alert"], #input-error, .pf-v5-c-alert')
      .first()
      .waitFor();
    await expect(page.locator('#password')).toBeVisible();
    if (!page.url().startsWith(issuer + '/login-actions/')) throw Error();
    console.log('Identifiants invalides refusés.');
  }
  stage = 'authentification ' + role;
  const action = await page.locator('form#kc-form-login').getAttribute('action');
  if (!action?.startsWith(issuer + '/login-actions/')) throw Error();
  await page.locator('#username').fill(name);
  await page
    .locator('#password')
    .fill(fs.readFileSync(path.join(output, name + '.txt'), 'utf8').trim());
  const exchange = page.waitForResponse(
    (r) => r.url() === endpoint + 'token' && r.request().method() === 'POST',
  );
  await page.locator('#kc-login').click();
  const response = await exchange;
  if (!response.ok()) throw Error();
  const badge = page.getByText(member ? 'Membre' : 'Modérateur', { exact: true });
  await expect(badge).toBeVisible();
  await expect(page).toHaveURL('/session');
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(output, role + '.png'), fullPage: true });
  stage = 'accessibilité ' + role;
  const audit = await new AxeBuilder({ page }).analyze();
  if (audit.violations.length) {
    console.error(audit.violations.map((v) => v.id));
    throw Error();
  }
  stage = 'autorisation Spring ' + role;
  // Transfert en mémoire vers la seule API de recette. Aucun corps de réponse journalisé.
  const result = await fetch(apiURL, {
    redirect: 'error',
    headers: {
      Authorization: 'Bearer ' + (await response.json()).access_token,
    },
  });
  console.log('Session ' + role + ', GET mine, HTTP ' + result.status);
  if (result.status !== (member ? 200 : 403)) throw Error();
  if (member) {
    stage = 'restauration de session';
    await page.getByRole('link', { name: 'Guide des échanges' }).click();
    await expect(page).toHaveURL('/guide');
    await page.reload();
    await page.getByRole('link', { name: 'Ma session' }).waitFor();
    await expect(page).toHaveURL('/guide');
    await page.getByRole('link', { name: 'Ma session' }).click();
    await expect(badge).toBeVisible();
    console.log('Session restaurée après rechargement.');
    stage = 'renouvellement';
    const refreshed = await page.waitForResponse(
      (r) => r.url() === endpoint + 'token' && r.request().method() === 'POST',
      { timeout: 75000 },
    );
    if (!refreshed.ok()) throw Error();
    await expect(badge).toBeVisible();
    console.log('Renouvellement accepté.');
    await publish(page, (await refreshed.json()).access_token);
  }
  stage = 'déconnexion ' + role;
  await page.getByRole('button', { name: 'Se déconnecter' }).click();
  await expect(page).toHaveURL('/');
  await openLogin();
  console.log('Déconnexion confirmée, retour au formulaire.');
  await context.close();
}

async function run() {
  const config = await (await fetch(baseURL + '/config.json')).json();
  if (config['auth-server-url'] + '/realms/' + config.realm !== issuer) throw Error();
  process.env.COMMUNITY_ISSUER = issuer;
  const api = start(18083);
  api.stdout.resume();
  let browser;
  try {
    stage = 'API locale de recette';
    for (let i = 0; i < 60; i++) {
      if (api.exitCode !== null) throw Error();
      const res = await fetch('http://127.0.0.1:18083/api/listings/mine', {
        redirect: 'error',
      }).catch(() => null);
      if (res?.status === 401) break;
      if (i === 59) throw Error();
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
    if ((await fetch(apiURL, { redirect: 'error' })).status !== 401) throw Error();
    console.log('Accès sans jeton refusé, HTTP 401.');
    browser = await chromium.launch({
      channel: process.platform === 'win32' ? 'msedge' : undefined,
    });
    for (const role of ['moderateur', 'membre']) await verify(browser, role);
  } finally {
    api.kill();
    await browser?.close();
  }
}

// Ne jamais exposer les URL de retour, les valeurs saisies ou les réponses OIDC en cas d’échec.
run().catch((error) => {
  console.error('Étape à vérifier, ' + stage + ' (' + error.name + ')');
  process.exitCode = 1;
});
