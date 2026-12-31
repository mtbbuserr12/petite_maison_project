'use strict';
// Lancer avec NODE_EXTRA_CA_CERTS limité au certificat de la recette.
const assert = require('node:assert/strict');
const { origin } = require('./recipe-target.cjs');
const issuer = origin + '/realms/pme';

async function check(path, status, options = {}) {
  const res = await fetch(origin + path, {redirect:'error', signal:AbortSignal.timeout(10000), ...options});
  console.log(options.method || 'GET', path, res.status);
  assert.equal(res.status, status);
  assert.equal(res.headers.has('access-control-allow-origin'), false);
  assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
  return res;
}

async function waitForServices() {
  // Le proxy peut accepter TLS avant la fin des migrations et de l’import du realm.
  const paths = ['/api/listings', '/realms/pme/.well-known/openid-configuration'];
  const deadline = Date.now() + 240000;
  do {
    const responses = await Promise.all(paths.map(path =>
      fetch(origin + path, {redirect:'error', signal:AbortSignal.timeout(10000)})));
    for (const response of responses) await response.body?.cancel();
    if (responses.every(response => response.ok)) {
      const probe = await fetch(origin + '/api/reports', {redirect:'error', signal:AbortSignal.timeout(10000)});
      await probe.body?.cancel();
      if (probe.status === 401) return;
      if (![502,503,504].includes(probe.status)) break;
    }
    if (responses.some(response => ![200,502,503,504].includes(response.status))) break;
    await new Promise(resolve => setTimeout(resolve,3000));
  } while (Date.now() < deadline);
  throw Error('Vérifier le démarrage des services Java.');
}

async function run() {
  await waitForServices();
  const page = await check('/guide', 200);
  assert.match(page.headers.get('content-type'), /text\/html/);
  const config = await (await check('/config.json',200)).json();
  assert.equal(config['auth-server-url'], origin);
  assert.equal(config.resource,'pme-angular');
  const discovery = await check('/realms/pme/.well-known/openid-configuration',200, {
    headers:{'X-Forwarded-Host':'exemple.invalid','X-Forwarded-Proto':'http'}
  });
  const doc = await discovery.json();
  assert.equal(doc.issuer,issuer);
  assert.equal(doc.token_endpoint,issuer+'/protocol/openid-connect/token');
  await check('/api/listings?page=0&size=6',200,{headers:{Origin:origin}});
  await check('/api/listings/mine',401);
  await check('/api/reports',401);
  for(const path of ['/admin/', '/realms/master/', '/internal/', '/actuator/health', '/api/unknown']) {
    await check(path,404);
  }
  await check('/api/listings',403,{headers:{Origin:'null'}});
  const headers = {Origin:'https://exemple.invalid'};
  await check('/api/listings',403,{headers});
  await check('/api/listings',403,{method:'OPTIONS',headers:{...headers,'Access-Control-Request-Method':'POST'}});
  console.log('TLS, origine, routage et identité vérifiés.');
}
run().catch(error=>{console.error(error.message, error.cause?.code || ''); process.exitCode = 1;});
