'use strict';
// Générer une fois les valeurs locales sans les afficher ni remplacer un fichier existant.
const fs = require('node:fs');
const {randomBytes} = require('node:crypto');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const target = path.join(root, '.local', 'dev.env');
fs.mkdirSync(path.dirname(target), {recursive: true});
if (!fs.existsSync(target)) {
  const template = fs.readFileSync(path.join(root, 'infra', '.env.example'), 'utf8');
  const data = template.replace(/^([A-Z_]+)=$/gm, (_, key) => key + '=' + randomBytes(32).toString('hex'));
  fs.writeFileSync(target, data, {flag: 'wx', mode: 0o600});
}
