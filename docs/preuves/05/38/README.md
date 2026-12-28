# #38 • Règles de signalement et de décision

[Issue #38](https://github.com/mtbbuserr12/petite_maison_project/issues/38) · [Commit a350cbb](https://github.com/mtbbuserr12/petite_maison_project/commit/a350cbb) · [Partie 05](../../../parties/05-moderation.md) · [Démarrage](../../../../backend/moderation-service/README.md)

28/12/2026 • Branche `feature/38-report-domain` depuis `faa2951`.

Le domaine exige un motif et deux membres distincts. Un classement termine le signalement. Un masquage reste actif tant que le Community Service ne le confirme pas.

## Fichiers et responsabilités

Sous `backend/moderation-service/src/main/java/fr/cesi/pme/moderation/domain/`, `Report.java` contrôle les transitions et `Decision.java` conserve l’action, son identifiant, la date et le modérateur. `src/test/java/fr/cesi/pme/moderation/domain/ReportTest.java` couvre les règles sans dépendance réseau.

## Reproduire

Depuis backend/moderation-service/, lancer `.\mvnw.cmd -B -ntp -itr clean verify`. Consulter les résultats sous target/ et le rapport JaCoCo dans target/site/jacoco/.



[PR #78 et contrôles](https://github.com/mtbbuserr12/petite_maison_project/pull/78) · [Issue précédente intégrée en faa2951](https://github.com/mtbbuserr12/petite_maison_project/commit/faa2951)

## Résultats

11 tests réussis, dont 10 cas de domaine. JaCoCo couvre 43 lignes sur 44. Auto-signalement, motif blanc et décision contradictoire refusés.

Une nouvelle tentative identique garde la décision initiale. La garantie contre deux créations concurrentes relève de l’index PostgreSQL de la #39.

## Suite

Après fusion, persister les signalements et tester leur isolation en #39.
