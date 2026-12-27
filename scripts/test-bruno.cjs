'use strict';
const {withApi, token} = require('./test-restart.cjs');
const {spawnSync} = require('node:child_process');
const path = require('node:path');

withApi(async base => {
  const cli = path.resolve('.local/bruno/node_modules/@usebruno/cli/bin/bru.js');
  const result = spawnSync(process.execPath, [cli, 'run'], {
    cwd: 'tests/bruno/annonces',
    env: {...process.env, API_URL: base, ALICE_TOKEN: await token('alice'), BOB_TOKEN: await token('bob')},
    stdio: 'inherit'
  });
  if (result.status !== 0) throw new Error('Échec de la collection Annonces');
}).catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
