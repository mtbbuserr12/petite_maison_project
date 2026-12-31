'use strict';
// Audit local en lecture seule. Ne jamais journaliser de réponse métier ni de ligne de log.
const {execFileSync} = require('node:child_process');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const tls = require('node:tls');
const read = (tool,...args) => execFileSync(tool,args,{encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim();
const kube = (...args) => read('kubectl','--context=minikube','-n','pme-demo',...args);
const components = ['community','moderation','keycloak','postgres','web'];
const targets = ['community','moderation','web'];
const markers = /Bearer\s+[A-Za-z0-9._-]{12,}|eyJ[\w-]+\.[\w-]+\.[\w-]+|(?:access_token|refresh_token|client_secret|password|[?&]code)\s*[:=]\s*["']?[\w.-]{8,}|BEGIN\s+.*PRIVATE KEY/i;

function verifyLogs(name){
  const logs=kube('logs','deployment/'+name,'--tail=500','--since=24h');
  const lines=logs?logs.split('\n'):[];
  const matches=lines.filter(line=>markers.test(line)).length;
  console.log(name,'lignes',lines.length,'motifs sensibles',matches);
  assert.equal(matches,0);
}
function certificate(){
  return new Promise((resolve,reject)=>{
    const socket=tls.connect({host:'127.0.0.1',port:19443,servername:'localhost',
      ca:fs.readFileSync('.local/minikube/localhost.crt'),minVersion:'TLSv1.2'},()=>{
      console.log('TLS',socket.getProtocol(),'autorisé',socket.authorized);
      socket.end();
      resolve();
    });
    socket.setTimeout(5000,()=>socket.destroy(Error('délai TLS')));
    socket.once('error',reject);
  });
}
async function audit(revision){
  assert.match(revision,/^[0-9a-f]{40}$/);
  assert.equal(read('git','ls-files','.local'),'');
  assert.equal(read('git','check-ignore','.local/minikube/db.env'),'.local/minikube/db.env');
  const root='.local/checks/'+revision+'/';
  const delivery=JSON.parse(fs.readFileSync(root+'delivery.json','utf8'));
  assert.equal(delivery.revision,revision);
  for(const name of ['sources',...targets]){
    const report=JSON.parse(fs.readFileSync(root+name+'.json','utf8'));
    assert.equal(report.revision,revision);
    assert.ok(report.accepted && !report.secrets && !report.counts.CRITICAL);
    console.log('Trivy',name,report.counts);
    if(name!=='sources'){
      const image=delivery.records.find(r=>r.target===name);
      assert.equal(image.id,report.id);
      assert.equal(kube('get','deploy',name,'-o','jsonpath={.spec.template.spec.containers[0].image}'),image.tag);
      const id=read('docker','image','inspect',image.tag,'--format','{{.Id}}');
      assert.equal(id,image.id);
      const user=read('docker','image','inspect',image.tag,'--format','{{.Config.User}}');
      assert.match(user,/^[1-9]\d*(?::\d+)?$/);
      console.log(name,'utilisateur image',user);
    }
  }
  for(const name of components){
    const field=key=>kube('get','deploy',name,'-o','jsonpath={.spec.template.spec.'+key+'}');
    assert.equal(field('automountServiceAccountToken'),'false');
    assert.equal(field('containers[0].securityContext.allowPrivilegeEscalation'),'false');
    assert.equal(kube('get','svc',name,'-o','jsonpath={.spec.type}'),'ClusterIP');
    verifyLogs(name);
  }
  // Les politiques sont additives. Toute règle supplémentaire impose une nouvelle revue.
  const policies=JSON.parse(kube('get','networkpolicy','-o','json')).items;
  const expected={postgres:['community','keycloak','moderation'],keycloak:['community','moderation','web'],web:['pme-k6']};
  assert.equal(policies.length,4);
  for(const [target,clients] of Object.entries(expected)){
    const spec=policies.find(p=>p.metadata.name==='pme-'+target+'-ingress').spec;
    assert.deepEqual(spec.podSelector,{matchLabels:{app:target}});
    assert.deepEqual(spec.ingress[0].ports,[{port:'main',protocol:'TCP'}]);
    assert.equal(spec.ingress.length,1);
    const peers=spec.ingress[0].from;
    assert.equal(peers.length,1);
    assert.deepEqual(Object.keys(peers[0]),['podSelector']);
    const rule=peers[0].podSelector.matchExpressions[0];
    assert.equal(rule.key,'app');
    assert.equal(rule.operator,'In');
    assert.deepEqual(rule.values.sort(),clients);
    console.log(target,'clients autorisés',clients.join(', '));
  }
  const api=policies.find(p=>p.metadata.name==='pme-api-ingress').spec;
  assert.equal(api.ingress.length,2);
  assert.deepEqual(api.ingress.find(r=>r.ports[0].port==='management').from,[{
    namespaceSelector:{matchLabels:{'kubernetes.io/metadata.name':'monitoring'}},
    podSelector:{matchLabels:{'app.kubernetes.io/name':'prometheus'}},
  }]);
  await certificate();
  for(const path of ['/actuator/prometheus','/admin/','/internal/']){
    const res=await fetch('https://localhost:19443'+path,{signal:AbortSignal.timeout(6000),redirect:'error'});
    await res.body.cancel();
    assert.equal(res.status,404);
  }
  console.log('Contrôles techniques réussis');
}
audit(process.argv[2]).catch(e=>{console.error('Audit incomplet',e.name,e.code??'',e.status??'');process.exitCode=1;});
