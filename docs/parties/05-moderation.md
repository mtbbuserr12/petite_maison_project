# Partie 05 — Moderation Service

[Sommaire des six parties](../SOMMAIRE.md) · [Plan complet](../07-PLAN.md) · [Matrice CESI](../08-VALIDATION-CESI.md)

[Démarrer le service](../../backend/moderation-service/README.md) · [Architecture et responsabilités](../05-ARCHITECTURE.md)

Le tableau indique le périmètre des dix Issues. Les réalisations vérifiées figurent dans le journal par Issue ci-dessous.

| Issue | Étape | Objectif | Fichiers et vérification attendue |
|---|---|---|---|
| [#37](https://github.com/mtbbuserr12/petite_maison_project/issues/37) | Initialiser le service | Créer le second projet Java 21 dans backend/moderation-service/. | Wrapper et test de contexte indépendants. |
| [#38](https://github.com/mtbbuserr12/petite_maison_project/issues/38) | Définir le domaine | Modéliser Report, le motif et les décisions dans domain/. | JUnit rejette motif vide, auto-signalement et doublon actif. |
| [#39](https://github.com/mtbbuserr12/petite_maison_project/issues/39) | Isoler les données | Ajouter Flyway et JPA pour la base moderation. | Migrations dans src/main/resources/db/migration/. Vérifier l’isolation avec Testcontainers. |
| [#40](https://github.com/mtbbuserr12/petite_maison_project/issues/40) | Enregistrer un signalement | Exposer POST /api/reports via web/ et application/. | Tester signalement valide, refus et doublon 409. |
| [#41](https://github.com/mtbbuserr12/petite_maison_project/issues/41) | Consulter et décider | Protéger la file et le traitement par rôle modérateur. | Contrôleur et configuration Spring Security. Un membre ordinaire reçoit 403. |
| [#42](https://github.com/mtbbuserr12/petite_maison_project/issues/42) | Sécuriser les échanges | Définir l’API interne entre les deux services et son audience. | Contrat dans docs/contrats/. Tester l’identité de service et le refus de l’accès public. |
| [#43](https://github.com/mtbbuserr12/petite_maison_project/issues/43) | Classer ou masquer | Transmettre la décision et contrôler la visibilité dans Annonces. | Les deux domaines restent séparés. Vérifier classement sans masquage, puis retrait de la liste et 404. |
| [#44](https://github.com/mtbbuserr12/petite_maison_project/issues/44) | Gérer les reprises | Conserver une décision unique après délai dépassé ou réponse perdue. | Tester une relance après masquage sans double effet. |
| [#45](https://github.com/mtbbuserr12/petite_maison_project/issues/45) | Créer les vues Angular | Ajouter les pages de signalement et de traitement. | frontend/src/app/reports/. Vérifier les rôles et le retour utilisateur. |
| [#46](https://github.com/mtbbuserr12/petite_maison_project/issues/46) | Valider US05 à US08 | Exécuter le parcours complet avec incident puis reprise. | Conserver demandes, décisions et contre-tests dans docs/preuves/05/. |

## Vérification prévue

Depuis backend/moderation-service/, `.\mvnw.cmd verify` contrôle le démarrage. Les règles et la persistance suivront en #38 et #39. Rejouer ensuite les appels des deux API et la disparition publique. Voir [le flux de décision](../05-ARCHITECTURE.md) et [la procédure de coopération](../07-PLAN.md). Aucun scénario interservice n’a été exécuté.

## #37 • Initialisation du Moderation Service

Le second service Spring Boot démarre indépendamment du Community Service. La vérification de cette première version ne demande ni base de données ni connexion à Keycloak.

Compilation réussie et 1 test HTTP réussi. JaCoCo mesure 3 lignes couvertes sur 3 dans la classe de démarrage. Le JAR autonome répond 404 sur la racine du port 18084. Le processus de test a été arrêté.

[Issue #37](https://github.com/mtbbuserr12/petite_maison_project/issues/37) · [Commit d6103ac](https://github.com/mtbbuserr12/petite_maison_project/commit/d6103ac) · [Fichiers, commandes et résultats](../preuves/05/37/README.md)

## #38 • Règles de signalement et de décision

Le domaine exige un motif et deux membres distincts. Un classement termine le signalement. Un masquage reste actif tant que le Community Service ne le confirme pas.

11 tests réussis, dont 10 cas de domaine. JaCoCo couvre 43 lignes sur 44. Auto-signalement, motif blanc et décision contradictoire refusés.

[Issue #38](https://github.com/mtbbuserr12/petite_maison_project/issues/38) · [Commit a350cbb](https://github.com/mtbbuserr12/petite_maison_project/commit/a350cbb) · [Fichiers, commandes et résultats](../preuves/05/38/README.md)
