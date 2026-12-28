# #37 • Initialisation du Moderation Service

[Issue #37](https://github.com/mtbbuserr12/petite_maison_project/issues/37) · [Commit d6103ac](https://github.com/mtbbuserr12/petite_maison_project/commit/d6103ac) · [Partie 05](../../../parties/05-moderation.md) · [Démarrage](../../../../backend/moderation-service/README.md)

28/12/2026 • Branche `feature/37-init-moderation-service` depuis `8a8f784`.

Le second service Spring Boot démarre indépendamment du Community Service. La vérification de cette première version ne demande ni base de données ni connexion à Keycloak.

## Fichiers et responsabilités

Dans `backend/moderation-service/`, chaque fichier a un rôle précis.

| Chemin | Responsabilité |
|---|---|
| `pom.xml` | Java 21, Spring Boot 4.2.1, Web MVC, JUnit et JaCoCo 0.8.16. Seuil de 80 % des lignes. |
| `mvnw`, `mvnw.cmd`, `.mvn/wrapper/maven-wrapper.properties` | Sélectionner Maven 3.10.2. Les fichiers proviennent du premier service et ont été comparés par empreinte. |
| `.gitattributes` | Conserver les fins de ligne propres à chaque lanceur. |
| `src/main/java/fr/cesi/pme/moderation/ModerationServiceApplication.java` | Point d’entrée Java et démarrage Spring. |
| `src/main/resources/application.yml` | Nom de l’application et écoute locale par défaut sur 18084. |
| `src/test/java/fr/cesi/pme/moderation/ModerationServiceApplicationTest.java` | Appeler le vrai point d’entrée sur un port aléatoire et demander la racine en HTTP. |

À la racine, `.github/workflows/ci.yml` ajoute la vérification « Service de modération » et l’artefact `moderation-reports`. Les contrôles Angular et Community restent indépendants.

## Reproduire

Depuis backend/moderation-service/, lancer `.\mvnw.cmd -B -ntp -itr clean verify`. Démarrer le JAR puis interroger la racine dans un autre terminal comme indiqué dans le README du service.

La #36 est clôturée. La [PR #76](https://github.com/mtbbuserr12/petite_maison_project/pull/76) a été fusionnée et la [CI de main](https://github.com/mtbbuserr12/petite_maison_project/actions/runs/52387957438) a réussi avant création de la branche. Les options Maven imposent le mode non interactif, réduisent les messages de téléchargement et ignorent les dépôts introduits par les dépendances transitives.

## Résultats

Compilation réussie et 1 test HTTP réussi. JaCoCo mesure 3 lignes couvertes sur 3 dans la classe de démarrage. Le JAR autonome répond 404 sur la racine du port 18084. Le processus de test a été arrêté.

Le premier verify attendait des tests Failsafe absents. Leur configuration est reportée à la #39. La vérification échoue toujours si aucun test unitaire ne s’exécute. La couverture actuelle concerne uniquement le démarrage.

## Suite

Après fusion de la #37, développer les règles de signalement et de décision en #38.
