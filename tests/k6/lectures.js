import http from 'k6/http';
import { check, sleep } from 'k6';
import { Counter, Trend } from 'k6/metrics';
import exec from 'k6/execution';

// Le nom TLS reste localhost. Seule la destination TCP change dans le pod de charge.
const endpoint = 'https://localhost:19443/api/listings';
const trends = { reference: new Trend('lecture_1vu',true), charge: new Trend('lecture_10vu',true) };
const errors = { reference: new Counter('erreurs_1vu'), charge: new Counter('erreurs_10vu') };
const volume = { reference: new Counter('lectures_1vu'), charge: new Counter('lectures_10vu') };
const stage = (vus,duration,startTime)=>({executor:'constant-vus',vus,duration,startTime,gracefulStop:'2s'});
export const options = {
  hosts: { 'localhost:19443': __ENV.WEB_SERVICE_HOST + ':443' },
  scenarios: {
    echauffement: stage(2,'20s','0s'),
    reference: stage(1,'30s','23s'),
    charge: stage(10,'120s','56s'),
  },
  summaryTrendStats: ['avg','med','p(95)','max','count'],
  thresholds: {
    checks: ['rate==1'], http_req_failed: ['rate==0'],
    lecture_10vu: ['p(95)<500'], lectures_10vu: ['count>0'], lectures_1vu: ['count>0'],
    erreurs_1vu:['count==0'], erreurs_10vu:['count==0'],
  },
};
export function setup(){
  const page = http.get(endpoint+'?page=0&size=6',{timeout:'5s'}).json();
  if(!Array.isArray(page)||page.length!==6) throw Error('Préparer les six annonces avec seed.cjs');
  return page.map(item=>item.id);
}
export default function(ids) {
  const phase=exec.scenario.name;
  const index=exec.scenario.iterationInTest;
  const list=index%2===0;
  const id=ids[Math.floor(index/2)%ids.length];
  const res=http.get(endpoint+(list?'?page=0&size=6':'/'+id),
    {timeout:'5s',redirects:0,tags:{name:list?'liste':'fiche'}});
  const valid=check(res,{'réponse conforme': r=>{
    if(r.status!==200) return false;
    try {
      const data=r.json();
      return list ? Array.isArray(data)&&data.length===6&&data.every((item,i)=>item.id===ids[i]) : data.id===id;
    } catch { return false; }
  }});
  if(phase!=='echauffement'){
    volume[phase].add(1);
    errors[phase].add(valid?0:1);
    if(valid) trends[phase].add(res.timings.duration);
  }
  sleep(0.5);
}
