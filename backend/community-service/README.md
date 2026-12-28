# Community Service • Annonces

Depuis la racine du dépôt, dans PowerShell avec un JDK 21. Le premier lancement télécharge Maven et les dépendances depuis Maven Central.

~~~powershell
Set-Location backend/community-service
.\mvnw.cmd -v
.\mvnw.cmd verify
java -jar target/community-service-0.0.1-SNAPSHOT.jar --server.address=127.0.0.1 --server.port=8080
~~~

Vérifier que le Wrapper utilise Java 21 et Maven 3.10.2. La commande `verify` compile, teste le contexte sur un port libre et produit le JAR. Les rapports sont dans `target/surefire-reports/`.

Attendre `Started CommunityServiceApplication`, puis lancer dans un autre terminal PowerShell, depuis n’importe quel dossier, `curl.exe -i http://127.0.0.1:8080/`. Le statut **404** est attendu pour la #19 car aucune route métier n’existe encore. Si 8080 est occupé, utiliser `--server.port=0` et reprendre le port indiqué par Tomcat dans l’URL. Arrêter le serveur avec Ctrl+C.

Ce démarrage ne nécessite ni PostgreSQL ni Keycloak.
