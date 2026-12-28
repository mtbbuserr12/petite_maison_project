# #34 • Mes annonces et contrôle de propriété

[Issue #34](https://github.com/mtbbuserr12/petite_maison_project/issues/34) · [Fiche de développement](../../../parties/04-interface.md) · [Démarrage](../../../../frontend/README.md)

Branche `feature/34-personal-listings` depuis `c41bcac` après la [PR #73](https://github.com/mtbbuserr12/petite_maison_project/pull/73).

Le membre retrouve ses annonces, modifie une publication et peut confirmer son retrait. Les annonces retirées et masquées restent dans son historique, sans commande de modification.

## Réalisation

Sous `frontend/src/app/`, `app.routes.ts` protège /mes-annonces. `listings/listing-api.ts` appelle mine, PUT et DELETE. Les pages `pages/listings/` et `pages/listing-form/` réutilisent la pagination et la validation de la création. `pages/session-page/` donne accès à la liste privée. `scripts/auth-recipe.cjs` fournit le second compte membre, distinct du modérateur.

## Reproduire et vérifier

Dans `frontend/`, exécuter `npm.cmd ci`, `npm.cmd run build`, `npm.cmd run test:ci` et `npm.cmd run test:e2e -- --workers=2`. Pour le test réel, démarrer la recette à trois comptes puis exécuter `node frontend/recette/session.cjs` à la racine. Vérifier la modification publique, annuler le retrait avec Échap, le confirmer puis relire la fiche.

53 tests Angular et 27 scénarios Edge réussis. Couverture de 381 lignes sur 416 (91,58 %). Autre membre refusé sur PUT et DELETE (403). Propriétaire accepté (200 et 204), détail retiré en 404.

Les deux cartes similaires viennent de deux essais. Le test utilise désormais l’identifiant et le titre visible pour distinguer la bonne carte du texte de confirmation. La recette réelle est exécutée séparément pour éviter un délai dépassé à la connexion.

[Liste personnelle](mine.png) · [Confirmation du retrait](withdraw.png)
