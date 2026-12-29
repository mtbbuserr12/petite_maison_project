# #43 • Classement et masquage confirmé

[Issue #43](https://github.com/mtbbuserr12/petite_maison_project/issues/43) · [Commit 395465b](https://github.com/mtbbuserr12/petite_maison_project/commit/395465b) · [Partie 05](../../../parties/05-moderation.md) · [Démarrage](../../../../backend/moderation-service/README.md)

29/12/2026 • Branche `feature/43-report-decisions` depuis `e902bfc`.

Le classement clôt le dossier sans modifier la publication. Le masquage est confirmé après réponse 204 de la route interne protégée. Seul Annonces change la visibilité.

## Fichiers et responsabilités

Annonces ajoute `Listing.hide`, `ListingService.hide`, la lecture interne dans `ListingRepository`, `JpaListingRepository` et le PUT dans `InternalListingController` protégé par `SecurityConfig`. Modération utilise `ReportService`, `ListingDirectory` et `CommunityClient`. `ListingApiIT`, `ReportApiIT`, `CommunityClientTest` et `frontend/recette/reports.cjs` contrôlent le [contrat interne](../../../contrats/interne.yaml).

## Reproduire

Depuis la racine, suivre le guide HTTPS. Lancer `node scripts/build-https.cjs` avec les deux API arrêtées, redémarrer Compose, puis lancer `node frontend/recette/reports.cjs` dans le terminal configuré.



[PR #83 et contrôles](https://github.com/mtbbuserr12/petite_maison_project/pull/83) · [Issue précédente intégrée en e902bfc](https://github.com/mtbbuserr12/petite_maison_project/commit/e902bfc)

## Résultats

22 tests réussis par service. Couverture de 140 lignes sur 143 et 178 sur 182. En HTTPS, membre refusé (403), masquage confirmé deux fois sans doublon, détail à 404, autre annonce à 200.

Le test PostgreSQL vérifie une seule modification de version pour deux demandes identiques. Une perte de réponse après écriture exige une reprise contrôlée en #44.

## Suite

Après fusion, simuler les défaillances et vérifier les relances en #44.
