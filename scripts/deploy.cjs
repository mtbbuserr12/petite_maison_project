'use strict';
// Le laboratoire et la recette Docker ne sont jamais ciblés par ce script.
const {execFileSync} = require('node:child_process');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const {randomBytes} = require('node:crypto');
const {verify, verifyNode} = require('./local-images.cjs');
const ns = 'pme-demo';
const path = '.local/minikube';
const owner = 'pme-cesi';
const context = ['--context=minikube', '-n', ns];
const cli = (tool, args, input) => execFileSync(tool, args, {
  encoding:'utf8', input, stdio:['pipe','pipe','pipe'], maxBuffer: 8*1024*1024,
}).trim();
const kube = (...args) => cli('kubectl', [...context,...args]);
function apply(body, dry) {
  console.log(cli('kubectl', [...context,'apply',...(dry?['--dry-run=server']:[]),'-f','-'],body));
}
function inspect(revision) {
  assert.match(revision,/^[0-9a-f]{40}$/);
  const root = '.local/checks/' + revision;
  const json = name => JSON.parse(fs.readFileSync(root+'/'+name+'.json','utf8'));
  const {records} = json('delivery');
  const {images} = JSON.parse(cli('minikube',['-p','minikube','ssh','--','sudo crictl images -o json']));
  for (const target of ['community','moderation','web']) {
    const record = records.find(r => r.target === target);
    assert.equal(record.tag,'pme/'+target+':'+revision);
    verify(json(target),revision,target,record.id);
    verifyNode(images,record.tag,record.config);
  }
  const manifest = kube('kustomize','infra/k8s/overlays/minikube');
  assert.equal(manifest.split(':REVISION').length,4);
  return manifest.replaceAll(':REVISION',':'+revision);
}
function provision() {
  const prior = kube('get','namespace',ns,'--ignore-not-found','-o','json');
  if (prior) assert.equal(JSON.parse(prior).metadata.labels['app.kubernetes.io/managed-by'],owner);
  else apply(JSON.stringify({kind:'Namespace',apiVersion:'v1',metadata:{name:ns,
    labels:{'app.kubernetes.io/managed-by':owner}}}),false);
  const credentials = path+'/db.env';
  const initialized = !!kube('get','pvc','pgdata','--ignore-not-found','-o','name');
  if (initialized) {
    // Une réinitialisation silencieuse désynchroniserait les comptes persistés.
    for (const file of [credentials,path+'/internal.env',path+'/localhost.key',path+'/localhost.crt',
      ...['membre','autre','moderateur'].map(s=>path+'/accounts/pme-demo-'+s+'.txt')]) {
      assert.ok(fs.existsSync(file),'Fichiers locaux à restaurer');
    }
  }
  process.env.PME_MINIKUBE='1';
  cli(process.execPath,['scripts/auth-recipe.cjs','--https']);
  if (!fs.existsSync(credentials)) {
    const keys=['POSTGRES','COMMUNITY','MODERATION','KEYCLOAK'];
    fs.writeFileSync(credentials,keys.map(k=>k+'_PASSWORD='+randomBytes(32).toString('hex')).join('\n')+'\n',
      {flag:'wx',mode:0o600});
  }
  // Les valeurs restent dans des fichiers ignorés, jamais en argument, sortie ou manifeste Git.
  const secrets = {
    'pme-credentials':['--from-env-file='+credentials,'--from-env-file='+path+'/internal.env'],
    'pme-realm':['--from-file=pme-realm.json='+path+'/moderation-realm.json'],
    'pme-tls':['--from-file='+path+'/localhost.key','--from-file='+path+'/localhost.crt'],
  };
  for (const [name,args] of Object.entries(secrets)) {
    if (!kube('get','secret',name,'--ignore-not-found','-o','name')) {
      console.log(kube('create','secret','generic',name,...args));
    }
  }
  const nginx = fs.readFileSync('infra/nginx/default.conf','utf8')
    .replaceAll('18443','19443').replaceAll('/etc/nginx/localhost.', '/etc/nginx/tls/localhost.');
  for(const [name,data] of Object.entries({'pme-nginx':{'default.conf':nginx},
    'pme-sql':{'01-init.sql':fs.readFileSync('infra/postgres/init.sql','utf8')}})) {
    apply(JSON.stringify({kind:'ConfigMap',apiVersion:'v1',metadata:{name},data}),false);
  }
}
function deploy(revision) {
  assert.equal(cli('kubectl',['config','current-context']),'minikube');
  const body = inspect(revision);
  provision();
  apply(body,true);
  // Créer les services et le disque avant les processus. Le premier démarrage
  // de Keycloak et celui des deux JVM simultanés saturent le nœud partagé.
  const resources = body.split(/^---\s*$/m);
  const base = resources.filter(r=>!/^kind: Deployment$/m.test(r));
  apply(base.join('\n---\n'),false);
  for(const name of ['postgres','keycloak','community','moderation','web']) {
    const deployment = resources.filter(r=>/^kind: Deployment$/m.test(r) &&
      r.replaceAll('\r','').includes('\n  name: '+name+'\n'));
    assert.equal(deployment.length,1);
    apply(deployment[0],false);
    console.log(kube('rollout','status','deployment/'+name,'--timeout=480s'));
  }
  const states = JSON.parse(kube('get','deployment','-o','json')).items;
  for(const name of ['postgres','keycloak','community','moderation','web']) {
    assert.equal(states.find(d=>d.metadata.name===name)?.status.readyReplicas,1);
  }
  console.log(kube('get','pod,svc,pvc'));
}
if (require.main === module) {
  try { deploy(process.argv[2]); }
  catch(e) {
    // Éviter les traces de sous-processus susceptibles de contenir des valeurs sensibles.
    console.error('Déploiement interrompu',e.name,e.status??'',e.path?.split(/[\\/]/).pop()??'');
    console.error('Contrôler le contexte, la livraison et kubectl -n pme-demo get pod,svc,pvc,events');
    process.exitCode=1;
  }
}
module.exports={inspect};
