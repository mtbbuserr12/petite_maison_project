'use strict';
// Cette recette ne publie ni les réponses d’identité ni les identifiants des comptes.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { launch } = require('./browser.cjs');
const origin = 'https://localhost:18443';
const endpoint = origin + '/realms/pme/protocol/openid-connect/';
const output = path.join(__dirname, '../../.local/auth-recette');
let stage = 'démarrage';

async function login(browser, role) {
  stage = 'connexion ' + role;
  const context = await browser.newContext({ baseURL: origin, locale: 'fr-FR' });
  const page = await context.newPage();
  await page.goto('/');
  await page.getByRole('button', { name: 'Connexion' }).click();
  const action = await page.locator('form#kc-form-login').getAttribute('action');
  if (!action?.startsWith(origin + '/realms/pme/login-actions/')) throw Error();
  const user = 'pme-demo-' + role;
  await page.locator('#username').fill(user);
  await page
    .locator('#password')
    .fill(fs.readFileSync(path.join(output, user + '.txt'), 'utf8').trim());
  const exchange = page.waitForResponse(
    (r) => r.url() === endpoint + 'token' && r.request().method() === 'POST',
  );
  await page.locator('#kc-login').click();
  const token = (await (await exchange).json()).access_token;
  await page.waitForURL('/session');
  return { page, token };
}

async function request(actor, method, route, expected, body) {
  stage = method + ' ' + route.split('/').slice(0, 3).join('/');
  const headers = { 'Content-Type': 'application/json' };
  if (actor) headers.Authorization = 'Bearer ' + actor.token;
  const response = await fetch(origin + route, {
    method,
    headers,
    body: JSON.stringify(body),
    redirect: 'error',
  });
  console.log(stage, response.status);
  assert.equal(response.status, expected);
  return expected === 204 ? null : response.json().catch(() => null);
}

async function verifyOutage(mod, decision) {
  const { execFileSync } = require('node:child_process');
  const container = 'pme-moderation-community-1';
  const docker = (...args) => execFileSync('docker', args, { encoding: 'utf8' }).trim();
  if (docker('inspect', '--format', '{{.State.Status}}', container) !== 'running') throw Error();
  docker('pause', container);
  try {
    const start = Date.now();
    const failed = await request(mod, 'PUT', decision, 503, { action: 'HIDE' });
    assert.equal(failed.status, 'HIDE_FAILED');
    const duration = Date.now() - start;
    console.log('Masquage non confirmé, délai en ms', duration);
    assert.ok(duration < 15000);
    const report = await request(mod, 'GET', decision.replace('/decision', ''), 200);
    assert.equal(report.status, 'HIDE_FAILED');
  } finally {
    docker('unpause', container);
  }
}

async function run() {
  const browser = await launch(true);
  try {
    const owner = await login(browser, 'membre');
    const other = await login(browser, 'autre');
    const mod = await login(browser, 'moderateur');
    const item = await request(owner, 'POST', '/api/listings', 201, {
      title: 'La maison aux miroirs',
      type: 'DON',
    });
    const listing = '/api/listings/' + item.id;
    try {
      const reports = '/api/reports';
      const body = { listingId: item.id, reason: 'Objet sans rapport avec le catalogue' };
      await request(null, 'GET', '/internal/listings/' + item.id, 404);
      await request(null, 'POST', reports, 401, body);
      await request(owner, 'POST', reports, 403, body);
      await request(other, 'POST', reports, 404, {
        ...body,
        listingId: require('node:crypto').randomUUID(),
      });
      const report = await request(other, 'POST', reports, 201, body);
      assert.equal(report.status, 'PENDING');
      await request(other, 'POST', reports, 409, body);
      await request(other, 'GET', reports, 403);
      const detail = await request(mod, 'GET', reports + '/' + report.id, 200);
      assert.equal(detail.listingId, item.id);
      const closed = await request(mod, 'PUT', reports + '/' + report.id + '/decision', 200, {
        action: 'DISMISS',
      });
      assert.equal(closed.status, 'DISMISSED');
      await request(null, 'GET', listing, 200);
      const target = await request(owner, 'POST', '/api/listings', 201, {
        title: 'Le sous-sol interdit',
        type: 'ECHANGE',
      });
      const targetPath = '/api/listings/' + target.id;
      const second = await request(other, 'POST', reports, 201, { ...body, listingId: target.id });
      const decision = reports + '/' + second.id + '/decision';
      await request(owner, 'PUT', decision, 403, { action: 'HIDE' });
      if (process.argv.includes('--incident')) await verifyOutage(mod, decision);
      const hidden = await request(mod, 'PUT', decision, 200, { action: 'HIDE' });
      assert.equal(hidden.status, 'HIDDEN');
      await request(mod, 'PUT', decision, 200, { action: 'HIDE' });
      await request(null, 'GET', targetPath, 404);
      const catalogue = await request(null, 'GET', '/api/listings', 200);
      assert.ok(!catalogue.some((entry) => entry.id === target.id));
      assert.ok(catalogue.some((entry) => entry.id === item.id));
      await request(null, 'GET', listing, 200);
      console.log('Masquage confirmé et autre annonce accessible.');
    } finally {
      const failure = stage;
      await request(owner, 'DELETE', listing, 204);
      stage = failure;
    }
    console.log('Contrôles des deux services réussis.');
  } finally {
    await browser.close();
  }
}

module.exports = { login, request };
if (require.main === module)
  run().catch((error) => {
    console.error('Étape à vérifier', stage, error.name);
    process.exitCode = 1;
  });
