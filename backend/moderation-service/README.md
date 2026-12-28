# Moderation Service

Ce second service Spring Boot sera responsable des signalements et des décisions. Le Community Service garde la propriété des annonces et de leur visibilité. Les services ne partagent ni entités Java ni accès à leurs bases.

## Démarrer la version initiale (#37)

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
