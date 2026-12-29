'use strict';
// Instance de recette jetable, indépendante du volume PostgreSQL du projet.
const {execFileSync} = require('node:child_process');
const {randomBytes} = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const realm = require('../infra/keycloak/realm-pme.json');
const config = require('../frontend/src/recette/config.json');
const local = path.join(__dirname, '../.local/auth-recette');
const file = path.join(local, 'pme-realm.json');
const name = 'pme-auth-recette';

function docker(...args) {
  return execFileSync('docker', args, {encoding: 'utf8'}).trim();
}

function account(role, alias = role) {
  const username = 'pme-demo-' + alias;
  const target = path.join(local, username + '.txt');
  if (!fs.existsSync(target)) {
    fs.writeFileSync(target, randomBytes(24).toString('base64url'), {flag: 'wx', mode: 0o600});
  }
  return {
    username, firstName: 'Démo', lastName: role, email: username + '@example.test',
    emailVerified: true, enabled: true, realmRoles: [role],
    credentials: [{type: 'password', temporary: false, value: fs.readFileSync(target,'utf8').trim()}]
  };
}

function prepareRealm(target, origin) {
  fs.mkdirSync(local, {recursive:true});
  const clients = realm.clients.filter(c => c.clientId === config.resource && c.publicClient);
  if (clients.length !== 1) throw Error('Client public de recette manquant');
  if (origin) {
    clients[0].redirectUris = [origin + '/session'];
    clients[0].webOrigins = [origin];
    clients[0].attributes['post.logout.redirect.uris'] = origin + '/';
  }
  const users = [account('membre'),account('moderateur'),account('membre','autre')];
  // Durée courte pour observer le renouvellement dans le navigateur.
  const data = {...realm, clients, users, accessTokenLifespan: 60};
  if (origin) {
    // Les navigateurs passent exclusivement par HTTPS. Le réseau privé Compose dessert les API Java.
    data.sslRequired = 'external';
    const audience = clients[0].protocolMappers.find(m => m.name === 'community-audience');
    clients[0].protocolMappers.push({...audience, name:'moderation-audience',
      config:{...audience.config,'included.custom.audience':'moderation-service'}});
    clients.push({
      clientId:'moderation-internal', protocol:'openid-connect', enabled:true,
      publicClient:false, standardFlowEnabled:false, implicitFlowEnabled:false,
      directAccessGrantsEnabled:false, serviceAccountsEnabled:true,
      clientAuthenticatorType:'client-secret', secret:'${MODERATION_CLIENT_SECRET}',
      protocolMappers:[audience]
    });
    users.push({username:'service-account-moderation-internal', enabled:true,
      serviceAccountClientId:'moderation-internal'});
  }
  fs.writeFileSync(target, JSON.stringify(data), {mode:0o600});
}

function prepareHttps() {
  const dir = path.join(local, '../https');
  fs.mkdirSync(dir, {recursive:true});
  const key = path.join(dir,'localhost.key');
  const cert = path.join(dir,'localhost.crt');
  const gitSsl = path.join(process.env.ProgramFiles || '', 'Git/usr/bin/openssl.exe');
  const ssl = fs.existsSync(gitSsl) ? gitSsl : 'openssl';
  if (!fs.existsSync(key) && !fs.existsSync(cert)) {
    execFileSync(ssl, ['req','-x509','-newkey','rsa:3072','-nodes','-days','90',
      '-subj','/CN=localhost','-addext','subjectAltName=DNS:localhost',
      '-addext','extendedKeyUsage=serverAuth','-addext','basicConstraints=critical,CA:FALSE',
      '-keyout',key,'-out',cert], {stdio:'ignore'});
  }
  execFileSync(ssl,['verify','-CAfile',cert,'-verify_hostname','localhost',cert],{stdio:'ignore'});
  const env = path.join(dir,'internal.env');
  if (!fs.existsSync(env)) {
    fs.writeFileSync(env, `MODERATION_CLIENT_SECRET=${randomBytes(32).toString('hex')}\n`,
      {flag:'wx',mode:0o600});
  }
  prepareRealm(path.join(dir,'moderation-realm.json'),'https://localhost:18443');
  console.log('Certificat localhost vérifié et import HTTPS prêt.');
}

async function start() {
  if (process.argv.includes('--https')) return prepareHttps();
  const server = config['auth-server-url'];
  if (server !== 'http://127.0.0.1:18082') throw Error('Origine de recette incorrecte');
  if (!docker('ps','--filter','name=^/' + name + '$','--format','{{.Names}}')) {
    prepareRealm(file);
    docker('run','--rm','--detach','--name',name,'--publish','127.0.0.1:18082:8080',
      '--env','KC_HOSTNAME=' + server,'--mount','type=bind,source=' + file + ',target=/opt/keycloak/data/import/pme-realm.json,readonly',
      'quay.io/keycloak/keycloak:26.8.3','start-dev','--import-realm');
  }
  const issuer = server + '/realms/' + config.realm;
  for (let i=0;i<90;i++) {
    const response = await fetch(issuer + '/.well-known/openid-configuration', {signal: AbortSignal.timeout(2000)}).catch(()=>null);
    if (response?.ok && (await response.json()).issuer === issuer) {
      console.log('Realm de recette disponible sur ' + issuer);
      return;
    }
    await new Promise(resolve=>setTimeout(resolve,1000));
  }
  throw Error('Démarrage de la recette à vérifier');
}

start().catch(error => {console.error(error.message);process.exitCode=1;});
