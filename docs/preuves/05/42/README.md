# #42 • Identité technique entre les deux services

[Issue #42](https://github.com/mtbbuserr12/petite_maison_project/issues/42) · [Commit ac47b02](https://github.com/mtbbuserr12/petite_maison_project/commit/ac47b02) · [Partie 05](../../../parties/05-moderation.md) · [Démarrage](../../../../backend/moderation-service/README.md)

29/12/2026 • Branche `feature/42-secure-service-communication` depuis `4a0eef2`.

Modération récupère un jeton de compte de service et consulte le propriétaire auprès d’Annonces. Une annonce invisible ne peut pas être signalée. Le navigateur n’accède jamais à cette route interne.

## Fichiers et responsabilités

`scripts/auth-recipe.cjs` prépare les audiences et le client confidentiel. `scripts/build-https.cjs` vérifie les deux JAR. `infra/compose.https.yaml` et `infra/nginx/default.conf` assemblent la recette. Annonces protège `web/InternalListingController.java` dans `security/SecurityConfig.java`. Modération appelle cette route avec `infrastructure/CommunityClient.java`. `ListingApiIT.java`, `CommunityClientTest.java`, `scripts/test-https.cjs` et `frontend/recette/reports.cjs` couvrent le parcours.

## Reproduire

Depuis la racine, suivre le démarrage HTTPS de frontend/README.md. Puis exécuter `node scripts/test-https.cjs` et `node frontend/recette/reports.cjs` dans le terminal configuré pour le certificat local.

Le compte technique possède une audience community-service. Le client Angular peut présenter ses jetons aux deux API publiques. Le client technique ne reçoit aucun rôle de membre. L’API vérifie à la fois la signature, l’émetteur, l’audience et le client autorisé pour la route interne. Voir le [diagramme de séquence](../../../05-ARCHITECTURE.md).

[PR #82 et contrôles](https://github.com/mtbbuserr12/petite_maison_project/pull/82) · [Issue précédente intégrée en 4a0eef2](https://github.com/mtbbuserr12/petite_maison_project/commit/4a0eef2)

## Résultats

22 tests réussis par service. En HTTPS, route interne 404, anonyme 401, auto-signalement 403, annonce inconnue 404, création 201, doublon 409. Après classement, l’annonce reste visible.

Un test interne laissait une annonce en ligne. Le retrait a été ajouté et les deux tests de lecture concernés repassent. Le nouveau projet Compose conserve les anciens volumes séparés.

## Suite

Après fusion, appliquer la décision de masquage en #43.
