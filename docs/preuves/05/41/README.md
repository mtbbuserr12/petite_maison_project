# #41 • File et décisions du modérateur

[Issue #41](https://github.com/mtbbuserr12/petite_maison_project/issues/41) · [Commit 9326a87](https://github.com/mtbbuserr12/petite_maison_project/commit/9326a87) · [Partie 05](../../../parties/05-moderation.md) · [Démarrage](../../../../backend/moderation-service/README.md)

29/12/2026 • Branche `feature/41-moderator-api` depuis `0eaf2e6`.

La consultation de la file paginée, le détail et la décision exigent le rôle moderateur. Les vues HTTP excluent les identités de l’auteur et du modérateur.

## Fichiers et responsabilités

Dans `backend/moderation-service`, `security/SecurityConfig.java` contrôle les rôles, `application/ReportService.java` borne la pagination, `web/ReportController.java` retourne la vue publique du dossier au modérateur et `web/ApiErrors.java` traduit les conflits. `ReportApiIT.java` teste le [contrat des signalements](../../../contrats/moderation.yaml).

## Reproduire

Depuis backend/moderation-service/, lancer `.\mvnw.cmd -B -ntp -itr clean verify`. Consulter les résultats sous target/ et le rapport JaCoCo dans target/site/jacoco/.

Avec le rôle modérateur, lire `GET /api/reports?page=0&size=20` puis `GET /api/reports/{id}`. Envoyer `PUT /api/reports/{id}/decision` avec le champ action égal à DISMISS ou HIDE. La décision et le statut sont relus dans la base dédiée.

[PR #81 et contrôles](https://github.com/mtbbuserr12/petite_maison_project/pull/81) · [Issue précédente intégrée en 0eaf2e6](https://github.com/mtbbuserr12/petite_maison_project/commit/0eaf2e6)

## Résultats

20 tests réussis, 141 lignes couvertes sur 144. Membre refusé sur les trois routes (403). Classement 200, décision contraire 409 et demande de masquage en attente 202.

Seul le classement termine le dossier à cette étape. La visibilité des annonces reste sous la responsabilité du Community Service.

## Suite

Après fusion, établir la communication interservices authentifiée en #42.
