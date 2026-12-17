'use strict';
// Aucune dépendance npm. Les sorties du diagnostic sont filtrées avant affichage.
const {spawnSync} = require('node:child_process');
const os = require('node:os');
const fs = require('node:fs');
const path = require('node:path');
const repo = 'https://github.com/mtbbuserr12/petite_maison_project.git';
const windows = process.platform === 'win32';
const sys = windows ? path.join(process.env.SystemRoot,'System32') : '/';
const base = path.resolve(__dirname, '..');
const ext = 'openai.chatgpt';
function run(name,args=[],options={}) {
  const r=spawnSync(name,args,{cwd:sys,encoding:'utf8',timeout:30000,
    env:{...process.env,GIT_TERMINAL_PROMPT:'0'},...options});
  return {status:r.status,ok:r.status===0 && !r.error, out:[r.stdout,r.stderr].filter(Boolean).join('\n').replace(/\0/g,'').trim(),
    absent: Boolean(r.error && r.error.code==='ENOENT')};
}
// Uniquement des commandes fixes. Les chemins sont transmis par les variables du processus.
function batch(command,env={},options={}) {
  if(!windows) return {ok:false,absent:true,out:''};
  return run(path.join(sys,'cmd.exe'),['/d','/v:off','/s','/c','"'+command+'"'],
    {windowsVerbatimArguments:true,env:{...process.env,...env},...options});
}
function code(action,folder,interactive=false) {
  const cmd={list:'--list-extensions',version:'--version',
    install:'--install-extension openai.chatgpt',open:'--new-window "%PME_WORK%"'}[action];
  if(!cmd) throw new Error('Action VS Code inconnue.');
  return batch('code.cmd '+cmd,{PME_WORK:folder || ''},interactive?{stdio:'inherit',timeout:0}:{});
}
function sameRemote(url){
  return /^(https:\/\/github\.com\/|git@github\.com:)mtbbuserr12\/petite_maison_project(?:\.git)?\/?$/i.test(url.trim());
}
function remoteOK(folder) {
  const g=(...a)=>run('git',['-C',folder,...a]);
  const top=g('rev-parse','--show-toplevel');
  if(!top.ok || !fs.existsSync(top.out)) return false;
  const norm=p=>windows?fs.realpathSync.native(p).toLowerCase():fs.realpathSync.native(p);
  if(norm(folder)!==norm(top.out)) return false;
  return [['config','--get-all','remote.origin.url'],['remote','get-url','--all','origin'],
    ['remote','get-url','--push','--all','origin']].every(a=>{
       const response=g(...a);return response.ok && sameRemote(response.out);
    });
}
function nodeOK(v){
  const [major,minor,patch]=v.replace(/^v/,'').split('.').map(Number);
  return major===26 || (major===24 && minor>=15) ||
    (major===22 && (minor>22 || (minor===22 && patch>=3)));
}
function ver(s){return (s.match(/\b[vV]?(\d+\.\d+(?:\.\d+){0,3})\b/)||[])[1]||'';}
function hasCodex(r){return r.ok && r.out.split(/\r?\n/).some(s=>s.trim().toLowerCase()===ext);}
function buildReport(read=run,editor=code,check=remoteOK,v=process.versions.node) {
  const rows=[];
  const add=(name,ok,detail)=>rows.push({name,ok,detail});
  function tool(name,result,condition=()=>true){
    const value=ver(result.out);
    add(name,!!(result.ok && value && condition(value)),result.ok && value?value:'absent ou inaccessible');
  }
  tool('Git',read('git',['--version']));
  add('Dépôt Git configuré',check(base),'origine attendue, sans publication');
  tool('VS Code',editor('version'));
  add('Extension Codex',hasCodex(editor('list')),'identifiant openai.chatgpt');
  add('Node.js',nodeOK(v),v);
  tool('npm',windows?batch('npm.cmd --version'):read('npm',['--version']));
  tool('Java 21',read('java',['-version']),s=>s.split('.')[0]==='21');
  tool('Compilateur JDK 21',read('javac',['-version']),s=>s.split('.')[0]==='21');
  tool('Docker CLI',read('docker',['--version']));
  tool('Docker Compose',read('docker',['compose','version']),s=>parseInt(s,10)>=2);
  tool('Moteur Docker',read('docker',['version','--format','{{.Server.Version}}']));
  return rows;
}
function printReport(rows){
  console.log('\nInventaire du '+new Date().toISOString().slice(0,10)+' • '+os.platform()+' '+os.release()+
    ' • '+os.arch()+' • '+Math.round(os.totalmem()/1073741824)+' Gio • '+os.cpus().length+' processeurs logiques');
  for(const r of rows) console.log((r.ok?'[OK] ':'[À VÉRIFIER] ')+r.name+' — '+r.detail);
  console.log('La connexion ChatGPT et les droits GitHub restent à vérifier séparément.');
  return rows.every(r=>r.ok);
}
if(require.main===module) process.exitCode=printReport(buildReport())?0:1;
module.exports={repo,sys,run,code,hasCodex,remoteOK,sameRemote,nodeOK,ver,buildReport,printReport};
