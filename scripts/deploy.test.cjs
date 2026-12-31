'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const {execFileSync} = require('node:child_process');
const read = file => fs.readFileSync('infra/k8s/base/'+file+'.yaml','utf8');
test('un déploiement par composant sans jeton Kubernetes ni privilèges supplémentaires', () => {
  const pods = read('deployments').split(/^---\r?$/m);
  assert.equal(pods.length,5);
  for(const pod of pods) {
    for(const text of ['automountServiceAccountToken: false','allowPrivilegeEscalation: false',
      'startupProbe:', 'livenessProbe:', 'readinessProbe:', 'limits:', 'requests:']) assert.ok(pod.includes(text),text);
    if(pod.includes('image: pme/')) assert.match(pod,/:REVISION\s+imagePullPolicy: Never/);
    else assert.match(pod,/@sha256:[0-9a-f]{64}/);
    assert.doesNotMatch(pod,/hostNetwork:|hostPort:|privileged: true/);
  }
  assert.doesNotMatch(read('services'),/NodePort|LoadBalancer|externalIPs/);
  assert.match(read('storage'),/ReadWriteOnce/);
});
test('les identités de la recette Minikube sont distinctes de Compose', () => {
  const targets = ['0','1'].map(PME_MINIKUBE=>JSON.parse(execFileSync(process.execPath,
    ['-p',"JSON.stringify(require('./scripts/recipe-target.cjs'))"],{env:{...process.env,PME_MINIKUBE}})));
  assert.deepEqual(targets.map(t=>t.origin),['https://localhost:18443','https://localhost:19443']);
  const browser = fs.readFileSync('frontend/recette/browser.cjs','utf8');
  assert.match(browser,/page\.goto\(origin \+ '\/'\)/);
  assert.doesNotMatch(browser,/localhost:\d+/);
  for(const key of ['accounts','tls']) assert.notEqual(targets[0][key],targets[1][key]);
});
test('aucune livraison ne passe avec une révision mal formée', () => {
  const {inspect} = require('./deploy.cjs');
  for(const value of ['latest','../../','', 'abc123']) assert.throws(()=>inspect(value));
});
