'use strict';
const path = require('node:path');
// Deux origines fixes empêchent l'envoi des identifiants fictifs vers une URL arbitraire.
const cluster = process.env.PME_MINIKUBE === '1';
const origin = cluster ? 'https://localhost:19443' : 'https://localhost:18443';
const root = path.join(__dirname, '../.local');
const tls = path.join(root, cluster ? 'minikube' : 'https');
const accounts = path.join(root, cluster ? 'minikube/accounts' : 'auth-recette');
module.exports = {cluster, origin, tls, accounts};
