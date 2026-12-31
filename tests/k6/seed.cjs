'use strict';
// Ajouter au plus six annonces de démonstration, sans modifier les annonces existantes.
process.env.PME_MINIKUBE = '1';
const { launch } = require('../../frontend/recette/browser.cjs');
const { login, request } = require('../../frontend/recette/reports.cjs');
const titles = ['La forêt des brumes', 'Le grimoire oublié', 'Le château des ombres',
  'Les veilleurs de nuit', 'Le secret de la crypte', 'La dernière lanterne'];

async function seed() {
  const route = '/api/listings';
  const page = await request(null,'GET',route,200);
  const missing = titles.filter(title=>!page.some(item=>item.title===title));
  if(!missing.length) return;
  const browser = await launch(true);
  try {
    const member = await login(browser,'membre');
    for (const title of missing) {
      await request(member,'POST',route,201,{title,type:'DON',description:'Livre de démonstration CESI.'});
    }
  } finally { await browser.close(); }
}
seed().catch(()=>{console.error('Vérifier la recette HTTPS de pme-demo.');process.exitCode=1;});
