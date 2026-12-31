'use strict';
// Mise en page A4 du journal. Node.js et Microsoft Edge, sans paquet npm.
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {execFileSync} = require('node:child_process');
const root = path.resolve(__dirname,'..');
const out = path.join(root,'docs','suivi');
const guide = process.argv.includes('--guide');
const name = guide ? 'Guide' : 'Journal';
const label = guide ? 'Guide des microservices et outils' : 'Journal technique';
const date = guide ? '18 DÉC. 2026' : new Intl.DateTimeFormat('fr-FR', {day:'2-digit', month:'short', year:'numeric'}).format(new Date()).toUpperCase();
const work = path.join(root,'.local',guide ? 'guide' : 'rapport');
fs.mkdirSync(work,{recursive:true});
const read = file => fs.readFileSync(path.join(root,'docs',file),'utf8').replaceAll('\r','').trim();
let source = read('suivi/'+name+'.md');
let parts = [];
if (!guide) {
  const table = read('02-SUIVI.md').split(/\n\n+/).find(s=>s.startsWith('| Étape |'));
  const rows = table?.split('\n').slice(2) ?? [];
  if (rows.length!==6 || rows.some((r,i)=>!r.startsWith('| '+(i+1)+' |') ||
      !['Terminé','En cours','À faire'].includes(r.split('|')[3]?.trim())))
    throw Error('Vérifier les six étapes et leurs statuts dans le suivi');
  const plan = read('07-PLAN.md');
  const marker = /^Consulter le \[tableau des six étapes\].*$/m;
  if (!marker.test(plan)) throw Error('Emplacement du tableau introuvable');
  parts = rows.map(r=>r.split('|')[2].trim());
  const validation = read('08-VALIDATION-CESI.md');
  for (let i=1;i<=6;i++) {
    if (!validation.includes('# Partie '+i+' •')) throw Error('Validation manquante pour la partie '+i);
  }
  source += '\n\n'+plan.replace(marker,()=>table)+'\n\n'+validation;
}
let inCode = false;
const pages = [];
for (const line of source.trim().split('\n')) {
  if (line.startsWith('~~~')) inCode = !inCode;
  if (!inCode && line.startsWith('# ')) pages.push(line.slice(2));
  else pages[pages.length-1] += '\n'+line;
}
if (inCode) throw Error('Bloc de commandes non fermé');
// Conserver les anciens numéros des fiches, indépendamment de la pagination.
function chapter(page) {
  const title = page.split('\n')[0];
  const current = title.match(/^(?:Étape|Partie) ([1-6]) •/);
  if (current) return Number(current[1]);
  if (/^(La Petite Maison|Bilan et feuille)/.test(title)) return 0;
  if (/^(Arborescence|Structure de chaque|0[1-7] )/.test(title)) return 1;
  if (/^(0[89]|1[0-2]) /.test(title)) return 2;
  if (/^(13 |Suivi continu)/.test(title)) return 7;
  throw Error('Partie à préciser pour '+title);
}
if (!guide) {
  pages.sort((a,b)=>chapter(a)-chapter(b));
  const index = ['| Partie | Contenu | Pages |','|---|---|---|'];
  [...parts,'Méthode de suivi et publication'].forEach((label,i)=>{
    const numbers = pages.map((p,n)=>chapter(p)===i+1 ? n+1 : 0).filter(Boolean);
    if (!numbers.length) throw Error('Partie vide : '+label);
    index.push('| '+(i===6?'Annexe':i+1)+' | '+label+' | '+numbers[0]+' à '+numbers.at(-1)+' |');
  });
  const marker = /^Le sommaire des six parties .*$/m;
  if (!marker.test(pages[0])) throw Error('Sommaire introuvable');
  pages[0] = pages[0].replace(marker,index.join('\n'));
}
const esc = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const repo = 'https://github.com/mtbbuserr12/petite_maison_project';
const inline = s => esc(s).replace(/\b([0-9a-f]{7})\b/g,'<a href="'+repo+'/commit/$1">$1</a>');
function flow(s) {
  const steps=s.split(' → ');
  return '<div class="flow">'+steps.map(x=>'<b>'+esc(x)+'</b>').join('<i>→</i>')+'</div>';
}
function block(s) {
  // Seules les captures locales du dossier de preuves peuvent être intégrées au journal.
  const capture = s.match(/^!\[([^\]]+)\]\(\.\.\/preuves\/(\d{2})\/(\d+)\/([a-z0-9-]+\.png)\)$/);
  if (capture) {
    const [, label, part, issue, file] = capture;
    const bytes = fs.readFileSync(path.join(root, 'docs', 'preuves', part, issue, file));
    return '<figure><img alt="'+esc(label).replaceAll('"','&quot;')+'" src="data:image/png;base64,'+
      bytes.toString('base64')+'"><figcaption>'+esc(label)+'</figcaption></figure>';
  }
  if(s.startsWith('## ')) return '<h2>'+esc(s.slice(3))+'</h2>';
  if(s.startsWith('~~~')) return '<pre>'+esc(s.split('\n').slice(1,-1).join('\n'))+'</pre>';
  if(s.startsWith('> ')) return '<aside>'+inline(s.slice(2))+'</aside>';
  if(s.startsWith('|')) return '<table>'+s.split('\n').filter(l=>!l.startsWith('|---')).map(l=>
    '<tr>'+l.slice(1,-1).split('|').map(v=>'<td>'+inline(v.trim())+'</td>').join('')+'</tr>').join('')+'</table>';
  if(s.includes(' → ')) return flow(s);
  return '<p>'+inline(s)+'</p>';
}
const css = `
@page{size:A4;margin:0}*{box-sizing:border-box}body{margin:0;color:#182f3d;font:11pt/1.39 "Segoe UI",sans-serif;-webkit-print-color-adjust:exact}
section{width:210mm;height:296.8mm;padding:14mm 16mm 16mm;position:relative;break-after:page}
section:last-of-type{break-after:auto}header,footer{display:flex;justify-content:space-between;font-size:9pt;letter-spacing:1px;font-weight:600;color:#12695e}
header{border-top:5px solid #12695e;padding-top:9px;margin-bottom:21px}
footer{position:absolute;bottom:10mm;left:16mm;right:16mm;border-top:1px solid #9dbbb6;padding-top:7px;letter-spacing:.3px}
h1{font: bold 26pt/1.11 Georgia;margin:0 0 16px}h2{font-size:13pt;color:#12695e;margin:17px 0 6px}
figure{margin:12px 0}figure img{display:block;width:100%;height:100mm;object-fit:contain;background:#101829}
figcaption{color:#12695e;font-size:10pt;margin-top:5px}
p{margin:7px 0}pre{background:#172f40;color:#f6faf8;padding:11px 14px;font:9.4pt/1.42 Consolas,monospace;white-space:pre-wrap;overflow-wrap:anywhere;border-radius:5px;margin:9px 0}
table{width:100%;border-collapse:collapse;font-size:10pt;margin:12px 0}td{padding:6px 9px;border-bottom:1px solid #d4dfdf}td:first-child{font-weight:600}tr:first-child{background:#18584f;color:white;font-weight:bold}tr:nth-child(even){background:#eff5f3}
aside{margin:13px 0;background:#fff2dc;border-left:4px solid #bd6726;padding:10px 13px;font-size:10.5pt}
.flow{display:flex;align-items:center;gap:6px;margin:15px 0}.flow b{flex:1;background:#e2f1ef;text-align:center;padding:13px 5px;color:#0c594e;font-size:10pt;border-radius:6px}.flow i{color:#aa551a;font:18pt Arial}
a{color:inherit}section:first-child h1{font-size:34pt;margin-top:35px;max-width:95%}section:first-child p:first-of-type{font-size:14pt}
`;
const html = '<!doctype html><meta charset="utf-8"><title>CESI · '+label+'</title><style>'+css+'</style>'+
  pages.map((p,i)=>{
    // Une ligne vide dans une requête HTTP sépare les en-têtes du corps.
    const [title,...parts]=p.trim().match(/^~~~[^\n]*\n[\s\S]*?^~~~$|^[^\n]+(?:\n[^\n]+)*/gm);
    const n = guide ? 0 : chapter(p);
    const heading = n===7 ? 'ANNEXE' : n ? 'PARTIE '+n+' / 6' : 'PROJET INDIVIDUEL';
    return '<section><header><span>CESI   /   '+heading+'</span><span>'+date+'   •   '+String(i+1).padStart(2,'0')+'</span></header><main><h1>'+esc(title)+'</h1>'+parts.map(block).join('')+'</main><footer><a href="'+repo+'">La Petite Maison de l’Épouvante</a><span>'+label.toUpperCase()+'   /   '+(i+1)+' sur '+pages.length+'</span></footer></section>';
  }).join('')+
  '<script>document.body.dataset.over=[...document.querySelectorAll("main")].map((m,i)=>m.getBoundingClientRect().bottom+10>m.nextSibling.getBoundingClientRect().top||m.scrollWidth>m.clientWidth?i+1:0).filter(Boolean).join(",")</script>';
const file = path.join(work,'journal.html');
fs.writeFileSync(file,html);
const edge=path.join(process.env['ProgramFiles(x86)'],'Microsoft','Edge','Application','msedge.exe');
// Le DOM renvoyé par Edge inclut les captures encodées dans le HTML.
const maxBuffer = Buffer.byteLength(html) + 1024 * 1024;
const render=(...args)=>execFileSync(edge,['--headless','--disable-extensions','--disable-background-networking','--no-first-run','--user-data-dir='+path.join(work,'edge-'+process.pid),...args,pathToFileURL(file).href],{encoding:'utf8',maxBuffer,timeout:90000,stdio:['ignore','pipe','pipe']});
const over=render('--dump-dom').match(/data-over="([^"]*)"/)?.[1];
if(over!=='') throw Error('Vérifier la mise en page des fiches '+over);
const pdf=path.join(work,name+'.pdf');
render('--no-pdf-header-footer','--print-to-pdf='+pdf);
const bytes=fs.readFileSync(pdf);
const count=(bytes.toString('latin1').match(/\/Type\s*\/Page\b/g)||[]).length;
if(count!==pages.length || !count) throw Error('Pagination inattendue '+count);
fs.copyFileSync(pdf,path.join(out,name+'.pdf'));
console.log(count,'pages A4, sans débordement,',bytes.length,'octets');
if (process.argv.includes('--apercu')) {
  fs.writeFileSync(file,html+'<style>body{display:grid;grid-template-columns:repeat(4,810px);gap:18px;background:#ccc;zoom:.34}section{background:white}</style>');
  render('--window-size=1130,'+Math.ceil(count/4)*397,'--screenshot='+path.join(work,'apercu.png'));
}
