'use strict';
// Cette vérification ne lit que les séries PME. Les requêtes viennent du tableau déployé.
const assert = require('node:assert/strict');
const board = require('../infra/monitoring/pme-overview.json');
const {setTimeout: wait} = require('node:timers/promises');

async function query(expr) {
  const params = new URLSearchParams({query:expr});
  const response = await fetch('http://127.0.0.1:19090/api/v1/query?' + params, {
    signal: AbortSignal.timeout(8000), redirect:'error',
  });
  const result = await response.json();
  assert.equal(result.status,'success',result.error);
  return result.data.result.map(r=>({service:r.metric.service, value:Number(r.value[1])}));
}
async function check() {
  const api='https://localhost:19443';
  for (const [path,expected] of [['/actuator/prometheus',404],['/actuator/env',404],
    ['/api/listings',200],['/api/reports',401]]) {
    const res=await fetch(api+path,{redirect:'error',signal:AbortSignal.timeout(8000)});
    await res.body.cancel();
    assert.equal(res.status,expected,path);
    console.log(path,expected);
  }
  // Deux collectes au minimum sont nécessaires pour observer une variation.
  for(let i=0;i<5;i++){
    for (const route of ['/api/listings','/api/reports']) {
      const r=await fetch(api+route,{redirect:'error',signal:AbortSignal.timeout(8000)});
      assert.equal(r.status,route.endsWith('reports')?401:200);
      await r.body.cancel();
    }
    await wait(10000);
  }
  const up = await query('up{namespace="pme-demo",endpoint="management"}');
  assert.deepEqual(up.filter(r=>r.value===1).map(r=>r.service).sort(),['community','moderation']);
  for (const panel of board.panels) {
    const values=await query(panel.targets[0].expr);
    const valid=values.filter(r=>Number.isFinite(r.value));
    console.log(panel.id,panel.title,valid.map(r=>(r.service||'total')+'='+r.value.toFixed(5)).join(' '));
    assert.ok(valid.length,panel.title);
    if(panel.id<=2) assert.equal(valid[0].value,1);
    if([7,8].includes(panel.id)) assert.deepEqual(valid.map(r=>r.service).sort(),['community','moderation']);
  }
}
check().catch(error=>{console.error(error.message);process.exitCode=1;});
