# #33 • Publication d’une annonce

[Issue #33](https://github.com/mtbbuserr12/petite_maison_project/issues/33) · [Fiche de développement](../../../parties/04-interface.md) · [Démarrage](../../../../frontend/README.md)

Branche `feature/33-create-listing` depuis `6433d0f` après la [PR #72](https://github.com/mtbbuserr12/petite_maison_project/pull/72).

Depuis Ma session ou Annonces, un membre peut proposer un don ou un échange. Le formulaire contient le type, le titre et une description facultative. Spring déduit le propriétaire du jeton.

## Réalisation

Dans `frontend/src/app/`, `pages/listing-form/` utilise Reactive Forms et des libellés accessibles. `listings/listing-api.ts` envoie le POST. `app.routes.ts` réserve /publier au rôle membre et `auth/session.ts` quitte les pages privées à l’expiration. Les tests de `auth/session.spec.ts` contrôlent les deux types, le double clic et la conservation des champs après un refus.

## Reproduire et vérifier

Depuis `frontend/`, lancer `npm.cmd ci`, `npm.cmd run build`, `npm.cmd run test:ci` et `npm.cmd run test:e2e -- --workers=2`. Avec Angular en mode recette et Keycloak sur 18082, exécuter `node frontend/recette/session.cjs` à la racine. Essayer un titre blanc puis publier et suivre le lien vers les annonces.

50 tests Angular et 24 scénarios Edge réussis. Couverture de 289 lignes sur 338 (85,50 %). Échange publié avec 201 après renouvellement, confirmation et visibilité vérifiées dans la liste.

Le premier contrôle du retrait de la donnée de test appelait le statut Fetch comme une méthode. Le script lit désormais la propriété numérique. Ce retrait sert uniquement au nettoyage de la recette.

[Formulaire dans Edge](form.png) · [Confirmation](published.png)
