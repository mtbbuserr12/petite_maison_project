'use strict';
// Compiler à part pour préserver un éventuel JAR déjà en service sous Windows.
const fs = require('node:fs');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const source = path.join(__dirname, '../backend/community-service');
const target = path.join(__dirname, '../.local/https');
fs.mkdirSync(target, {recursive:true});
const cwd = fs.mkdtempSync(path.join(target, 'build-'));
for (const name of ['src', '.mvn', 'mvnw.cmd', 'mvnw', 'pom.xml']) {
  fs.cpSync(path.join(source,name),path.join(cwd,name),{recursive:true});
}
function verify(directory, service) {
  const options = {cwd:directory, stdio:'inherit'};
  if (process.platform === 'win32') {
    execFileSync('cmd.exe',['/d','/c','mvnw.cmd','-B','-ntp','verify'],options);
  } else {
    execFileSync('sh',['mvnw','-B','-ntp','verify'],options);
  }
  fs.copyFileSync(path.join(directory,'target',service+'-service-0.0.1-SNAPSHOT.jar'),path.join(target,service+'.jar'));
}

verify(cwd,'community');
verify(path.join(__dirname,'../backend/moderation-service'),'moderation');
