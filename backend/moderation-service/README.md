# Moderation Service

Ce second service Spring Boot est responsable des signalements et des décisions. Le Community Service garde la propriété des annonces et de leur visibilité. Les services ne partagent ni entités Java ni accès à leurs bases.

## Compiler et tester à partir de la #39

Depuis la racine, avec Java 21 et Docker Desktop en mode Linux, lancer la vérification autonome.

~~~powershell
Set-Location backend/moderation-service
.\mvnw.cmd -B -ntp -itr clean verify
~~~

Testcontainers exécute `infra/postgres/init.sql` dans PostgreSQL 17 jetable. Les tests utilisent le rôle moderation et vérifient ses privilèges. Le test de concurrence envoie deux créations identiques puis vérifie la possibilité d’un nouveau signalement après classement.

Hors test, le service exige sa base dédiée. Par défaut, il utilise `jdbc:postgresql://127.0.0.1:55432/moderation` et le rôle moderation. Les variables MODERATION_URL et MODERATION_PASSWORD permettent la configuration dans l’environnement d’exécution. Flyway exécute les migrations avant la validation du schéma par Hibernate.

## Déposer un signalement (#40)

Le [contrat HTTP](../../docs/contrats/moderation.yaml) décrit POST /api/reports. Le membre transmet uniquement listingId et reason. Spring vérifie le jeton et son audience moderation-service. L’identité de l’auteur provient du sujet du jeton. L’API refuse les propriétés JSON imprévues, les annonces invisibles, les doublons actifs et l’auto-signalement.

À la #40, le test ReportApiIT simule la vérification de l’annonce, avec de vraies requêtes HTTP, des jetons de test signés et PostgreSQL. Sans annuaire sécurisé disponible, le service répond 503. Le raccordement au Community Service relève de la #42.

## Appel interne authentifié (#42)

Suivre le [démarrage HTTPS complet](../../frontend/README.md#démarrer-en-https). Le script de préparation crée localement un identifiant confidentiel dans .local/https/internal.env pour Modération et Keycloak. Ce fichier est exclu de Git. Le client moderation-internal est limité à son compte de service. Il utilise le flux client_credentials et demande une audience community-service. Le jeton du membre n’est jamais transmis à la route interne.

Après démarrage des cinq conteneurs, utiliser le terminal disposant du certificat local et lancer `node frontend/recette/reports.cjs` depuis la racine. Le scénario vérifie deux membres distincts et un modérateur, puis retire l’annonce témoin. La publication masquée reste en base.

## Reprendre un masquage interrompu (#44)

Une décision HIDE est inscrite dans PostgreSQL avant l’appel réseau. Le client interne limite la connexion à trois secondes et la lecture à cinq secondes par appel. Si la confirmation n’arrive pas, Modération conserve HIDE_FAILED et renvoie 503. Le même modérateur peut renvoyer HIDE. L’identifiant initial est conservé et le PUT portant sur une annonce déjà masquée ne modifie plus sa version. Il n’y a pas de boucle de relance automatique.

Sur la recette locale exclusivement, lancer `node frontend/recette/reports.cjs --incident` depuis la racine avec le certificat configuré. Cette variante suspend brièvement pme-moderation-community-1 puis le réactive avant la relance. En cas d’interruption forcée, vérifier le statut avec `docker ps` et, si nécessaire, réactiver ce conteneur avec `docker unpause pme-moderation-community-1`.

## Recette finale (#46)

Depuis la racine, dans le terminal configuré pour le certificat et sur le projet isolé pme-moderation uniquement, `node frontend/recette/reports.cjs --incident --restart` provoque un délai dépassé puis redémarre les deux services Java après confirmation. Les données PostgreSQL restent en place. Le scénario vérifie à nouveau les deux décisions, la liste et les deux détails. [Bilan et contrôles](../../docs/preuves/05/46/README.md).

## Historique du démarrage sans base (#37)

La première compilation nécessite un JDK 21 et l’accès à Maven Central. Aucun serveur de données ni d’identité n’est nécessaire à cette étape.

Depuis la racine dans PowerShell, exécuter chaque commande après réussite de la précédente.

~~~powershell
Set-Location backend/moderation-service
.\mvnw.cmd -v
.\mvnw.cmd -B -ntp -itr clean verify
java -jar target/moderation-service-0.0.1-SNAPSHOT.jar
~~~

Le Wrapper sélectionne Maven 3.10.2. La vérification compile, lance les tests, produit le JAR puis vérifie la couverture des lignes avec JaCoCo (seuil de 80 %). Le rapport HTML est disponible dans `target/site/jacoco/index.html`. Sous Linux, utiliser `sh ./mvnw` à la place de `.\mvnw.cmd`.

Depuis un autre terminal, contrôler la réponse locale.

~~~powershell
curl.exe -s -o NUL -w "%{http_code}" http://127.0.0.1:18084/
~~~

Une réponse 404 confirme que le serveur répond et que la racine ne publie aucune ressource. Le test démarre sa propre instance sur un port libre. Arrêter le processus manuel avec Ctrl+C avant de reconstruire le JAR.

[Étapes de la partie 05](../../docs/parties/05-moderation.md) · [Preuves de démarrage](../../docs/preuves/05/37/README.md)
