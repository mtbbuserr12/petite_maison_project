'use strict';
const {spawn} = require('node:child_process');
const {parseEnv} = require('node:util');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');

function start(port = 18080) {
  const {COMMUNITY_PASSWORD} = parseEnv(fs.readFileSync(path.join(root, '.local/dev.env'), 'utf8'));
  return spawn('java', ['-jar', 'target/community-service-0.0.1-SNAPSHOT.jar',
    '--server.address=127.0.0.1', '--server.port=' + port], {
    cwd: path.join(root, 'backend/community-service'),
    env: {...process.env, COMMUNITY_PASSWORD},
    stdio: ['ignore', 'pipe', 'inherit']
  });
}

if (require.main === module) {
  const api = start();
  api.stdout.pipe(process.stdout);
  api.on('exit', code => { process.exitCode = code ?? 1; });
  process.on('SIGINT', () => api.kill());
}
module.exports = {start};
