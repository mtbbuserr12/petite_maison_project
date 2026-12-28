'use strict';
// Parcours local réservé aux comptes fictifs de l’instance de recette.
const fs = require('node:fs');
const path = require('node:path');
const { expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;
const { start } = require('../../scripts/community.cjs');
const { launch } = require('./browser.cjs');
const https = process.argv.includes('--https');
const baseURL = https ? 'https://localhost:18443' : 'http://127.0.0.1:4200';
const issuer = https ? baseURL + '/realms/pme' : 'http://127.0.0.1:18082/realms/pme';
const endpoint = issuer + '/protocol/openid-connect/';
const apiURL = baseURL + '/api/listings/mine';
const output = path.join(__dirname, '../../.local/auth-recette');
let stage = 'démarrage';

async function verifyOtherMember(browser, item) {
  stage = 'second membre';
  const context = await browser.newContext({ baseURL, locale: 'fr-FR' });
  try {
    const page = await context.newPage();
    await page.goto('/');
    await page.getByRole('button', { name: 'Connexion' }).click();
    const action = await page.locator('form#kc-form-login').getAttribute('action');
    if (!action?.startsWith(issuer + '/login-actions/')) throw Error();
    await page.locator('#username').fill('pme-demo-autre');
    await page
      .locator('#password')
      .fill(fs.readFileSync(path.join(output, 'pme-demo-autre.txt'), 'utf8').trim());
    const exchange = page.waitForResponse(
      (r) => r.url() === endpoint + 'token' && r.request().method() === 'POST',
    );
    await page.locator('#kc-login').click();
    const { access_token } = await (await exchange).json();
    await expect(page.getByText('Membre', { exact: true })).toBeVisible();
    const headers = { Authorization: 'Bearer ' + access_token, 'Content-Type': 'application/json' };
    const mine = await fetch(apiURL, { headers, redirect: 'error' });
    if (mine.status !== 200 || (await mine.json()).some((entry) => entry.id === item.id))
      throw Error();
    for (const method of ['PUT', 'DELETE']) {
      const response = await fetch(baseURL + '/api/listings/' + item.id, {
        method,
        headers,
        redirect: 'error',
        body: method === 'PUT' ? JSON.stringify({ title: 'Autre titre', type: 'DON' }) : undefined,
      });
      console.log('Autre membre, ' + method + ' HTTP ' + response.status);
      if (response.status !== 403) throw Error();
    }
    await page.getByRole('button', { name: 'Se déconnecter' }).click();
    await expect(page).toHaveURL('/');
  } finally {
    await context.close();
  }
}

async function verifyVisitor(browser, item) {
  stage = 'lecture anonyme en format mobile';
  const context = await browser.newContext({
    baseURL,
    locale: 'fr-FR',
    viewport: { width: 390, height: 844 },
  });
  try {
    const page = await context.newPage();
    await page.goto('/annonces');
    const link = page.locator('a[href="/annonces/' + item.id + '"]');
    await link.press('Enter');
    await expect(page.getByRole('heading', { name: item.title, exact: true })).toBeVisible();
    await expect(page.getByRole('article')).toContainText('Échange');
    await expect(page.getByRole('article')).toContainText(item.description);
    await expect(page.getByRole('button', { name: 'Modifier' })).toHaveCount(0);
    await page.screenshot({ path: path.join(output, 'visitor.png'), fullPage: true });
    await page.getByText('Retour aux annonces').press('Enter');
    await expect(link).toBeVisible();
    console.log('Visiteur mobile, fiche et retour au clavier vérifiés.');
  } finally {
    await context.close();
  }
}

async function verifyInvalidPost(token) {
  stage = 'validation de la publication côté serveur';
  const url = baseURL + '/api/listings';
  for (const status of [401, 400]) {
    const headers = { 'Content-Type': 'application/json' };
    if (status === 400) headers.Authorization = 'Bearer ' + token;
    const response = await fetch(url, {
      method: 'POST',
      headers,
      redirect: 'error',
      body: JSON.stringify({ title: '   ', type: 'DON' }),
    });
    console.log('POST avec titre vide, HTTP ' + response.status);
    if (response.status !== status) throw Error();
  }
}

async function publish(page, browser) {
  stage = 'publication';
  await page.getByRole('link', { name: 'Publier une annonce' }).click();
  const title = 'Le cabinet des ombres';
  await page.getByLabel('Titre (obligatoire)').fill('   ');
  await page.locator('#title').press('Enter');
  await expect(page.getByRole('alert')).toContainText('titre');
  await expect(page.locator('#title')).toHaveAccessibleDescription(/Indiquez un titre/);
  await expect(page.locator('#title')).toHaveAttribute('aria-invalid', 'true');
  await page.screenshot({ path: path.join(output, 'invalid.png'), fullPage: true });
  await page.getByLabel('Titre (obligatoire)').fill(title);
  await page.getByLabel('Don', { exact: true }).press('ArrowRight');
  await expect(page.getByLabel('Échange', { exact: true })).toBeChecked();
  await page.keyboard.press('Tab');
  await expect(page.locator('#title')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.locator('textarea')).toBeFocused();
  await page
    .locator('textarea')
    .fill('Roman illustré en bon état, à échanger contre un recueil de nouvelles.');
  await page.screenshot({ path: path.join(output, 'form.png'), fullPage: true });
  const audit = await new AxeBuilder({ page }).analyze();
  if (audit.violations.length) {
    console.log(audit.violations.map((v) => v.id));
    throw Error();
  }
  if (!audit.passes.some((rule) => rule.id === 'color-contrast')) throw Error();
  console.log('Libellé, erreur de titre, clavier et contraste du formulaire vérifiés.');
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
  await verifyVisitor(browser, item);
  await verifyOtherMember(browser, item);
  stage = 'gestion personnelle';
  await page.getByRole('link', { name: 'Mes annonces' }).click();
  const card = page.locator('[data-listing-id="' + item.id + '"]');
  await card.getByRole('button', { name: 'Modifier' }).click();
  const edited = title + ' — édition illustrée';
  await expect(page.locator('#title')).toHaveValue(title);
  await page.locator('#title').fill(edited);
  stage = 'modification du type';
  await page.getByLabel('Don', { exact: true }).check();
  const updated = page.waitForResponse(
    (r) => r.request().method() === 'PUT' && r.url().endsWith(item.id),
  );
  await page.getByRole('button', { name: 'Enregistrer' }).click();
  stage = 'enregistrement';
  if ((await updated).status() !== 200) throw Error();
  stage = 'titre mis à jour';
  await expect(card.getByRole('heading', { name: edited, exact: true })).toBeVisible();
  await page.screenshot({ path: path.join(output, 'mine.png'), fullPage: true });
  const visible = await fetch(baseURL + '/api/listings/' + item.id);
  if (!visible.ok || (await visible.json()).title !== edited) throw Error();
  console.log('Modification 200 et détail actualisé.');
  stage = 'confirmation du retrait';
  const remove = card.getByRole('button', { name: 'Retirer', exact: true });
  await remove.click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'Annuler' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(remove).toBeFocused();
  await remove.click();
  await page.screenshot({ path: path.join(output, 'withdraw.png'), fullPage: true });
  const auditDialog = await new AxeBuilder({ page }).analyze();
  if (auditDialog.violations.length) {
    console.log(auditDialog.violations.map((v) => v.id));
    throw Error();
  }
  const removed = page.waitForResponse(
    (r) => r.request().method() === 'DELETE' && r.url().endsWith(item.id),
  );
  await dialog.getByRole('button', { name: 'Confirmer le retrait' }).click();
  if ((await removed).status() !== 204) throw Error();
  await expect(card.getByText('Retirée', { exact: true })).toBeVisible();
  if ((await fetch(baseURL + '/api/listings/' + item.id)).status !== 404) throw Error();
  const refreshedList = page.waitForResponse((r) => r.url().startsWith(baseURL + '/api/listings?'));
  await page.getByRole('link', { name: 'Toutes les annonces' }).click();
  if ((await refreshedList).status() !== 200) throw Error();
  await expect(page.getByText('Chargement en cours…')).toHaveCount(0);
  await expect(page.locator('a[href="/annonces/' + item.id + '"]')).toHaveCount(0);
  console.log('Retrait 204, détail 404 et disparition publique.');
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
  page.setDefaultTimeout(30000);
  const openLogin = async () => {
    stage = 'navigation vers le formulaire ' + role;
    if (!member) await page.getByRole('button', { name: 'Menu' }).click();
    await page.getByRole('button', { name: 'Connexion' }).click();
    stage = 'formulaire Keycloak ' + role;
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
  const token = (await response.json()).access_token;
  if (member) await verifyInvalidPost(token);
  const result = await fetch(apiURL, {
    redirect: 'error',
    headers: {
      Authorization: 'Bearer ' + token,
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
    await publish(page, browser);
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
  const api = https ? null : start(18083);
  api?.stdout.resume();
  let browser;
  try {
    stage = 'API locale de recette';
    for (let i = 0; api && i < 60; i++) {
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
    browser = await launch(https);
    for (const role of ['moderateur', 'membre']) await verify(browser, role);
  } finally {
    api?.kill();
    await browser?.close();
  }
}

// Ne jamais exposer les URL de retour, les valeurs saisies ou les réponses OIDC en cas d’échec.
run().catch((error) => {
  console.error('Étape à vérifier, ' + stage + ' (' + error.name + ')');
  process.exitCode = 1;
});
