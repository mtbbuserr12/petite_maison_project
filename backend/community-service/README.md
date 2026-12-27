# Community Service • Annonces

L’API Spring Boot 4.2.1 permet de publier, consulter, modifier et retirer un don ou un échange. Elle ne sert aucune interface graphique. Voir le [parcours de réalisation](../../docs/parties/03-community.md), le [contrat OpenAPI](../../docs/contrats/annonces.yaml) et les [résultats locaux](../../docs/preuves/03/bilan.md).

## 1. Tester le code

Utiliser PowerShell depuis la racine, avec JDK 21, Node.js 24 et Docker Desktop en mode Linux. Le Wrapper télécharge Maven 3.10.2. Docker doit pouvoir télécharger PostgreSQL et les images de Testcontainers. Aucune base locale ni instance Keycloak n’est nécessaire à cette suite.

~~~powershell
Set-Location backend/community-service
.\mvnw.cmd -v
.\mvnw.cmd -B -ntp -itr clean verify
if ($LASTEXITCODE) { throw "Échec de la validation" }
Set-Location ../..
~~~

Si un JAR est déjà utilisé, l’arrêter dans son terminal ou exécuter le contrôle dans une copie de travail distincte. La commande reconstruit le JAR, exécute Surefire et Failsafe puis contrôle la couverture. Ouvrir `backend/community-service/target/site/jacoco/index.html`. Les rapports texte sont dans `target/surefire-reports` et `target/failsafe-reports`. Le nettoyage régénère ces sorties locales.

## 2. Démarrer les dépendances

Depuis la racine, générer les paramètres aléatoires une seule fois. Le script préserve le fichier existant. Ne pas partager `.local/dev.env` ni l’affichage complet de Compose.

~~~powershell
node scripts/init-dev.cjs
docker compose --env-file .local/dev.env -f infra/compose.yaml config --quiet
docker compose --env-file .local/dev.env -f infra/compose.yaml up -d postgres keycloak
docker compose --env-file .local/dev.env -f infra/compose.yaml ps
(Invoke-RestMethod http://127.0.0.1:18081/realms/pme/.well-known/openid-configuration).issuer
~~~

Attendre le retour de l’émetteur `http://127.0.0.1:18081/realms/pme` avant la recette. Le premier import peut dépasser une minute. Si la connexion est refusée, réessayer la dernière commande. PostgreSQL écoute sur 55432. Le volume nommé conserve les bases. L’initialisation SQL s’applique au premier démarrage et Keycloak ignore un domaine déjà importé. Conserver les paramètres associés à ce volume.

### Cas d’un ancien fichier dev.env

Si Compose signale les deux variables KC_BOOTSTRAP_ADMIN_USERNAME et KC_BOOTSTRAP_ADMIN_PASSWORD manquantes, conserver le fichier existant et le volume. Une installation neuve les génère déjà. Pour un ancien environnement, la commande suivante crée un complément local aléatoire **une seule fois**. La création exclusive protège un complément existant.

~~~powershell
node -e "const fs=require('node:fs'),crypto=require('node:crypto');fs.writeFileSync('.local/keycloak-bootstrap.env',['USERNAME','PASSWORD'].map(k=>'KC_BOOTSTRAP_ADMIN_'+k+'='+crypto.randomBytes(32).toString('hex')).join('\n')+'\n',{flag:'wx',mode:0o600})"
~~~

Depuis la racine, préciser les deux fichiers pour chaque commande Compose, y compris pour le démarrage et l’arrêt. Cette vérification n’affiche aucune valeur.

~~~powershell
docker compose --env-file .local/dev.env --env-file .local/keycloak-bootstrap.env -f infra/compose.yaml config --quiet
~~~

Ces paramètres servent à l’initialisation de Keycloak. Ils ne changent pas le mot de passe d’un compte déjà présent. Ne jamais versionner les fichiers locaux.

## 3. Interroger le service

Depuis la racine, lancer `node scripts/community.cjs`. Attendre le message de démarrage. Dans un second terminal à la racine, consulter les annonces visibles.

~~~powershell
curl.exe -i "http://127.0.0.1:18080/api/listings?page=0&size=20"
curl.exe -i http://127.0.0.1:18080/api/listings/mine
~~~

Attendu avec une base neuve • 200 et tableau vide, puis 401 sans jeton. L’API utilise le rôle de domaine `membre`, l’audience `community-service` et le sujet `sub`. Le JSON de création contient par exemple `{"title":"Figurine","type":"DON","description":"Neuve"}`. Un champ propriétaire fourni par le client est refusé. Arrêter le serveur avec Ctrl+C.

## 4. Rejouer la recette authentifiée

Depuis la racine avec Compose actif et le JAR déjà construit. Ces scripts lancent leur propre serveur sur un port libre, obtiennent des jetons en mémoire et arrêtent uniquement ce serveur. Les annonces fictives retirées restent en base.

~~~powershell
node scripts/test-restart.cjs
npm.cmd install --prefix .local/bruno --ignore-scripts --no-fund --no-audit @usebruno/cli@4.4.0
node scripts/test-bruno.cjs
~~~

Le premier script vérifie la persistance entre deux démarrages du JAR. Le second fournit API_URL, ALICE_TOKEN et BOB_TOKEN à la [collection Bruno](../../tests/bruno/annonces/). Alice publie et modifie son annonce. Bob reçoit 403. Alice retire son annonce et sa consultation renvoie 404.

## 5. Arrêter le laboratoire

À la racine, `docker compose --env-file .local/dev.env -f infra/compose.yaml stop` arrête les deux services sans effacer le volume. Reprendre à la section 2 pour les relancer.

**Limite locale.** Le mode développement de Keycloak et HTTP sont réservés à la boucle locale. Ces clients techniques ne démontrent ni une connexion humaine ni PKCE. Le parcours navigateur, Nginx et HTTPS relèvent des #31 et #35.
