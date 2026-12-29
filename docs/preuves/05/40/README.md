# #40 • Dépôt authentifié des signalements

[Issue #40](https://github.com/mtbbuserr12/petite_maison_project/issues/40) · [Commit f11c33a](https://github.com/mtbbuserr12/petite_maison_project/commit/f11c33a) · [Partie 05](../../../parties/05-moderation.md) · [Démarrage](../../../../backend/moderation-service/README.md)

28/12/2026 • Branche `feature/40-report-api` depuis `33f7f57`.

POST /api/reports identifie le membre par le sujet du JWT vérifié. Le corps contient uniquement listingId et reason. Le serveur consulte le propriétaire avant tout enregistrement.

## Fichiers et responsabilités

Sous `backend/moderation-service/`, `pom.xml`, `application.yml` et `security/SecurityConfig.java` activent la validation du JWT. `web/ReportController.java`, `JsonConfig.java` et `ApiErrors.java` traduisent HTTP. `application/ReportService.java` coordonne `ListingDirectory` et `ReportRepository`. `infrastructure/JpaReportRepository.java` traduit la contrainte de doublon. `ReportApiIT.java` vérifie les échanges. Voir le [contrat](../../../contrats/moderation.yaml).

## Reproduire

Depuis backend/moderation-service/, lancer `.\mvnw.cmd -B -ntp -itr clean verify`. Consulter les résultats sous target/ et le rapport JaCoCo dans target/site/jacoco/.



[PR #80 et contrôles](https://github.com/mtbbuserr12/petite_maison_project/pull/80) · [Issue précédente intégrée en 33f7f57](https://github.com/mtbbuserr12/petite_maison_project/commit/33f7f57)

## Résultats

17 tests réussis, 125 lignes couvertes sur 128. Création 201 et auteur relu en base. Les refus 400, 401, 403, 404, 409 et 503 sont vérifiés.

La vérification de l’annonce est simulée dans ReportApiIT. En dehors du test, le client refuse toute écriture sans raccordement sécurisé. Celui-ci est prévu en #42.

## Suite

Après fusion, réserver la file et le traitement aux modérateurs en #41.
