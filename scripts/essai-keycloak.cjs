'use strict';
// Essai local autonome. Les données sensibles ne passent ni en arguments ni dans le dépôt.
const { execFileSync } = require('node:child_process');
const { randomBytes } = require('node:crypto');
const https = require('node:https');
const assert = require('node:assert/strict');
const { setTimeout: pause } = require('node:timers/promises');
const openssl = process.env.ProgramFiles + '/Git/usr/bin/openssl.exe';
const image = 'quay.io/keycloak/keycloak:26.8.3';
const random = () => randomBytes(24).toString('hex');
const docker = (args, input) => execFileSync('docker', args, {
  input, encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'], timeout: 60000
}).trim();

function request(ca, path, form) {
  return new Promise((resolve, reject) => {
    const req = https.request({
      hostname: '127.0.0.1', port: 18443, path, ca, rejectUnauthorized: true,
      method: form ? 'POST' : 'GET',
      headers: form ? {'Content-Type':'application/x-www-form-urlencoded'} : {}
    }, res => {
      let raw = '';
      res.on('data', chunk => raw += chunk);
      res.on('end', () => {
        try { resolve({status: res.statusCode, data: JSON.parse(raw)}); }
        catch { reject(new Error('Réponse non JSON')); }
      });
      res.on('error', reject);
    });
    req.setTimeout(8000, () => req.destroy(new Error('Délai HTTP dépassé')));
    req.on('error', reject);
    req.end(form ? new URLSearchParams(form).toString() : undefined);
  });
}

async function verify(ca, password) {
  const base = '/realms/pme';
  const discovery = base + '/.well-known/openid-configuration';
  const deadline = Date.now() + 300000;
  for (;;) {
    try {
      const {status, data} = await request(ca, discovery);
      assert.equal(status, 200);
      assert.equal(data.issuer, 'https://127.0.0.1:18443' + base);
      break;
    } catch (error) {
      if (Date.now() >= deadline || !['ECONNRESET','ECONNREFUSED','EPIPE'].includes(error.code)) throw error;
      await pause(3000);
    }
  }
  console.log('HTTPS et issuer vérifiés, découverte 200');
  const endpoint = base + '/protocol/openid-connect/token';
  for (const [username, role] of [['alice','membre'], ['sam','moderateur']]) {
    const login = {grant_type:'password', client_id:'essai', username, password};
    const result = await request(ca, endpoint, login);
    assert.equal(result.status, 200);
    // Inspection des rôles émis, sans journaliser le jeton.
    const payload = JSON.parse(Buffer.from(result.data.access_token.split('.')[1], 'base64url'));
    const roles = payload.realm_access.roles;
    assert.ok(roles.includes(role));
    if (role === 'membre') assert.ok(!roles.includes('moderateur'));
    console.log(username, '200, rôle confirmé', role);
  }
  const denied = await request(ca, endpoint, {
    grant_type:'password', client_id:'essai', username:'alice', password:random()
  });
  console.log('Réponse négative OAuth', denied.status);
  assert.equal(denied.status, 400);
  assert.equal(denied.data.error, 'invalid_grant');
  assert.ok(!Object.hasOwn(denied.data, 'access_token'));
  console.log('Mot de passe incorrect refusé, invalid_grant sans jeton');
}

async function run() {
  const password = random();
  const realm = {
    realm:'pme', enabled:true,
    roles:{realm:[{name:'membre'},{name:'moderateur'}]},
    clients:[{clientId:'essai', publicClient:true, directAccessGrantsEnabled:true,
      standardFlowEnabled:false}],
    users:['alice','sam'].map((username, index) => ({
      username, enabled:true, email:username+'@example.invalid', emailVerified:true,
      firstName:username, lastName:'Fictif', realmRoles:[index ? 'moderateur' : 'membre'],
      credentials:[{type:'password', value:password, temporary:false}]
    }))
  };
  const pair = execFileSync(openssl, ['req','-x509','-newkey','rsa:2048','-noenc',
    '-days','1','-subj','/CN=localhost','-addext','subjectAltName=IP:127.0.0.1',
    '-keyout','-','-out','-'], {encoding:'utf8',stdio:['ignore','pipe','pipe']});
  const cert = pair.match(/-----BEGIN CERTIFICATE-----[\s\S]+?-----END CERTIFICATE-----/)[0];
  const key = pair.match(/-----BEGIN PRIVATE KEY-----[\s\S]+?-----END PRIVATE KEY-----/)[0];
  const id = docker(['run','-d','--memory=1536m','--cpus=2','-p','127.0.0.1:18443:8443',
    '--tmpfs','/opt/keycloak/data:uid=1000,mode=0700','--entrypoint','/bin/bash',image,
    '-c','until test -f /opt/keycloak/data/ready; do sleep 1; done; exec /opt/keycloak/bin/kc.sh start-dev --import-realm --http-enabled=false --https-certificate-file=/opt/keycloak/data/tls.crt --https-certificate-key-file=/opt/keycloak/data/tls.key']);
  try {
    const files = {'tls.crt':cert,'tls.key':key,'import/pme-realm.json':JSON.stringify(realm)};
    const write = Object.entries(files).map(([name,value]) =>
      "printf '%s\\n' '"+value+"' > "+name).join('\n');
    docker(['exec','-i',id,'/bin/bash','-se'],
      'cd /opt/keycloak/data\numask 077\nmkdir -p import\n'+write+'\n: > ready\n');
    await verify(cert, password);
  } finally {
    docker(['stop',id]);
    console.log('Conteneur de test arrêté');
  }
}

run().catch(error => {
  console.error('Échec', error.code || error.name, error.stack?.match(/essai-keycloak\.cjs:\d+:\d+/)?.[0] || '');
  process.exitCode = 1;
});
