# Partie 05 — Moderation Service

[Sommaire des six parties](../SOMMAIRE.md) · [Plan complet](../07-PLAN.md) · [Matrice CESI](../08-VALIDATION-CESI.md)

[Démarrer le service](../../backend/moderation-service/README.md) · [Architecture et responsabilités](../05-ARCHITECTURE.md)

**[Bilan de la partie 05 et démonstration](../preuves/05/46/README.md)**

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

## Validation de bout en bout

Depuis backend/moderation-service/, `.\mvnw.cmd verify` contrôle le démarrage, les règles et la persistance avec PostgreSQL jetable. Rejouer ensuite les appels des deux API et la disparition publique. Voir [le flux de décision](../05-ARCHITECTURE.md) et [la procédure de coopération](../07-PLAN.md). La [recette #46](../preuves/05/46/README.md) regroupe les résultats par profil, les PR, les commandes et le contrôle du redémarrage.

## #37 • Initialisation du Moderation Service

Le second service Spring Boot démarre indépendamment du Community Service. La vérification de cette première version ne demande ni base de données ni connexion à Keycloak.

Compilation réussie et 1 test HTTP réussi. JaCoCo mesure 3 lignes couvertes sur 3 dans la classe de démarrage. Le JAR autonome répond 404 sur la racine du port 18084. Le processus de test a été arrêté.

[Issue #37](https://github.com/mtbbuserr12/petite_maison_project/issues/37) · [Commit d6103ac](https://github.com/mtbbuserr12/petite_maison_project/commit/d6103ac) · [Fichiers, commandes et résultats](../preuves/05/37/README.md)

## #38 • Règles de signalement et de décision

Le domaine exige un motif et deux membres distincts. Un classement termine le signalement. Un masquage reste actif tant que le Community Service ne le confirme pas.

11 tests réussis, dont 10 cas de domaine. JaCoCo couvre 43 lignes sur 44. Auto-signalement, motif blanc et décision contradictoire refusés.

[Issue #38](https://github.com/mtbbuserr12/petite_maison_project/issues/38) · [Commit a350cbb](https://github.com/mtbbuserr12/petite_maison_project/commit/a350cbb) · [Fichiers, commandes et résultats](../preuves/05/38/README.md)

## #39 • Persistance et isolation de Modération

PostgreSQL stocke le signalement et son éventuelle décision dans une ligne. Un index unique partiel protège les créations simultanées pour un même membre et une même annonce.

14 tests réussis, 75 lignes couvertes sur 76. Deux créations simultanées donnent une seule insertion. Un classement autorise un nouveau signalement. Flyway ne rejoue aucune migration déjà appliquée.

[Issue #39](https://github.com/mtbbuserr12/petite_maison_project/issues/39) · [Commit fb0a875](https://github.com/mtbbuserr12/petite_maison_project/commit/fb0a875) · [Fichiers, commandes et résultats](../preuves/05/39/README.md)

## #40 • Dépôt authentifié des signalements

POST /api/reports identifie le membre par le sujet du JWT vérifié. Le corps contient uniquement listingId et reason. Le serveur consulte le propriétaire avant tout enregistrement.

17 tests réussis, 125 lignes couvertes sur 128. Création 201 et auteur relu en base. Les refus 400, 401, 403, 404, 409 et 503 sont vérifiés.

[Issue #40](https://github.com/mtbbuserr12/petite_maison_project/issues/40) · [Commit f11c33a](https://github.com/mtbbuserr12/petite_maison_project/commit/f11c33a) · [Fichiers, commandes et résultats](../preuves/05/40/README.md)

## #41 • File et décisions du modérateur

La consultation de la file paginée, le détail et la décision exigent le rôle moderateur. Les vues HTTP excluent les identités de l’auteur et du modérateur.

20 tests réussis, 141 lignes couvertes sur 144. Membre refusé sur les trois routes (403). Classement 200, décision contraire 409 et demande de masquage en attente 202.

[Issue #41](https://github.com/mtbbuserr12/petite_maison_project/issues/41) · [Commit 9326a87](https://github.com/mtbbuserr12/petite_maison_project/commit/9326a87) · [Fichiers, commandes et résultats](../preuves/05/41/README.md)

## #42 • Identité technique entre les deux services

Modération récupère un jeton de compte de service et consulte le propriétaire auprès d’Annonces. Une annonce invisible ne peut pas être signalée. Le navigateur n’accède jamais à cette route interne.

22 tests réussis par service. En HTTPS, route interne 404, anonyme 401, auto-signalement 403, annonce inconnue 404, création 201, doublon 409. Après classement, l’annonce reste visible.

[Issue #42](https://github.com/mtbbuserr12/petite_maison_project/issues/42) · [Commit ac47b02](https://github.com/mtbbuserr12/petite_maison_project/commit/ac47b02) · [Fichiers, commandes et résultats](../preuves/05/42/README.md)

## #43 • Classement et masquage confirmé

Le classement clôt le dossier sans modifier la publication. Le masquage est confirmé après réponse 204 de la route interne protégée. Seul Annonces change la visibilité.

22 tests réussis par service. Couverture de 140 lignes sur 143 et 178 sur 182. En HTTPS, membre refusé (403), masquage confirmé deux fois sans doublon, détail à 404, autre annonce à 200.

[Issue #43](https://github.com/mtbbuserr12/petite_maison_project/issues/43) · [Commit 395465b](https://github.com/mtbbuserr12/petite_maison_project/commit/395465b) · [Fichiers, commandes et résultats](../preuves/05/43/README.md)

## #44 • Reprise après perte de confirmation

Une absence de réponse ne vaut pas confirmation. Le dossier garde le statut HIDE_FAILED et la décision initiale. La nouvelle tentative du même modérateur utilise sa référence stable.

23 tests réussis, 182 lignes couvertes sur 186. Suspension réelle, 503 en 5 067 ms et échec relu. Après reprise, 200 puis détail 404. Les cinq conteneurs fonctionnent à nouveau.

[Issue #44](https://github.com/mtbbuserr12/petite_maison_project/issues/44) · [Commit 4bcd85c](https://github.com/mtbbuserr12/petite_maison_project/commit/4bcd85c) · [Fichiers, commandes et résultats](../preuves/05/44/README.md)

## #45 • Signalement et file de modération dans Angular

Un membre signale une annonce depuis son détail. Un modérateur accède à une file paginée depuis Ma session, consulte l’annonce, classe le signalement ou confirme le masquage au clavier. Un échec de confirmation permet de relancer la décision.

Compilation réussie, 63 tests Angular, 91,90 % des lignes et 30 tests Playwright réussis. En HTTPS, motif vide refusé, dépôt 201, classement suivi de 200, annulation au clavier puis masquage confirmé et lecture 404. Aucune violation axe détectée sur le formulaire mobile, la file et le dialogue sur tablette.

[Issue #45](https://github.com/mtbbuserr12/petite_maison_project/issues/45) · [Commit e5bdbc9](https://github.com/mtbbuserr12/petite_maison_project/commit/e5bdbc9) · [Fichiers, commandes et résultats](../preuves/05/45/README.md)

## #46 • Bilan et recette de la modération, US05 à US08

Deux membres, un modérateur et un visiteur vérifient le parcours de bout en bout. La recette couvre la panne de Community, la relance depuis Angular et la conservation des décisions après redémarrage des deux services.

141 tests réussis, dont 22 pour Community, 23 pour Modération, 63 pour Angular et 33 avec Playwright. Recettes HTTPS réussies. Après un 503 en 5 064 ms, relance réussie. Après redémarrage, décisions conservées, annonce masquée à 404 et témoin à 200. Aucun échec axe sur les quatre écrans contrôlés.

[Issue #46](https://github.com/mtbbuserr12/petite_maison_project/issues/46) · [Commit 2afb623](https://github.com/mtbbuserr12/petite_maison_project/commit/2afb623) · [Fichiers, commandes et résultats](../preuves/05/46/README.md)
