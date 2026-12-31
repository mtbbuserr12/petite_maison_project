# La Petite Maison de l’Épouvante

Journal technique • De la conception à la validation de la V1

Projet individuel CESI · Superviser et assurer le développement des applications logicielles. Bilan en page 2. Les fiches historiques retracent les essais du 17 décembre 2026 jusqu’au commit caafd09.

Poste vérifié → Dépôt synchronisé → Identité testée → API Annonces testée

## Résultats de la première édition

| Mesure | Résultat observé |
|---|---|
| Environnement | 11 contrôles réussis, code de sortie 0 |
| Identité | Deux comptes fictifs acceptés, mauvais mot de passe refusé |
| Kubernetes | Deux pods distincts testés en HTTPS, puis retour au service HTTP |
| GitHub | Sept commits et trois envois réussis sur main |
| Prochain besoin | US03, refuser une annonce dont le titre est vide |

## Parcours de lecture

Le sommaire des six parties est calculé à partir du suivi lors de la génération du PDF.

> Les commandes partent de la racine petite_maison_project dans PowerShell. Les blocs de lecture peuvent être rejoués. Les actions qui modifient Git, Docker ou Kubernetes sont signalées. Les exemples futurs ne constituent pas des résultats de test.

# 01   Le parcours d’une annonce

Un membre propose une figurine. Un autre signale l’annonce. Un modérateur décide de la masquer. Le visiteur ne doit plus pouvoir la consulter. Le paiement, la livraison et la synchronisation des magasins restent hors du prototype.

## Architecture cible · Lecture de gauche à droite

Navigateur Angular → Nginx en HTTPS → API Annonces → Base annonces

Navigateur Angular → Nginx en HTTPS → API Modération → Base modération

Connexion Angular → Keycloak → Base identité

Les trois bases appartiennent à une même instance PostgreSQL. Chaque API Spring Boot valide le jeton avec Spring Security. Nginx sert le site et distribue les requêtes. Le contrôleur traduit HTTP, la couche application coordonne les appels et le domaine applique les règles.

## Qui décide du masquage ?

Modérateur → Modération vérifie le rôle → Appel REST interne → Annonces masque

Modération possède le signalement et la décision. Annonces contrôle la visibilité et reste seule à écrire dans sa base. Une réponse perdue doit pouvoir être redemandée sans créer une seconde décision.

| Scénario futur | Résultat à démontrer |
|---|---|
| US03 · création valide | 201, propriétaire issu du jeton |
| US03 · titre vide | 400, aucune annonce enregistrée |
| US06 · membre ordinaire | 403 sur la file de modération |
| US08 · annonce masquée | Liste sans cette annonce et détail en 404 |

> Références du dépôt : docs/01-CONTEXTE.md, docs/05-ARCHITECTURE.md et les deux vues de docs/PME-Microservices.drawio. Seule la partie identité a été expérimentée à ce stade.

# 02   Inventaire du poste Windows

## Ce qui était déjà présent

| Outil | Version constatée | Usage dans le projet |
|---|---|---|
| Windows 11 Famille | 26H2, 26300.10251, x64 | Poste de développement |
| Ressources | 15 Gio arrondis, 12 CPU logiques | Capacité à surveiller |
| WinGet | 1.30.320 | Recherche de paquets |
| Git | 2.56.1 | Historique et synchronisation |
| VS Code | 1.151.0 | Édition et terminal |
| openai.chatgpt | 26.1212.42035 | Assistance locale |
| openai.codex-audio | 26.1212.42035 | Extension complémentaire |
| Java et javac | 21.0.13.1 | Exécuter et compiler les futures API |
| Node.js et npm | 24.22.3 et 11.19.1 | Scripts et futur client Angular |
| Docker Desktop | 4.103.0.249122 | Environnement de conteneurs |
| Docker CLI et moteur | 29.10.2 | Client et serveur Linux |
| Docker Compose | 5.8.1 | Orchestration locale à venir |
| WSL | 3.0.5.0, distributions en mode 2 | Exécution Linux |
| Minikube | 1.39.0 | Cluster local |
| Kubernetes / kubectl | 1.37.0 / 1.36.1 | Serveur et client |
| OpenSSL de Git | 4.1.0 | Certificats temporaires |
| curl | 8.23.0 | Vérifications HTTP et TLS |
| Edge | 159.0.4402.55 | Export PDF local |

## Installations et changements effectifs

Aucun logiciel système supplémentaire installé pendant les étapes 1 et 2. Les installations compatibles ont été conservées. Keycloak 26.8.3 a été téléchargé sous forme d’image de conteneur. Un espace de test a été créé dans le cluster existant. L’identité Git a été configurée pour ce seul dépôt.

> Maven et le Wrapper sont absents des emplacements vérifiés. Leur prise en charge est prévue lors de la création du premier service. Aucun projet Java ou Angular n’a été généré.

# 03   Rejouer le diagnostic

## 1. Confirmer le dossier et examiner le script

~~~powershell
Get-Location
git status --short --branch
Get-Content -Encoding UTF8 scripts/diagnostic.cjs
~~~

Vérifier que le dossier se termine par petite_maison_project. La première ligne Git indique la branche. Les suivantes signalent les fichiers modifiés ou inconnus. Le script ne requiert aucun paquet npm.

## 2. Lancer les onze contrôles

~~~powershell
node .\scripts\diagnostic.cjs
"diagnostic=$LASTEXITCODE"
~~~

| Groupe | Vérifications du script | Résultat final |
|---|---|---|
| 1 et 2 | Git, racine du dépôt et origine attendue | 2 sur 2 |
| 3 et 4 | VS Code et extension openai.chatgpt | 2 sur 2 |
| 5 et 6 | Node.js et npm | 2 sur 2 |
| 7 et 8 | Java 21 et compilateur javac 21 | 2 sur 2 |
| 9 à 11 | Docker CLI, Compose et serveur | 3 sur 3 |

## 3. Interpréter le retour

Premier essai en contexte restreint → 10 sur 11 · sortie 1 → Reprise autorisée sur le poste → 11 sur 11 · sortie 0

Le premier processus ne pouvait pas accéder au canal Docker. La relance locale puis le contrôle effectué pour ce rapport ont tous deux renvoyé 0. Le moteur répondait. Aucun redémarrage ni changement du pare-feu, du BIOS ou de la politique PowerShell.

> Lire $LASTEXITCODE immédiatement après la commande native. Une autre commande peut remplacer sa valeur. L’extension détectée prouve son installation. La lecture et la modification des fichiers apportent une preuve distincte du travail local.

# 04   Distinguer présence et fonctionnement

## Contrôles complémentaires exécutés

~~~powershell
Get-ItemProperty 'HKLM:\SOFTWARE\Microsoft\Windows NT\CurrentVersion' |
  Select-Object EditionID,DisplayVersion,CurrentBuild,UBR
code.cmd --list-extensions --show-versions
Get-Command mvn,winget,wsl,code.cmd -ErrorAction SilentlyContinue
Get-ChildItem -Recurse -Filter mvnw* -Name
winget --version
winget search Maven --source winget
~~~

Le PATH utilisateur et machine a aussi été relu dans un processus temporaire. Maven restait introuvable. Aucun paquet Apache Maven pertinent dans les résultats WinGet, aucun mvnw dans le dépôt. À l’étape 3, contrôler le Wrapper depuis le répertoire du service avec .\mvnw.cmd -v.

## Le moteur Docker répond-il ?

~~~powershell
Get-Process -Name 'Docker Desktop' | Select-Object -First 1 ProductVersion
docker version --format '{{.Server.Version}} {{.Server.Os}}'
wsl --version
wsl -l -v
minikube version
minikube profile list
kubectl version --client
kubectl --context minikube get nodes
~~~

Le processus Desktop donne la version de l’application. La commande docker version interroge le serveur et renvoie 29.10.2 linux. La distribution docker-desktop tourne en mode 2. Ubuntu est arrêtée. Un nœud Minikube Ready a été observé avec le pilote Docker et le moteur containerd.

## Compatibilité retenue pour le cadrage

Java 21 entre dans la plage de Spring Boot 4.2.0. Node 24.22.3 satisfait le seuil 24.15 de la branche 24 pour Angular 22. Ces références de compatibilité restent à confirmer au choix des dépendances. Les liens officiels figurent dans docs/03-INSTALLATION.md.

# 05   Git local et dépôt GitHub

## Vérifier où les modifications seront envoyées

~~~powershell
git status --short --branch
git branch --show-current
git remote get-url origin
git ls-remote origin HEAD
"git=$LASTEXITCODE"
~~~

Origine vérifiée : https://github.com/mtbbuserr12/petite_maison_project.git

Le dépôt était déjà relié à GitHub. Aucun nouveau dépôt créé. Le premier accès restreint a renvoyé 128. Sur le poste, la lecture a réussi avec le code 0 sans référence HEAD. La branche locale main n’avait encore aucun commit. La mention [gone] indiquait l’absence de la référence de suivi locale.

## Vérifier l’identité sans imprimer les données privées

~~~powershell
foreach ($k in 'user.name','user.email','credential.helper') {
  git config --get $k | Out-Null
  "$k=$LASTEXITCODE"
}
git config --get core.autocrlf
~~~

Les deux clés d’identité étaient absentes au départ. Le gestionnaire d’identifiants était présent, core.autocrlf valait true. Le pseudo autorisé et l’adresse noreply construite avec l’identifiant public GitHub ont été enregistrés dans la configuration locale. Les deux clés ont ensuite renvoyé 0.

## Configuration effectuée · valeurs remplacées

~~~powershell
git config --local user.name "<pseudo choisi>"
git config --local user.email "<adresse GitHub noreply>"
~~~

> Ne pas exécuter les valeurs entre chevrons. Ces commandes modifieraient la signature des futurs commits. La signature de l’auteur et l’autorisation d’écrire sur GitHub sont deux contrôles indépendants.

# 06   Du fichier modifié au push

Répertoire de travail → git add · index → git commit · historique local → git push · GitHub

## 1. Préparer et contrôler le contenu

Extrait de la séquence réellement utilisée pour le diagnostic. git add sélectionne les fichiers du prochain commit. La vérification de l’index détecte notamment des espaces indésirables. Elle ne remplace ni la relecture ni les tests.

~~~powershell
git status --short --branch
git add -- scripts/diagnostic.cjs docs/03-INSTALLATION.md
git diff --cached --check
git commit -m "chore: documenter et automatiser le diagnostic Windows"
~~~

Les fichiers ont été sélectionnés explicitement. Les avertissements LF vers CRLF proviennent de la gestion des fins de ligne sous Windows. Les clés, journaux, fichiers .env et répertoires locaux sont exclus via .gitignore. Un fichier déjà suivi doit toujours être contrôlé.

## 2. Authentifier puis publier · actions déjà réalisées

~~~powershell
git credential-manager github login --username mtbbuserr12 --browser
git push -u origin main
~~~

Un premier envoi a échoué faute d’authentification interactive. La connexion a été validée dans le navigateur. Le push a ensuite publié main et établi le suivi de origin/main. Aucun envoi forcé. Aucun jeton recopié dans le projet.

## 3. Comparer les références · lecture seule

~~~powershell
$ref = git ls-remote origin refs/heads/main
if ($LASTEXITCODE) { throw "Lecture distante impossible" }
($ref -split '\s+')[0] -eq (git rev-parse HEAD)
git status --short --branch
~~~

> True indique que les deux identifiants de commit correspondent au moment de la lecture. Le statut Git précise séparément si des fichiers locaux restent à enregistrer.

# 07   Les branches et les preuves Git

## Historique arrêté avant la création du rapport

~~~powershell
git branch -avv
git log --reverse --format="%h %ad %s" --date=short
git reflog show --format="%h %gs" refs/remotes/origin/main
git ls-remote origin HEAD refs/heads/main
~~~

| Commit du 17 décembre | Travail enregistré | Envoi |
|---|---|---|
| 1c7e24e | Cadrage, consignes, PDF initial et Draw.io | 1 |
| 33a871e | Diagnostic Windows et guide d’installation | 1 |
| a5a67fc | Script Docker et protocole Keycloak | 1 |
| 25b32c0 | README et suivi initial | 1 |
| d41bc46 | Preuve de la première synchronisation | 2 |
| 53abaad | HTTPS et remplacement du pod Minikube | 3 |
| caafd09 | Architecture et clôture des essais | 3 |

Les identifiants du tableau ouvrent les commits dans le PDF. Le journal local de origin/main affiche trois mises à jour par push. La dernière lecture directe de HEAD et main renvoie caafd09. La seule branche de travail constatée est main. Aucun historique de fusion ou de pull request n’est présenté comme réalisé.

## Pour la prochaine fonctionnalité · exemple non exécuté

~~~powershell
git switch -c feature/us03-titre-obligatoire
# Après développement, tests et commit sur la branche
git push -u origin feature/us03-titre-obligatoire
~~~

Branche US03 → Test et code → Revue des changements → Intégration dans main

> Le premier bloc est une consultation. Le second créerait une branche puis la publierait. Avant de le lancer, vérifier le dépôt, le point de départ et les changements locaux. Le dernier push du rapport sera visible dans GitHub après cette édition.

# 08   Premier déploiement Minikube

## Création initiale · commandes historiques

Le cluster existait déjà. La recherche de pme-essai a renvoyé NotFound. Les commandes suivantes ont créé l’espace isolé, le déploiement et le service interne. Elles sont présentées sur plusieurs lignes pour la lecture. Ne pas les rejouer sur les ressources existantes.

~~~powershell
kubectl --context minikube create namespace pme-essai
kubectl --context minikube -n pme-essai create deployment identite `
  --image=quay.io/keycloak/keycloak:26.8.3 --port=8080 `
  -- /opt/keycloak/bin/kc.sh start-dev
kubectl --context minikube -n pme-essai expose deployment identite --port=8080
~~~

Déploiement identite → Pod Keycloak → Service interne 8080 → Proxy Kubernetes

## Distinguer processus lancé et application disponible

~~~powershell
kubectl --context minikube -n pme-essai get pods
kubectl --context minikube -n pme-essai get events --sort-by=.lastTimestamp
kubectl --context minikube -n pme-essai rollout status deployment/identite --timeout=240s
~~~

Le pod était Running, mais la connexion sur 8080 était encore refusée. Les événements et les journaux de démarrage ont permis de suivre l’initialisation. Une sonde de disponibilité a été ajoutée au modèle du pod avec kubectl apply --server-side et le gestionnaire pme-probe.

## Paramètres de la sonde HTTP appliquée

~~~yaml
readinessProbe:
  httpGet:
    path: /realms/master/.well-known/openid-configuration
    port: 8080
  periodSeconds: 5
  timeoutSeconds: 3
~~~

> La première attente de 240 secondes a expiré. Le contrôle ultérieur a confirmé un nouveau pod prêt et zéro redémarrage. Le délai de surveillance a été porté à 600 secondes dans le protocole de reprise.

# 09   Certificat et refus d’accès

## Quel serveur répond au client ?

PowerShell → HTTPS vers l’API Kubernetes → Proxy interne → HTTP vers Keycloak

Le premier certificat vérifié appartient à l’API Kubernetes. La liaison suivante vers Keycloak restait en HTTP. C’est pourquoi deux essais supplémentaires en HTTPS direct ont été nécessaires.

## Contrôle TLS · commandes réorganisées pour la lecture

~~~powershell
$server = kubectl --context minikube config view --minify `
  -o 'jsonpath={.clusters[0].cluster.server}'
$ca = "$env:USERPROFILE\.minikube\ca.crt"
$ssl = "$env:ProgramFiles\Git\usr\bin\openssl.exe"
" " | & $ssl s_client -connect ($server -replace "https://","") `
  -verify_ip 127.0.0.1 -verify_return_error -CAfile $ca -brief
curl.exe --ssl-revoke-best-effort --cacert $ca -sS -o NUL `
  -w '%{http_code} %{ssl_verify_result}' "$server/api/v1/namespaces/pme-essai/pods"
~~~

Schannel ne connaissait pas l’état de révocation du certificat local. OpenSSL a confirmé TLS 1.3, la chaîne et l’adresse 127.0.0.1. Pour ce test local, curl a toléré l’indisponibilité des informations de révocation. Réponse observée : 403 et résultat TLS 0.

## Contrôler les droits du compte de service

~~~powershell
kubectl --context minikube --as=system:serviceaccount:pme-essai:default `
  -n pme-essai get pods
~~~

| Demande exécutée | Observation | Interprétation |
|---|---|---|
| Nœud avec le contexte local | Ready | Cluster accessible |
| Liste des pods avec le compte par défaut | Forbidden | Lecture interdite |
| Découverte du domaine master | Émetteur reçu | Accès public disponible |
| Administration sans identité | Authentification exigée | Accès refusé |

> Ces réponses renseignent sur Kubernetes et Keycloak. Elles ne prouvent pas encore la sécurité des futures routes Spring Boot.

# 10   Keycloak en HTTPS dans Docker

## Télécharger l’image et vérifier le script

~~~powershell
docker pull quay.io/keycloak/keycloak:26.8.3
node --check .\scripts\essai-keycloak.cjs
node .\scripts\essai-keycloak.cjs
$LASTEXITCODE
~~~

Le téléchargement ajoute l’image au moteur Docker. Le deuxième appel vérifie uniquement la syntaxe. Le troisième crée un conteneur temporaire, exécute les requêtes et arrête le conteneur. Le conteneur arrêté reste présent. Les fichiers sensibles étaient sur un volume mémoire.

Node.js → HTTPS 127.0.0.1:18443 → Keycloak 8443 → Domaine pme

## Ce que le script contrôle

OpenSSL génère un certificat local valable un jour. Node vérifie la confiance et l’adresse du serveur. Le script importe deux comptes fictifs, attend la découverte OpenID Connect puis demande des jetons au client d’essai. Il inspecte les rôles et évite d’imprimer les jetons.

| Cas | Attendu corrigé | Second passage |
|---|---|---|
| Découverte | 200 et émetteur conforme | Conforme |
| Alice | 200, membre sans rôle de modération | Conforme |
| Sam | 200, rôle moderateur | Conforme |
| Alice avec mot de passe erroné | 400 invalid_grant sans jeton | Conforme |
| Fin de test | Conteneur arrêté et script à 0 | Conforme |

## Pourquoi le premier essai a échoué

Une autorisation d’exécution a d’abord été refusée avant le lancement. Le premier test effectivement lancé a échoué sur le statut 401 attendu. La RFC 6749, section 5.2, prévoit 400 pour invalid_grant. Le test corrigé contrôle également l’absence de jeton. L’exécution suivante est sortie à 0.

> Le flux par mot de passe sert uniquement au laboratoire. Pour Angular, le flux prévu est le code d’autorisation avec PKCE. La vérification cryptographique par les futures API reste à développer.

# 11   Même test sur deux pods

## Contrôler les ressources et lancer l’expérience

~~~powershell
kubectl --context minikube -n pme-essai get deploy,svc,pods
docker stats minikube --no-stream --format '{{.MemUsage}} {{.CPUPerc}}'
node --check scripts/essai-keycloak.cjs
node scripts/essai-keycloak.cjs --minikube
$LASTEXITCODE
~~~

> Action avec interruption. Ce mode remplace temporairement le déploiement identite de pme-essai. Réserver au laboratoire éphémère. Vérifier la réplique unique, la sonde 8080 et la disponibilité du port 18443. Ne pas modifier le déploiement pendant le test.

## Ce que fait le script dans Kubernetes

HTTP initial → Pod A en HTTPS → Pod B en HTTPS → HTTP restauré

1. Lire la configuration initiale. Passer en stratégie Recreate pour éviter deux JVM simultanées. Limiter le conteneur à deux CPU et 1 536 Mio. Créer un volume mémoire de 128 Mio.

2. Transmettre le certificat et la configuration par entrée standard. Attendre la sonde HTTPS. Ouvrir un tunnel local kubectl port-forward de 127.0.0.1:18443 vers le port 8443 du pod.

3. Contrôler la découverte, les rôles et le refus. Fermer le tunnel. Modifier le libellé de phase du modèle pour provoquer le remplacement. Comparer les UID des deux pods puis rejouer les assertions.

4. Restaurer le modèle HTTP puis sa stratégie initiale. Vérifier le retour à un déploiement disponible. Une interruption brutale peut empêcher le bloc de restauration de se terminer.

## Ce qui a été réellement testé

Le même certificat et les mêmes données fictives ont été réinjectés dans les deux pods. Un nouveau processus peut reproduire les réponses attendues. La persistance des comptes, la continuité des sessions et la haute disponibilité restent à démontrer.

# 12   Comparer et restaurer

## Résultats avant et après remplacement

| Vérification | Premier pod | Second pod |
|---|---|---|
| Nom du pod | identite-7c9bdff4b8-mbxtr | identite-76ccdc986f-fgk6q |
| Certificat accepté et émetteur conforme | 200 | 200 |
| Alice, rôle membre | 200 | 200 |
| Sam, rôle moderateur | 200 | 200 |
| Identifiants erronés | 400, aucun jeton | 400, aucun jeton |
| Mémoire globale du nœud | 7,478 Gio sur 8 | 7,366 Gio sur 8 |

Les UID contrôlés par le script étaient distincts. La sortie finale était 0. Le nœud utilisait 7,569 Gio avant le test et 7,386 Gio après restauration. Les relevés décrivent tout le nœud et ne mesurent pas la consommation de Keycloak seul.

## Contrôle après le test · lecture seule

~~~powershell
kubectl --context minikube -n pme-essai get deploy,svc,pods
kubectl --context minikube -n pme-essai get deploy identite `
  -o 'jsonpath={.spec.strategy.type} {.spec.template.spec.containers[0].readinessProbe.httpGet.port}'
$base='/api/v1/namespaces/pme-essai/services/http:identite:8080/proxy'
(kubectl --context minikube get --raw="$base/realms/master/.well-known/openid-configuration" | ConvertFrom-Json).issuer
~~~

Le contrôle final a retrouvé RollingUpdate, une sonde sur 8080, le service ClusterIP et la découverte du domaine master. Le pod identite-5ffd578556-q8mgz était prêt, sans redémarrage. La lecture de contrôle réalisée pour le rapport a confirmé un pod disponible sur le service 8080.

> Le HTTPS validé durant l’essai était temporaire. Le déploiement restauré est en HTTP interne. Avant d’ajouter PostgreSQL ou une API, refaire la mesure de mémoire et vérifier la capacité disponible.

# 13   Tenir le journal à jour

## Pour chaque prochaine séance

| À consigner | Exemple de preuve |
|---|---|
| Date, branche et point de départ | git status --short --branch et git log -1 --oneline |
| Besoin et hypothèse | US03, un titre vide doit être refusé |
| Dossier et commande | Indiquer la racine ou le répertoire du service |
| Résultat attendu | Code HTTP, règle métier ou état de la base |
| Résultat réellement observé | Sortie filtrée, statut du test et code de retour |
| Écart et décision | Cause, correction, commande rejouée et seconde mesure |
| Traçabilité Git | Fichiers sélectionnés, message, commit, push et branche distante |
| Limite et suite | Ce que le test ne couvre pas et prochaine action |

## Produire une nouvelle édition

Conserver les fiches de docs/suivi/Journal.md. Ajouter une fiche datée dans docs/08-VALIDATION-CESI.md, mettre à jour le suivi et la date du bandeau. Chaque titre de premier niveau ouvre une fiche A4. Le script utilise Edge en mode sans fenêtre et calcule les pages du sommaire. Les intermédiaires restent dans .local, ignoré par Git.

~~~powershell
git status --short --branch
node --check scripts/rapport.cjs
node scripts/rapport.cjs
git diff --check
~~~

Le générateur compare le nombre de fiches au nombre de pages PDF et signale les débordements. Relire le rendu avant publication. Le fichier public est docs/suivi/Journal.pdf. Les preuves techniques détaillées restent dans docs/01 à docs/06, les scripts et l’historique Git.

## Point historique • revue de la partie 03

Le 27 décembre 2026, les 21 tests Java et les 12 assertions Bruno passent. Les preuves datées sont dans docs/preuves/03/. Consulter docs/preuves/03/git.md pour les contrôles distants. La validation et l’intégration ont été effectuées le lendemain.

> Cette édition synthétise les opérations vérifiables. Certains blocs ont été regroupés ou reformattés pour être réutilisables. Aucun secret, jeton ou chemin personnel ne doit figurer dans les preuves.

# Partie 3 • Journal du 27 décembre 2026

## Du modèle à la base

La #19 a été reprise sur sa branche existante. En #20, six cas de titre invalide n’étaient pas refusés. Après ajout de la règle dans Listing, les neuf premiers tests passent. Les #21 à #23 apportent PostgreSQL, Flyway et JPA. La migration est rejouable et une annonce retirée a conservé son identifiant après redémarrage de PostgreSQL.

## De l’identité à l’API

En #24, deux comptes techniques conservent leur identité après redémarrage de Keycloak. En #25, le premier démarrage échoue sur une option Jackson. Le réglage est déplacé vers EnumFeature. Le JAR redémarre et retrouve le don créé. Le propriétaire peut le retirer, le visiteur reçoit ensuite 404.

## Recette et transmission

La #26 croise les tests HTTP isolés avec la recette Bruno contre Keycloak. La #27 ajoute une vérification automatique et le rapport JaCoCo. La #28 rassemble la documentation et les preuves. Le dernier passage vérifie aussi la pagination, les caractères nuls et le maintien des annonces visibles à côté d’une annonce masquée.

| Contrôle | Résultat |
|---|---|
| Maven clean verify | 13 tests Surefire et 8 Failsafe réussis |
| JaCoCo | 119 lignes sur 122, 39 branches sur 42 |
| Bruno | 11 requêtes et 12 assertions réussies |
| GitHub Actions | Actionlint et Actions sur la PR #67 réussis |

> Base main 23a4336. Les changements sont répartis par Issue et les PR restent soumises à validation.

# Partie 3 • Reconstitution de l’historique Git

## Sauvegarde avant toute écriture Git

Les dix branches pointaient sur le même commit. Les neuf copies intermédiaires et les 71 fichiers modifiés ou nouveaux ont été sauvegardés hors versionnement et comparés par SHA-256. Un répertoire Git distinct a permis de reconstruire les versions sans écraser le travail courant.

## Versions contrôlées avant chaque commit

| Issue | Commit | PR | Tests Java réussis |
|---|---|---|---|
| #19 • initialisation | 7676d38 | #59 | 1 |
| #20 • domaine | 7356234 | #60 | 10 |
| #21 • bases | a85afa3 | #61 | 10 |
| #22 • migration | 670b0f6 | #62 | 12 |
| #23 • JPA | 09d971b | #63 | 13 |
| #24 • sécurité | 29461bb | #64 | 15 |
| #25 • API | d64dc54 | #65 | 16 |
| #26 • intégration | df39a5c | #66 | 21 |
| #27 • CI | 11b5119 | #67 | 21 |
| #28 • documentation | 060be0b | #68 | 21 |

## Vérifications et décision

Le workflow est introduit en #27. Les huit commits précédents ont été testés sur GitHub Actions par une matrice ciblant leurs références exactes. La PR #67 et cette reprise ont réussi. La #28 a été testée dans une copie isolée après verrouillage du JAR par Windows. Les liens sont dans docs/preuves/03/git.md.

> Les dix PR ont été fusionnées dans l’ordre le 28 décembre 2026. Vérification du contenu après chaque fusion. Issues #19 à #28 closes et en Done. Dernière fusion b4e235d, GitHub Actions réussi sur main.

# Partie 4 • Premier écran Angular

28 décembre 2026 • Issue #29 • feature/29-init-angular • 2403010 • PR #69

## De main au navigateur

Après contrôle de la clôture de la partie 03, synchronisation sur b4e235d et création de la branche. Angular CLI 22.3.2 génère le projet dans frontend/. La route d’accueil est indépendante des API et charge les illustrations et les polices localement.

![Accueil Angular dans Edge, 1440 × 900](../preuves/04/29/desktop.png)

## Reproduire et expliquer

Depuis frontend/, npm.cmd ci installe les versions du verrou, npm.cmd run build compile la version de production et npm.cmd start lance l’interface locale sur le port 4200. Le titre de l’onglet distingue la configuration de développement.

Les deux tests Vitest et les trois contrôles Playwright réussissent. Les captures tablette et téléphone sont dans docs/preuves/04/29/. La page permet de présenter le projet et de vérifier le rendu. Le menu et la gestion des annonces arriveront dans les Issues suivantes.

> GitHub Actions • Vérifications Java et Angular réussies sur la PR #69 du commit 2403010. PR validée et fusionnée dans a32fefc. La CI de main a réussi.

# Partie 4 • Navigation publique

28 décembre 2026 • Issue #30 • feature/30-ui-navigation • 0f60101 • PR #70

## Depuis la page d’accueil

Après la clôture de la #29, création de la branche depuis a32fefc. La liste des routes publiques alimente aussi le menu. Le visiteur peut comparer le don et l’échange, lire le guide puis retrouver l’accueil depuis une adresse inconnue.

![Navigation de la page d’accueil dans Edge, 1440 × 900](../preuves/04/30/desktop.png)

## Vérifier le parcours

Dans frontend/, npm.cmd run build compile Angular. npm.cmd run test:ci valide huit tests et 102 lignes couvertes sur 103. npm.cmd run test:e2e lance les neuf parcours dans Edge avec axe. Tous ont réussi sur les trois formats.

Sur téléphone, ouvrir le menu avec Entrée et le fermer avec Échap. Le focus revient au bouton. Après un premier échec, le test attend la réouverture effective du menu avant de poursuivre avec Tab. Trois répétitions réussies.

> GitHub Actions • Angular et Java validés sur 0f60101. Preuves dans docs/preuves/04/30/. PR #70 fusionnée en 3d3b64f. CI de main réussie.

# Partie 4 • Connexion avec Keycloak

28 décembre 2026 • Issue #31 • feature/31-keycloak-authentication • 812e1b1 • PR #71

## De la connexion à la page privée

Le client public Angular utilise le code d’autorisation avec PKCE. Keycloak reçoit les identifiants. Angular conserve les jetons en mémoire et adapte le menu au rôle. Le serveur décide de chaque accès privé.

![Ma session dans Edge, compte fictif membre](../preuves/04/31/membre.png)

## Ce que montre la recette

Le realm existant refuse les paramètres initiaux d’administration. Pour préserver les données, une instance isolée importe le même client. Depuis la racine, node scripts/auth-recipe.cjs la démarre sur 18082. La procédure de frontend/README.md lance Angular puis le test avec Spring.

L’API privée répond 401 sans jeton, 403 pour le modérateur seul et 200 pour le membre. Le rechargement, le renouvellement et la déconnexion réussissent.

> CI • Angular et Java validés sur 812e1b1. Preuves dans docs/preuves/04/31/. Import du client sur le realm existant à confirmer. HTTPS prévu en #35.

# Partie 4 • Consultation publique

28 décembre 2026 • Issue #32 • feature/32-public-listings

Un visiteur peut parcourir les publications, ouvrir une fiche et retrouver sa page sans se connecter. Les cartes indiquent le don ou l’échange, la date et un extrait.

![Catalogue sur ordinateur](../preuves/04/32/catalogue.png)

## Recette

46 tests Angular et 21 scénarios Edge réussis. Couverture de 233 lignes sur 281 (82,91 %). Liste, détail et retour vérifiés contre Spring avec trois réponses 200.

Le serveur ne fournit aucun total. Une page pleine de six éléments propose la suivante, avec retour possible depuis une page vide. Les captures utilisent les données fictives de Playwright. Le contrôle réel a été rejoué après correction de l’encodage du sélecteur PowerShell.

> Procédure et preuves dans docs/preuves/04/32/.

# Partie 4 • Publication d’une annonce

28 décembre 2026 • Issue #33 • feature/33-create-listing

Depuis Ma session ou Annonces, un membre peut proposer un don ou un échange. Le formulaire contient le type, le titre et une description facultative. Spring déduit le propriétaire du jeton.

![Formulaire dans Edge](../preuves/04/33/form.png)

## Recette

50 tests Angular et 24 scénarios Edge réussis. Couverture de 289 lignes sur 338 (85,50 %). Échange publié avec 201 après renouvellement, confirmation et visibilité vérifiées dans la liste.

Le premier contrôle du retrait de la donnée de test appelait le statut Fetch comme une méthode. Le script lit désormais la propriété numérique. Ce retrait sert uniquement au nettoyage de la recette.

> Procédure et preuves dans docs/preuves/04/33/.

# Partie 4 • Mes annonces et contrôle de propriété

28 décembre 2026 • Issue #34 • feature/34-personal-listings

Le membre retrouve ses annonces, modifie une publication et peut confirmer son retrait. Les annonces retirées et masquées restent dans son historique, sans commande de modification.

![Liste personnelle](../preuves/04/34/mine.png)

## Recette

53 tests Angular et 27 scénarios Edge réussis. Couverture de 381 lignes sur 416 (91,58 %). Autre membre refusé sur PUT et DELETE (403). Propriétaire accepté (200 et 204), détail retiré en 404.

Les deux cartes similaires viennent de deux essais. Le test utilise désormais l’identifiant et le titre visible pour distinguer la bonne carte du texte de confirmation. La recette réelle est exécutée séparément pour éviter un délai dépassé à la connexion.

> Procédure et preuves dans docs/preuves/04/34/.

# Partie 4 • Nginx et HTTPS local

28 décembre 2026 • Issue #35 • feature/35-nginx-https

Le navigateur utilise une seule origine HTTPS sur localhost:18443. Seul Nginx est publié. Le realm historique et ses données restent indépendants.

![Session mobile via Nginx en HTTPS](../preuves/04/35/moderateur.png)

## Recette

21 tests Java, 53 tests Angular et 27 scénarios Edge réussis. Nginx valide. Liste 200, accès privé anonyme 401, origine étrangère 403. Connexion, renouvellement, publication et retrait vérifiés en HTTPS.

Le premier POST Keycloak a reçu 403. La politique strict-origin conserve l’origine du formulaire. Les origines opaques et étrangères restent refusées. Certificat auto-signé de recette.

> Procédure et preuves dans docs/preuves/04/35/.

# Partie 4 • Validation des parcours US01 à US04

28 décembre 2026 • Issue #36 • feature/36-validate-frontend

La recette associe un visiteur, un propriétaire, un second membre et un modérateur. Elle distingue le comportement de l’écran des droits réellement appliqués par Spring.

![Erreur de titre annoncée et focus visible](../preuves/04/36/invalid.png)

## Recette

53 tests Angular, 30 scénarios Edge et 21 tests Java réussis. Lignes couvertes à 91,58 % et 97,54 % respectivement pour Angular et Java. Titre invalide 400, anonyme 401, autre membre 403. Création 201, modification 200, retrait 204 et fiche retirée 404.

Clavier, focus, formulaires et contrastes contrôlés sur les parcours testés. Un audit RGAA exhaustif et la validation du jury restent distincts de cette recette.

> Procédure et preuves dans docs/preuves/04/36/.

# Partie 5 • Initialisation du Moderation Service

28/12/2026 • Issue #37 • feature/37-init-moderation-service • d6103ac

Le second service Spring Boot démarre indépendamment du Community Service. La vérification de cette première version ne demande ni base de données ni connexion à Keycloak.

## Vérification

Compilation réussie et 1 test HTTP réussi. JaCoCo mesure 3 lignes couvertes sur 3 dans la classe de démarrage. Le JAR autonome répond 404 sur la racine du port 18084. Le processus de test a été arrêté.

Le premier verify attendait des tests Failsafe absents. Leur configuration est reportée à la #39. La vérification échoue toujours si aucun test unitaire ne s’exécute. La couverture actuelle concerne uniquement le démarrage.

> Après fusion de la #37, développer les règles de signalement et de décision en #38.

# Partie 5 • Règles de signalement et de décision

28/12/2026 • Issue #38 • feature/38-report-domain • a350cbb

Le domaine exige un motif et deux membres distincts. Un classement termine le signalement. Un masquage reste actif tant que le Community Service ne le confirme pas.

## Vérification

11 tests réussis, dont 10 cas de domaine. JaCoCo couvre 43 lignes sur 44. Auto-signalement, motif blanc et décision contradictoire refusés.

Une nouvelle tentative identique garde la décision initiale. La garantie contre deux créations concurrentes relève de l’index PostgreSQL de la #39.

> Après fusion, persister les signalements et tester leur isolation en #39.

# Partie 5 • Persistance et isolation de Modération

28/12/2026 • Issue #39 • feature/39-moderation-database • fb0a875

PostgreSQL stocke le signalement et son éventuelle décision dans une ligne. Un index unique partiel protège les créations simultanées pour un même membre et une même annonce.

## Vérification

14 tests réussis, 75 lignes couvertes sur 76. Deux créations simultanées donnent une seule insertion. Un classement autorise un nouveau signalement. Flyway ne rejoue aucune migration déjà appliquée.

Les deux rôles applicatifs sont privés du droit de connexion à la base de l’autre service. Les essais utilisent deux instances jetables séparées pour les phases Maven.

> Après fusion, exposer le dépôt de signalement authentifié en #40.

# Partie 5 • Dépôt authentifié des signalements

28/12/2026 • Issue #40 • feature/40-report-api • f11c33a

POST /api/reports identifie le membre par le sujet du JWT vérifié. Le corps contient uniquement listingId et reason. Le serveur consulte le propriétaire avant tout enregistrement.

## Vérification

17 tests réussis, 125 lignes couvertes sur 128. Création 201 et auteur relu en base. Les refus 400, 401, 403, 404, 409 et 503 sont vérifiés.

La vérification de l’annonce est simulée dans ReportApiIT. En dehors du test, le client refuse toute écriture sans raccordement sécurisé. Celui-ci est prévu en #42.

> Après fusion, réserver la file et le traitement aux modérateurs en #41.

# Partie 5 • File et décisions du modérateur

29/12/2026 • Issue #41 • feature/41-moderator-api • 9326a87

La consultation de la file paginée, le détail et la décision exigent le rôle moderateur. Les vues HTTP excluent les identités de l’auteur et du modérateur.

## Vérification

20 tests réussis, 141 lignes couvertes sur 144. Membre refusé sur les trois routes (403). Classement 200, décision contraire 409 et demande de masquage en attente 202.

Seul le classement termine le dossier à cette étape. La visibilité des annonces reste sous la responsabilité du Community Service.

> Après fusion, établir la communication interservices authentifiée en #42.

# Partie 5 • Identité technique entre les deux services

29/12/2026 • Issue #42 • feature/42-secure-service-communication • ac47b02

Modération récupère un jeton de compte de service et consulte le propriétaire auprès d’Annonces. Une annonce invisible ne peut pas être signalée. Le navigateur n’accède jamais à cette route interne.

## Vérification

22 tests réussis par service. En HTTPS, route interne 404, anonyme 401, auto-signalement 403, annonce inconnue 404, création 201, doublon 409. Après classement, l’annonce reste visible.

Un test interne laissait une annonce en ligne. Le retrait a été ajouté et les deux tests de lecture concernés repassent. Le nouveau projet Compose conserve les anciens volumes séparés.

> Après fusion, appliquer la décision de masquage en #43.

# Partie 5 • Classement et masquage confirmé

29/12/2026 • Issue #43 • feature/43-report-decisions • 395465b

Le classement clôt le dossier sans modifier la publication. Le masquage est confirmé après réponse 204 de la route interne protégée. Seul Annonces change la visibilité.

## Vérification

22 tests réussis par service. Couverture de 140 lignes sur 143 et 178 sur 182. En HTTPS, membre refusé (403), masquage confirmé deux fois sans doublon, détail à 404, autre annonce à 200.

Le test PostgreSQL vérifie une seule modification de version pour deux demandes identiques. Une perte de réponse après écriture exige une reprise contrôlée en #44.

> Après fusion, simuler les défaillances et vérifier les relances en #44.

# Partie 5 • Reprise après perte de confirmation

29/12/2026 • Issue #44 • feature/44-decision-retry • 4bcd85c

Une absence de réponse ne vaut pas confirmation. Le dossier garde le statut HIDE_FAILED et la décision initiale. La nouvelle tentative du même modérateur utilise sa référence stable.

## Vérification

23 tests réussis, 182 lignes couvertes sur 186. Suspension réelle, 503 en 5 067 ms et échec relu. Après reprise, 200 puis détail 404. Les cinq conteneurs fonctionnent à nouveau.

La relance est explicite et réservée au modérateur initial. La simulation d’une réponse perdue confirme une seule décision et un seul effet malgré deux tentatives.

> Après fusion, rendre le signalement et la modération accessibles dans Angular en #45.

# Partie 5 • Signalement et file de modération dans Angular

29/12/2026 • Issue #45 • feature/45-moderation-ui • e5bdbc9

Un membre signale une annonce depuis son détail. Un modérateur accède à une file paginée depuis Ma session, consulte l’annonce, classe le signalement ou confirme le masquage au clavier. Un échec de confirmation permet de relancer la décision.

## Vérification

Compilation réussie, 63 tests Angular, 91,90 % des lignes et 30 tests Playwright réussis. En HTTPS, motif vide refusé, dépôt 201, classement suivi de 200, annulation au clavier puis masquage confirmé et lecture 404. Aucune violation axe détectée sur le formulaire mobile, la file et le dialogue sur tablette.

Après un premier échec de lecture de la file, la recette attend explicitement la réponse HTTP et le motif. La suite tablette a été rejouée sans compilation simultanée. Ces contrôles ciblés ne constituent pas un audit complet d’accessibilité.

> Après intégration, vérifier les quatre parcours et la persistance après redémarrage en #46.

# Partie 5 • Bilan et recette de la modération, US05 à US08

29/12/2026 • Issue #46 • feature/46-validate-moderation • 2afb623

Deux membres, un modérateur et un visiteur vérifient le parcours de bout en bout. La recette couvre la panne de Community, la relance depuis Angular et la conservation des décisions après redémarrage des deux services.

## Vérification

141 tests réussis, dont 22 pour Community, 23 pour Modération, 63 pour Angular et 33 avec Playwright. Recettes HTTPS réussies. Après un 503 en 5 064 ms, relance réussie. Après redémarrage, décisions conservées, annonce masquée à 404 et témoin à 200. Aucun échec axe sur les quatre écrans contrôlés.

La recette utilise un certificat local et un réseau Docker interne en HTTP. La panne réelle est provoquée uniquement sur la pile isolée. L’audit complet et le déploiement relèvent de la partie 06.

> Après validation GitHub du jalon M05, la prochaine étape prévue est la #47, consolidation des tests des huit parcours en partie 06.

# Partie 6 • Tests automatisés des huit parcours et rapports CI

29/12/2026 • Issue #47 • feature/47-automated-test-strategy • 989e738

Relier les huit parcours aux tests exécutés et rendre les résultats consultables. Les nouveaux cas vérifient le retrait définitif, la perte du rôle membre et le refus de reprise par un autre modérateur.

## Vérification

142 tests réussis, dont 23 par API, 63 tests Angular et 33 tests Playwright. Couverture des lignes de 97,90 % pour Community, 97,85 % pour Modération et 91,90 % pour Angular. Les rapports XML comptent 63 et 33 tests. Les trois recettes HTTPS ont réussi.

La CI exécute les tests unitaires, les intégrations PostgreSQL et les parcours navigateur isolés. Les scénarios réels avec Keycloak sont locaux. La panne et le redémarrage restent documentés en #46.

> Après validation de la #47, évaluer la couverture et la maintenabilité du nouveau code Java en #48.

# Partie 6 • Mesure de la qualité Java avec SonarQube et JaCoCo

29/12/2026 • Issue #48 • feature/48-sonarqube-jacoco • 15a64ed

Mesurer les lignes exécutables couvertes et la maintenabilité du nouveau code Java de chaque API. Séparer la référence Git, la version analysée et les mesures globales.

## Vérification

Quatre tests de seuils réussis. Comparaison historique de la #42 aux derniers changements métier, Community 14 lignes exécutables sur 14 couvertes et Modération 16 sur 18, soit 100 % et 88,9 %. Maintenabilité A des deux côtés. Aucun changement de production Java propre à la #48.

Le rapport historique illustre la mesure sur des changements réels. Sans nouvelle ligne exécutable, la couverture différentielle reste sans objet. Le serveur temporaire est réservé au runner GitHub, les rapports archivés assurent la traçabilité.

> Après validation, construire et démarrer les trois images applicatives en #49.

## Reprise du contrôle #48

Après l’envoi à SonarQube, le client HTTP ne récupérait pas les résultats. La lecture utilise désormais une connexion neuve et une reprise bornée. Cinq tests locaux réussis, dont le contrôle du refus HTTP. La PR #88 conserve les exécutions avant et après correction.

# Partie 6 • Construction et démarrage des trois images applicatives

29/12/2026 • Issue #49 • feature/49-docker-images • 9825073

Construire les deux services et le site à partir des sources, puis exécuter les mêmes parcours sans monter de JAR ou de répertoire dist. Le navigateur garde le port HTTPS 18443.

## Vérification

Deux constructions, dont une sans cache de couches, ont produit des JAR et des fichiers web identiques. Les API tournent sous le compte 10001 et Nginx sous le compte 101. TLS, routage, tests API et parcours Angular de modération réussis.

Les empreintes comparées concernent le contenu applicatif. Les métadonnées et attestations peuvent modifier les identifiants des images. PostgreSQL et Keycloak conservent leurs volumes. Aucune publication durant cette étape.

> Après validation, vérifier les dépendances, les secrets et les images en #50.

# Partie 6 • Contrôles des dépendances, des images et des secrets

30/12/2026 • Issue #50 • feature/50-security-scans • b0d20c3

Bloquer les images présentant une alerte critique ou un secret détecté et surveiller les dépendances sur les PR, sur main et chaque lundi. Une absence de rapport empêche aussi la validation.

## Vérification

Quatre tests de politique réussis. Les cinq alertes critiques de l’image web ont disparu après correction. Les scans des trois images et des sources ne remontent plus d’alerte critique ou élevée ni de secret. Recettes HTTPS, API et interface réussies après reconstruction.

La mesure est datée et dépend des bases du scanner. Le contrôle porte sur les trois images applicatives et les sources Git. Il ne couvre ni l’historique Git, ni les services tiers, ni les fichiers locaux exclus. Les paquets Alpine évoluent entre deux constructions.

> Après validation, automatiser le contrôle des versions et la livraison privée dans GHCR en #51.

# Partie 6 • Livraison privée en attente des trois paquets GHCR

30/12/2026 • Issue #51 • feature/51-delivery-ghcr • 94cd31c

La livraison reste suspendue à la demande de la responsable du projet. Les trois paquets GHCR doivent être privés et liés au dépôt avant tout nouvel envoi. La #51 reste ouverte et la partie 06 est partiellement réalisée.

## Vérification

Treize tests locaux réussis. CI, SonarQube et Trivy réussis sur 94cd31c. Le premier envoi a créé un paquet Community public sans étiquette malgré le refus de GHCR. Retrait ciblé autorisé et vérifié par absence dans la liste, réponse 404 et accès anonyme refusé.

Aucune livraison privée validée. La création automatique des paquets est interdite. La PR #91 doit rester ouverte. Le déploiement, les mesures, l’audit et la soutenance restent à réaliser.

> Attendre trois paquets privés liés au dépôt et vérifier les droits avant de reprendre la #51. Conserver les #52 à #58 dans le backlog.

# Partie 6 • Livraison locale vérifiée dans Minikube

31/12/2026 • #51 • ff184c8

Le 31 décembre, les trois paquets sont inaccessibles (HTTP 404). Sur décision de la responsable, le critère de la #51 devient la livraison locale vérifiée. Le workflow ne dispose plus du droit de publier. Les images restent sur le poste et le nœud de démonstration.

## Reproduction

Depuis la racine propre du dépôt avec Docker et Minikube démarrés, sélectionner le contexte minikube. Exécuter node --test scripts/local-images.test.cjs scripts/check-delivery.test.cjs scripts/quality.test.cjs puis node scripts/local-images.cjs. Lire les rapports filtrés et delivery.json sous .local/checks/<commit>/. Consulter gh pr checks 91 pour le contrôle indépendant de la PR.

## Résultats

13 tests réussis. Trivy ne relève aucun secret ni alerte critique ou élevée sur les sources et les trois images. Les trois empreintes de configuration concordent sur Minikube.

Le chargement est local et explicite. La CI analyse une reconstruction indépendante. Seule la comparaison locale des configurations établit le lien entre le contenu contrôlé et le nœud. Les bases Trivy et les mises à jour Alpine évoluent. Aucun déploiement de pod dans cette étape.

> Voir docs/preuves/06/51/ pour le détail des empreintes.

# Partie 6 • Déploiement Minikube suspendu après échec des sondes

31/12/2026 • Issue #52 • feature/52-kubernetes • acb569e

La #51 est intégrée par la PR #91. La #52 doit rendre les huit parcours accessibles en HTTPS dans pme-demo, séparément de la recette Compose. Le profil partagé reste actif. La recette est interrompue sur décision de la responsable en cas d’instabilité persistante.

## Vérification

16 tests Node réussis. Validation serveur des 11 objets réussie. Volume de 2 Gio lié. Keycloak a échoué à la sonde de démarrage et le déploiement a dépassé 480 s. Les cinq réplicas prêts ensemble, HTTPS et la conservation des données après reprise restent à vérifier.

Un événement NodeNotReady, des redémarrages et des interruptions des métriques ont persisté. Aucun arrêt par manque de mémoire observé dans le compteur du nœud. La cause exacte reste ouverte. Seuls les cinq déploiements de pme-demo sont à zéro, avec volume conservé. Le profil partagé reste actif.

> Reprendre la #52 sur le profil partagé une fois stable, contrôler l’import du realm, les cinq réplicas et la recette HTTPS. Maintenir les #53 à #58 en attente.

# Partie 6 • Déploiement HTTPS des cinq composants sur Minikube

31/12/2026 • #52 • f65913d

Isoler la démonstration dans pme-demo sur le profil partagé, sans toucher aux données des autres projets. La livraison locale ce4d461 est réutilisée après contrôle des trois empreintes. Le choix du port dépend de PME_MINIKUBE.

## Résultats

16 tests Node réussis. Cinq pods prêts, 14 contrôles HTTPS et US01 à US08 validés. Quatre annonces et quatre signalements identiques sur le même volume après remplacement de PostgreSQL. Sept contrôles espacés de 20 s sans redémarrage ni erreur HTTPS.

Un seul nœud, un réplica par composant, certificat local et Keycloak en mode développement. La reprise du volume ne démontre ni sauvegarde externe ni haute disponibilité.

> Voir docs/preuves/06/52/ pour les mesures, captures et commandes.

# Partie 6 • Supervision des deux API dans Prometheus et Grafana

31/12/2026 • Issue #53 • feature/53-observability • c5dfe21

Relier la charge et les refus HTTP aux ressources de chaque processus Java. Utiliser la supervision existante et réserver le port de gestion à Prometheus.

## Vérification

48 tests Java réussis. Les deux cibles sont UP, les dix requêtes du tableau renvoient des valeurs et le fichier de configuration est présent dans Grafana. Les 14 contrôles HTTPS et la recette de signalement passent. Les chemins de gestion externes répondent 404.

Le tableau affiche la disponibilité de la collecte, la mémoire du tas et le CPU de la JVM. Le p95 serveur est estimé sur des classes de latence. La mesure utilisateur est distincte. L’API Grafana refuse l’accès sans session avec 401. Le rendu authentifié reste à contrôler visuellement.

> Mesurer les lectures avec k6 en #54.

# Partie 6 • Charge HTTPS avec k6 et mesure du p95

01/01/2027 • Issue #54 • feature/54-load-tests • af6af40

Comparer les lectures de la liste et des fiches sur six annonces fictives. Les deux phases mesurées excluent les 20 secondes de préchauffage et la préparation. La cible du projet est un p95 inférieur à 500 ms.

## Vérification

À 10 utilisateurs sur 120 s, 2 360 lectures, 19,67 par seconde, p95 de 15,83 ms et zéro erreur. Les 2 497 vérifications de contenu passent. Sept observations HTTPS et cinq pods stables pendant et après la charge.

Données limitées, sans écriture concurrente. Le client et la cible partagent le nœud. Les temps HTTP excluent le rendu Angular et les négociations initiales. Une seule série ne permet pas de déduire une capacité de production.

> Tester la reprise automatique d’un pod PME et mesurer la durée d’indisponibilité en #55.

# Partie 6 • Reprise après remplacement du pod Community

01/01/2027 • Issue #55 • feature/55-recovery • f97aea8

Mesurer l’effet du remplacement d’un réplica sur les visiteurs. Le test porte sur le profil Minikube, la stratégie Recreate et le jeu de six annonces de la #54.

## Vérification

Pod remplacé, même image, même volume et six fiches identiques. Coupure observée de 17,906 s. Première réponse rétablie à 18,943 s après déclenchement, suivie de deux succès. Les 14 contrôles HTTPS passent après reprise.

Une seule répétition sur un nœud. Les sondes réduisent l’envoi vers un pod non prêt mais un réplica unique laisse une interruption. Aucune conclusion sur une panne du nœud, la restauration de sauvegarde ou la disponibilité mensuelle.

> Consolider les observations de sécurité et les risques résiduels en #56.

# Partie 6 • Audit de sécurité du prototype V1

01/01/2027 • Issue #56 • feature/56-security-audit • 9d52a69

Évaluer les protections du prototype sur données fictives et identifier les risques résiduels avant toute extension du périmètre. Les tests fonctionnels complètent la revue des configurations et des résultats de la CI.

## Vérification

TLS 1.3, origine et droits vérifiés. 251 lignes de journaux examinées, aucun motif sensible relevé. Trois autorisations refusées au compte par défaut. Trivy sans alerte critique et maintenabilité A pour les deux services. Cinq pods prêts.

Contrôle daté sur le nœud local, limité aux configurations et scénarios décrits. Les journaux sont échantillonnés. Ni test d’intrusion, ni validation d’un hébergement de production. Les services tiers et les anciennes images demandent une revue séparée.

> En #57, isoler les flux internes manquants, effectuer les contre-tests et classer les actions restantes.

# Partie 6 • Plan de remédiation et isolation réseau

01/01/2027 • Issue #57 • feature/57-remediation-plan • 968e3af

Réduire les flux entrants autorisés dans le cluster partagé. Prioriser les autres risques selon leur impact et leur exposition. Distinguer les correctifs appliqués des actions proposées avant une ouverture externe.

## Vérification

16 tests Node réussis. Ancienne configuration refusée, quatre politiques vérifiées après correction. Lecture métier permise depuis Nginx et collecte directe bloquée. Deux API supervisées. Sur 120 s à 10 utilisateurs, 2 370 lectures, p95 de 9,69 ms et zéro erreur.

Le filtrage dépend des labels et du CNI. Le certificat local et le mode de développement restent limités au prototype. Les mesures de disponibilité et les risques résiduels restent à présenter.

> En #58, préparer la livraison locale et la soutenance, vérifier les critères et les limites de preuve.

# Partie 6 • Livraison locale et soutenance CESI

01/01/2027 • Issue #58 • feature/58-cesi-delivery • 7615390

Livrer le prototype local avec les preuves des huit parcours et le scénario de 20 minutes. Distinguer les exigences des six pages CESI des points à vérifier dans la grille complémentaire.

## Vérification

Archive candidate extraite, 16 tests Node réussis et cinq déploiements rendus. Cinq composants prêts, 14 contrôles HTTPS et dix requêtes de supervision réussis. Huit US clôturées. Vidéo locale relue.

La grille séparée reste introuvable. Deux types de tests sont exigés page 5. Aucune obligation de deux plateformes dans les six pages. Rendu Grafana connecté et répétition chronométrée à confirmer.

> Répéter la démonstration avec k6 en direct et confronter la matrice à la grille dès réception.
