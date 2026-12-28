# #39 • Persistance et isolation de Modération

[Issue #39](https://github.com/mtbbuserr12/petite_maison_project/issues/39) · [Commit fb0a875](https://github.com/mtbbuserr12/petite_maison_project/commit/fb0a875) · [Partie 05](../../../parties/05-moderation.md) · [Démarrage](../../../../backend/moderation-service/README.md)

28/12/2026 • Branche `feature/39-moderation-database` depuis `81c7ce4`.

PostgreSQL stocke le signalement et son éventuelle décision dans une ligne. Un index unique partiel protège les créations simultanées pour un même membre et une même annonce.

## Fichiers et responsabilités

Sous `backend/moderation-service/`, `pom.xml` active Flyway, JPA, Failsafe et Testcontainers. `src/main/resources/application.yml` pointe sur la base moderation. `db/migration/V1__init.sql` définit les contraintes. Dans le package `fr.cesi.pme.moderation`, `application/ReportRepository.java` isole la persistance, `infrastructure/ReportEntity.java` et `JpaReportRepository.java` gèrent les écritures et le verrou de décision. `TestDatabase.java` réutilise le script Compose. `ReportIT.java` vérifie les accès et la concurrence.

## Reproduire

Depuis backend/moderation-service/, lancer `.\mvnw.cmd -B -ntp -itr clean verify`. Consulter les résultats sous target/ et le rapport JaCoCo dans target/site/jacoco/.

Docker doit être disponible. Les tests interrogent les privilèges CONNECT dans les deux sens et vérifient la relecture des décisions de classement et de masquage.

[PR #79 et contrôles](https://github.com/mtbbuserr12/petite_maison_project/pull/79) · [Issue précédente intégrée en 81c7ce4](https://github.com/mtbbuserr12/petite_maison_project/commit/81c7ce4)

## Résultats

14 tests réussis, 75 lignes couvertes sur 76. Deux créations simultanées donnent une seule insertion. Un classement autorise un nouveau signalement. Flyway ne rejoue aucune migration déjà appliquée.

Les deux rôles applicatifs sont privés du droit de connexion à la base de l’autre service. Les essais utilisent deux instances jetables séparées pour les phases Maven.

## Suite

Après fusion, exposer le dépôt de signalement authentifié en #40.
