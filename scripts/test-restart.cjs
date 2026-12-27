'use strict';
const {start} = require('./community.cjs');
const {once} = require('node:events');
const {parseEnv} = require('node:util');
const fs = require('node:fs');
const assert = require('node:assert/strict');

async function token(name) {
  const values = parseEnv(fs.readFileSync('.local/dev.env', 'utf8'));
  const response = await fetch('http://127.0.0.1:18081/realms/pme/protocol/openid-connect/token', {
    method: 'POST',
    body: new URLSearchParams({
      grant_type: 'client_credentials', client_id: 'test-' + name,
      client_secret: values[name.toUpperCase() + '_SECRET']
    })
  });
  assert.equal(response.status, 200, 'Authentification Keycloak');
  return (await response.json()).access_token;
}

async function withApi(check) {
  const api = start(0);
  let port;
  try {
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('Délai de démarrage dépassé')), 90000);
      api.once('exit', () => {
        clearTimeout(timer);
        reject(new Error('Arrêt prématuré du service'));
      });
      api.stdout.on('data', chunk => {
        const match = /Tomcat started on port (\d+)/.exec(chunk.toString());
        if (match) port = match[1];
        if (port && chunk.includes('Started CommunityServiceApplication')) {
          clearTimeout(timer);
          resolve();
        }
      });
    });
    await check('http://127.0.0.1:' + port);
  } finally {
    if (api.exitCode === null && api.signalCode === null) {
      const exit = once(api, 'exit');
      api.kill();
      await exit;
    }
  }
}

async function restartTest() {
  const alice = await token('alice');
  const headers = {Authorization: 'Bearer ' + alice, 'Content-Type': 'application/json'};
  let location;
  await withApi(async base => {
    const url = base + '/api/listings';
    assert.equal((await fetch(url)).status, 200);
    assert.equal((await fetch(url, {method: 'POST'})).status, 401);
    const created = await fetch(url, {method: 'POST', headers,
      body: JSON.stringify({title: 'Figurine de test', type: 'DON'})});
    assert.equal(created.status, 201);
    location = created.headers.get('location');
    assert.equal(location, '/api/listings/' + (await created.json()).id);
    console.log('GET 200, POST anonyme 401, POST membre 201');
  });
  await withApi(async base => {
    const url = base + location;
    const detail = await fetch(url);
    assert.equal(detail.status, 200);
    assert.equal((await detail.json()).title, 'Figurine de test');
    assert.equal((await fetch(url, {method: 'DELETE', headers})).status, 204);
    assert.equal((await fetch(url)).status, 404);
    console.log('Après redémarrage du JAR, GET 200, retrait 204, GET 404');
  });
}

if (require.main === module) restartTest().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
module.exports = {withApi, token};
