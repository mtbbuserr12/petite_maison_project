'use strict';
const { accounts } = require('../../scripts/recipe-target.cjs');
const { expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;
const { launch } = require('./browser.cjs');
const { login, request, withoutCommunity } = require('./reports.cjs');
const path = require('node:path');
let stage = 'connexion';

async function audit(page, name) {
  await page.evaluate(() => document.fonts.ready);
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    .toBe(true);
  stage = 'axe ' + name;
  const result = await new AxeBuilder({ page }).analyze();
  console.log(
    name,
    'violations axe',
    result.violations.map((v) => v.id),
  );
  expect(result.violations).toHaveLength(0);
  expect(result.passes.some((rule) => rule.id === 'color-contrast')).toBe(true);
  await page.screenshot({
    path: path.join(accounts, name + '.png'),
    fullPage: true,
  });
}

async function run() {
  const browser = await launch(true);
  try {
    const owner = await login(browser, 'membre');
    const { page: member } = await login(browser, 'autre');
    const { page: moderator } = await login(browser, 'moderateur');
    await member.setViewportSize({ width: 390, height: 844 });
    const title = 'Les mystères du vieux manoir';
    const item = await request(owner, 'POST', '/api/listings', 201, {
      title,
      type: 'ECHANGE',
      description: 'Lot de trois nouvelles fantastiques à échanger contre un livre illustré.',
    });
    const url = '/annonces/' + item.id;
    const reason = 'Le texte de cette annonce semble sans rapport avec l’objet proposé.';
    async function submit() {
      stage = 'signalement mobile';
      await member.goto(url);
      stage = 'ouverture du formulaire';
      await member.getByText('Signaler cette annonce').click();
      const send = member.getByRole('button', { name: 'Envoyer le signalement' });
      stage = 'validation à vide';
      await send.click();
      await expect(member.getByRole('alert')).toContainText('motif');
      stage = 'saisie';
      await member.getByRole('textbox', { name: /Motif du signalement/ }).fill(reason);
      stage = 'audit du signalement';
      await audit(member, 'report');
      stage = 'envoi du motif';
      const posted = member.waitForResponse(
        (r) => r.url().endsWith('/api/reports') && r.request().method() === 'POST',
      );
      await send.click();
      const response = await posted;
      expect(response.status()).toBe(201);
      stage = 'accusé de réception';
      await expect(member.getByRole('status')).toContainText('Signalement envoyé');
      const { id } = await response.json();
      return moderator.locator('[data-report="' + id + '"]');
    }
    const first = await submit();
    stage = 'accès à la file';
    const queue = moderator.waitForResponse((r) => r.url().includes('/api/reports?'));
    await moderator.getByRole('link', { name: 'File de modération' }).click();
    stage = 'chargement de la file';
    const response = await queue;
    expect(response.status()).toBe(200);
    stage = 'lecture du motif';
    await expect(first).toContainText(reason, { timeout: 15000 });
    stage = 'affichage de la file';
    await audit(moderator, 'queue');
    stage = 'navigation vers le détail';
    await first.getByRole('link', { name: 'Voir l’annonce' }).click();
    await expect(moderator.getByRole('heading', { name: title })).toBeVisible();
    await moderator.getByText('Retour à la file de modération').click();
    stage = 'classement';
    await first.getByRole('button', { name: 'Classer' }).click();
    await expect(moderator.getByText(/Signalement classé/)).toBeVisible();
    await request(null, 'GET', '/api/listings/' + item.id, 200);
    const second = await submit();
    stage = 'confirmation de masquage';
    await moderator.getByRole('button', { name: 'Actualiser' }).click();
    await moderator.setViewportSize({ width: 768, height: 1024 });
    const hide = second.getByRole('button', { name: 'Masquer' });
    await hide.click();
    const dialog = moderator.getByRole('dialog');
    await expect(dialog.getByRole('button', { name: 'Annuler' })).toBeFocused();
    await moderator.keyboard.press('Escape');
    await expect(hide).toBeFocused();
    await hide.press('Enter');
    await audit(moderator, 'hide');
    const confirm = dialog.getByRole('button', { name: 'Confirmer le masquage' });
    if (process.argv.includes('--incident')) {
      stage = 'échec de masquage et relance';
      await withoutCommunity(async () => {
        await confirm.click();
        await expect(moderator.getByRole('alert')).toContainText('Masquage non confirmé', {
          timeout: 20000,
        });
        await expect(second).toContainText('Échec du masquage');
        await expect(moderator.getByText(/Annonce masquée/)).toHaveCount(0);
      });
      await audit(moderator, 'retry');
      await second.getByRole('button', { name: 'Relancer le masquage' }).click();
      stage = 'confirmation après relance';
    }
    await confirm.click();
    await expect(moderator.getByText(/Annonce masquée/)).toBeVisible();
    stage = 'lecture après masquage';
    await request(null, 'GET', '/api/listings/' + item.id, 404);
    await member.goto(url);
    await expect(member.getByRole('alert')).toContainText('introuvable');
    console.log('Parcours complet de signalement, classement et masquage vérifié.');
  } finally {
    await browser.close();
  }
}

run().catch((error) => {
  console.error(
    'Étape à vérifier',
    stage,
    error.name,
    error.stack?.match(/moderation\.cjs:\d+:\d+/g),
  );
  process.exitCode = 1;
});
