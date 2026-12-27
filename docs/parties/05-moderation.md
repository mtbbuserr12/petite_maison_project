# Partie 05 — Moderation Service

[Sommaire des six parties](../SOMMAIRE.md) · [Plan complet](../07-PLAN.md) · [Matrice CESI](../08-VALIDATION-CESI.md)

**Travaux prévus.** Les chemins et les contrôles ci-dessous restent à réaliser.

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

Depuis le futur service, `.\mvnw.cmd verify` vérifiera les règles et la persistance. Rejouer ensuite les appels des deux API et la disparition publique. Voir [le flux de décision](../05-ARCHITECTURE.md) et [la procédure de coopération](../07-PLAN.md). Aucun scénario interservice n’a été exécuté.
