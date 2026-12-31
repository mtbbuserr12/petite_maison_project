'use strict';
// L'essai déclenche une interruption sur l'unique réplica de démonstration.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { execFileSync, execFile } = require('node:child_process');
const { promisify } = require('node:util');
const { setTimeout: wait } = require('node:timers/promises');
const scope = ['--context=minikube','-n','pme-demo'];
const read = (...args) => JSON.parse(execFileSync('kubectl',[...scope,'get',...args,'-o','json'],
  {encoding:'utf8',stdio:['ignore','pipe','pipe']}));
const run = (...args) => promisify(execFile)('kubectl',[...scope,...args]);
const url = 'https://localhost:19443/api/listings?page=0&size=6';

async function probe() {
  const response = await fetch(url,{signal:AbortSignal.timeout(2000),redirect:'error'});
  if(!response.ok) {
    await response.body.cancel();
    return {status:response.status};
  }
  return {status:response.status, data:await response.json()};
}
function snapshot(){
  const pods = read('pods','-l','app!=pme-k6').items;
  assert.equal(pods.length,5);
  assert.ok(pods.every(p=>p.status.containerStatuses?.every(c=>c.ready)));
  const api = pods.find(p=>p.metadata.labels.app==='community');
  const pvc = read('pvc','pgdata');
  assert.equal(pvc.status.phase,'Bound');
  return {uid:api.metadata.uid,image:api.status.containerStatuses[0].imageID,pvc:pvc.metadata.uid};
}
async function test(){
  assert.equal(process.argv[2],'--restart-community');
  assert.equal(read('ns','pme-demo').metadata.labels['app.kubernetes.io/managed-by'],'pme-cesi');
  assert.equal(read('deploy','community').spec.replicas,1);
  assert.ok(!read('jobs').items.some(j=>j.status.active));
  const before = snapshot();
  const baseline = await probe();
  assert.equal(baseline.data.length,6);
  const started = performance.now();
  const elapsed = ()=>Math.round(performance.now()-started);
  const restart = run('rollout','restart','deployment/community').then(()=>true,()=>false);
  let failedAt, recoveredAt, consecutive=0;
  const samples = [];
  while(elapsed()<180000 && consecutive<3) {
    const start=elapsed();
    const response=await probe().catch(()=>({status:0}));
    const at=elapsed();
    if(response.status===200) {
      assert.deepEqual(response.data,baseline.data);
      if(failedAt!==undefined){
        if(!consecutive) recoveredAt=at;
        consecutive++;
      }
    } else {
      failedAt ??= at;
      consecutive=0;
    }
    samples.push({at,status:response.status});
    await wait(Math.max(0,500-(elapsed()-start)));
  }
  assert.ok(await restart);
  await run('rollout','status','deployment/community','--timeout=90s');
  const after = snapshot();
  assert.notEqual(after.uid,before.uid);
  assert.equal(after.image,before.image);
  assert.equal(after.pvc,before.pvc);
  assert.deepEqual((await probe()).data,baseline.data);
  const summary={utc:new Date().toISOString(),failedAt,recoveredAt,
    gapMs:recoveredAt-failedAt,success:samples.filter(s=>s.status===200).length,
    total:samples.length,consecutive,sameSixListings:true,newPod:true,sameImage:true,sameVolume:true};
  const file='.local/minikube/recovery-'+Date.now()+'.json';
  fs.writeFileSync(file,JSON.stringify({summary,samples},null,2)+'\n',{flag:'wx'});
  console.log(summary,file);
  assert.equal(consecutive,3);
  assert.ok(summary.gapMs>0);
}
test().catch(error=>{console.error('Reprise non démontrée',error.name,error.code);process.exitCode=1;});
