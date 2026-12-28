# #32 • Consultation publique

[Issue #32](https://github.com/mtbbuserr12/petite_maison_project/issues/32) · [Fiche de développement](../../../parties/04-interface.md) · [Démarrage](../../../../frontend/README.md)

Branche `feature/32-public-listings` depuis `a5f7c90` après la [PR #71](https://github.com/mtbbuserr12/petite_maison_project/pull/71).

Un visiteur peut parcourir les publications, ouvrir une fiche et retrouver sa page sans se connecter. Les cartes indiquent le don ou l’échange, la date et un extrait.

## Réalisation

Dans `frontend/src/app/`, `listings/listing-api.ts` traduit le contrat HTTP. `listing-card.*` affiche la carte ou la fiche. `pages/listings/` suit les paramètres de route et annule une requête dépassée avec switchMap. `app.routes.ts` déclare le détail. `auth/api-token.ts` partage le contrôle de l’UUID. Les tests de `frontend/e2e/listings.spec.ts` simulent les cas reproductibles.

## Reproduire et vérifier

Dans `frontend/`, lancer `npm.cmd ci`, `npm.cmd run build`, `npm.cmd run test:ci` et `npm.cmd run test:e2e -- --workers=2`. Avec le Community Service sur 18080, lancer `npm.cmd start`. Sur /annonces, ouvrir une fiche puis revenir à la liste. Contrôler aussi le chargement, la réponse vide, une indisponibilité, la reprise et le détail 404.

46 tests Angular et 21 scénarios Edge réussis. Couverture de 233 lignes sur 281 (82,91 %). Liste, détail et retour vérifiés contre Spring avec trois réponses 200.

Le serveur ne fournit aucun total. Une page pleine de six éléments propose la suivante, avec retour possible depuis une page vide. Les captures utilisent les données fictives de Playwright. Le contrôle réel a été rejoué après correction de l’encodage du sélecteur PowerShell.

[Catalogue sur ordinateur](catalogue.png) · [Détail sur téléphone](detail.png)
