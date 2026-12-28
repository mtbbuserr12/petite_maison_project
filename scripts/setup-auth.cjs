'use strict';
// Extraire uniquement le client public pour un realm déjà initialisé.
const fs = require('node:fs');
const path = require('node:path');
const config = require('../frontend/public/config.json');
const realm = require('../infra/keycloak/realm-pme.json');
const client = realm.clients.find(c => c.clientId === 'pme-angular');
if (config.resource !== client?.clientId || config.realm !== realm.realm ||
    !client.publicClient || client.secret || client.attributes['pkce.code.challenge.method'] !== 'S256') {
  throw Error('Vérifier la définition du client public Angular.');
}
const directory = path.join(__dirname, '../.local');
fs.mkdirSync(directory, {recursive:true});
fs.writeFileSync(path.join(directory, 'pme-angular.json'), JSON.stringify(client,null,2) + '\n');
console.log('Client public prêt pour l’import dans le realm pme, fichier .local/pme-angular.json.');
