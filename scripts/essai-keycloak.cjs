'use strict';
// Essai local autonome. Les données sensibles ne passent ni en arguments ni dans le dépôt.
const { execFileSync, spawn } = require('node:child_process');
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

function prepare() {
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
  const files = {'tls.crt':cert,'tls.key':key,'import/pme-realm.json':JSON.stringify(realm)};
  const write = Object.entries(files).map(([name,value]) =>
    "printf '%s\\n' '"+value+"' > "+name).join('\n');
  const input = 'cd /opt/keycloak/data\numask 077\nmkdir -p import\n'+write+'\n: > ready\n';
  return {cert,password,input};
}

const start = 'until test -f /opt/keycloak/data/ready; do sleep 1; done; exec /opt/keycloak/bin/kc.sh start-dev --import-realm --http-enabled=false --https-certificate-file=/opt/keycloak/data/tls.crt --https-certificate-key-file=/opt/keycloak/data/tls.key';

async function local({cert,password,input}) {
  const id = docker(['run','-d','--memory=1536m','--cpus=2','-p','127.0.0.1:18443:8443',
    '--tmpfs','/opt/keycloak/data:uid=1000,mode=0700','--entrypoint','/bin/bash',image,
    '-c',start]);
  try {
    docker(['exec','-i',id,'/bin/bash','-se'],input);
    await verify(cert, password);
  } finally {
    docker(['stop',id]);
    console.log('Conteneur de test arrêté');
  }
}

const context = ['--context=minikube','-n','pme-essai'];
function kubectl(args, input) {
  return execFileSync('kubectl', [...context,...args], {
    input, encoding:'utf8', stdio:['pipe','pipe','pipe'], timeout:660000
  }).trim();
}

async function cluster({cert,password,input}) {
  const target = 'deployment/identite';
  const original = JSON.parse(kubectl(['get',target,'-o','json']));
  const spec = original.spec;
  assert.equal(spec.replicas,1);
  assert.equal(spec.template.spec.containers.length,1);
  assert.equal(spec.template.spec.containers[0].image,image);
  assert.equal(spec.template.spec.containers[0].readinessProbe.httpGet.port,8080);
  const trial = structuredClone(spec);
  trial.strategy = {type:'Recreate'};
  const pod = trial.template.spec;
  pod.automountServiceAccountToken = false;
  pod.volumes = [{name:'volatile',emptyDir:{medium:'Memory',sizeLimit:'128Mi'}}];
  pod.securityContext = {fsGroup:1000};
  Object.assign(pod.containers[0], {
    command:['/bin/bash','-c',start], ports:[{containerPort:8443}],
    volumeMounts:[{name:'volatile',mountPath:'/opt/keycloak/data'}],
    resources:{limits:{memory:'1536Mi',cpu:'2'}},
    readinessProbe:{httpGet:{scheme:'HTTPS',port:8443,path:'/realms/pme/.well-known/openid-configuration'},periodSeconds:5,timeoutSeconds:4}
  });
  function deploy(desired) {
    const meta = JSON.parse(kubectl(['get',target,'-o','json'])).metadata;
    assert.equal(meta.uid, original.metadata.uid);
    kubectl(['replace','-f','-'], JSON.stringify({apiVersion:'apps/v1',kind:'Deployment',
      metadata:{name:'identite',resourceVersion:meta.resourceVersion,labels:meta.labels},spec:desired}));
  }
  const status = () => console.log(kubectl(['rollout','status',target,'--timeout=600s']));
  let previous;
  try {
    for (const phase of ['avant','apres']) {
      trial.template.metadata ??= {};
      trial.template.metadata.labels.phase = phase;
      deploy(trial);
      let item;
      for (let i=0;i<90;i++) {
        item = JSON.parse(kubectl(['get','pods','-l','app=identite,phase='+phase,'-o','json'])).items
          .find(p => !p.metadata.deletionTimestamp && p.status.phase === 'Running');
        if (item) break;
        await pause(2000);
      }
      assert.ok(item);
      assert.notEqual(item.metadata.uid,previous);
      previous = item.metadata.uid;
      const name = item.metadata.name;
      console.log(phase,name);
      kubectl(['exec','-i',name,'--','/bin/bash','-se'],input);
      status();
      const tunnel = spawn('kubectl',[...context,'port-forward','--address=127.0.0.1',name,'18443:8443'],{stdio:'ignore'});
      try {
        await verify(cert,password);
        assert.equal(tunnel.exitCode,null);
        console.log('Mémoire du nœud',docker(['stats','minikube','--no-stream','--format','{{.MemUsage}}']));
      } finally { tunnel.kill(); }
    }
  } finally {
    console.log('Restauration du déploiement HTTP');
    // Garder Recreate pendant le retour pour éviter deux JVM simultanées.
    deploy({...spec,strategy:trial.strategy});
    status();
    deploy(spec);
    status();
  }
}

const run = process.argv.includes('--minikube') ? cluster : local;
run(prepare()).catch(error => {
  console.error('Échec', error.code || error.name, error.stack?.match(/essai-keycloak\.cjs:\d+:\d+/)?.[0] || '');
  process.exitCode = 1;
});
