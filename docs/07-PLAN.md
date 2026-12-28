# Bilan et feuille de route • 27 décembre 2026

Le tableau courant figure dans docs/02-SUIVI.md. Les six parties réunissent les preuves historiques et les tâches à venir. Les critères, les tests de recette et les références aux consignes sont détaillés dans docs/08-VALIDATION-CESI.md.

## État des six étapes

Consulter le [tableau des six étapes](02-SUIVI.md). L’export PDF en reprend directement les lignes.

## Ce que le dépôt prouve

Les 11 commits de main se terminent en 23a4336. Le Community Service, PostgreSQL et Keycloak fonctionnent localement. Les parties 04 à 06 restent à développer. Voir docs/SOMMAIRE.md pour accéder à chaque Issue.

Poste validé → Identité testée → API vérifiée → Revue des PR

## Prochaine action vérifiable

Contrôler les PR de la série #19 à #28 et leurs résultats GitHub Actions. Attendre la validation de chaque fusion, puis actualiser main. Comparer les preuves à la grille annexe dès réception.

> Convention de lecture • Les commandes partent de la racine du dépôt sous PowerShell. Les étapes 1 et 2 sont des contrôles de reprise. À partir de la partie 04, créer les fichiers indiqués avant de lancer les commandes. En cas d’échec, noter le test à rejouer.

# Arborescence cible • un seul dépôt

Le service Annonces existe. Les éléments des parties 04 à 06 sont prévisionnels. Les créer au fil des étapes, sans générer des fichiers vides. Les sources existantes restent à leur emplacement. Les chemins relatifs ci-dessous sont ceux utilisés dans les commandes.

~~~text
petite_maison_project/
  AGENTS.md   README.md   .gitignore   .vscode/extensions.json
  docs/
    01-CONTEXTE.md ... 06-HTTPS-MINIKUBE.md
    07-PLAN.md   08-VALIDATION-CESI.md
    PME-Microservices.drawio   PME-Contexte-et-plan.pdf
    suivi/Journal.md   suivi/Journal.pdf   suivi/Guide.md   suivi/Guide.pdf
    contrats/annonces.yaml   contrats/moderation.yaml
    preuves/<etape>/<commit>/bilan.md
    preuves/06/<commit>/audit.md   preuves/06/<commit>/remediations.md
    soutenance/scenario.md   soutenance/competences.md
  scripts/diagnostic.cjs   essai-keycloak.cjs   rapport.cjs
  backend/
    community-service/     # Annonces, étape 3
    moderation-service/    # Modération, étape 5
  frontend/
    package.json   package-lock.json   angular.json   tsconfig.json
    Dockerfile   .dockerignore   public/config.json
    src/main.ts   src/index.html   src/styles.css
    src/app/app.config.ts   src/app/app.routes.ts
    src/app/auth/   src/app/listings/   src/app/reports/
  infra/
    compose.yaml   .env.example   postgres/init.sql
    keycloak/realm-pme.json   nginx/default.conf
    k8s/base/   k8s/overlays/minikube/
    monitoring/prometheus.yml
  tests/bruno/   tests/k6/lectures.js
  .github/workflows/ci.yml   .github/workflows/images.yml
  .local/       # ignoré par Git, certificats et paramètres personnels
~~~

## Pourquoi cette organisation ?

Le contrat HTTP appartient au service qui le fournit. Les exemples Bruno l’exercent. Les configurations de déploiement restent communes dans infra/. Le code du domaine demeure dans chaque service. Aucun partage d’entités de persistance entre les deux bases.

> Conserver uniquement les preuves filtrées. Ne jamais archiver de mot de passe, jeton, clé privée, fichier de connexion Kubernetes, chemin personnel ou export de comptes réels.

# Structure de chaque API Spring Boot

Structure cible des deux API. Remplacer MODULE par community ou moderation. La structure du premier service est détaillée dans docs/parties/03-community.md.

~~~text
backend/<service>/
  pom.xml   mvnw   mvnw.cmd   .mvn/wrapper/maven-wrapper.properties
  Dockerfile   .dockerignore
  src/main/java/fr/cesi/pme/MODULE/
    CommunityServiceApplication.java ou ModerationServiceApplication.java
    domain/           Listing.java ou Report.java, règles et états
    application/      ListingService.java ou SubmitReport.java
    application/      ListingRepository.java ou ReportRepository.java
    web/              contrôleur, requêtes, réponses, gestion des erreurs
    infrastructure/   adaptateur JPA, entités et accès PostgreSQL
    security/         SecurityConfig.java et conversion des rôles
  src/main/resources/
    application.yml
    db/migration/V1__init.sql
  src/test/java/fr/cesi/pme/MODULE/
    domain/           ListingTest.java ou ReportTest.java
    web/              tests HTTP et autorisations
    ListingIT.java ou ReportIT.java
  src/test/resources/application-test.yml
~~~

## Répartition des responsabilités

Requête HTTP → Contrôleur → Cas d’utilisation → Domaine

Cas d’utilisation → Dépôt métier → Adaptateur JPA → Base du service

Le domaine ne dépend ni de Spring MVC ni de PostgreSQL. Une interface de dépôt isole la base. Pour Modération, un client HTTP isolera l’appel interne. Éviter les interfaces sans dépendance réelle. Le contrôleur traduit les erreurs sans recopier la règle métier.

## Configuration commune prévue

Le pom fixe Java 21, Spring Boot compatible, les plugins de compilation et de tests. Surefire lance les classes Test. Failsafe exécute les IT en intégration et vérification. JaCoCo agrège les résultats. Les rapports du premier service sont disponibles sous target/.

> Les deux fichiers V1__init.sql s’appliquent à deux bases différentes. Une migration déjà appliquée est conservée. Chaque évolution suivante reçoit une nouvelle version dans le service propriétaire.

# Étape 1 • poste et dépôt

## Objectif et fichiers déjà livrés

Reproduire le diagnostic sans dépendance npm et prouver que le travail peut être conservé. AGENTS.md fixe les règles, README.md oriente le lecteur, .gitignore protège les fichiers locaux. scripts/diagnostic.cjs vérifie les versions, les origines Git et le serveur Docker. docs/03-INSTALLATION.md contient l’inventaire et les corrections.

## Contrôles de reprise dans l’ordre

~~~powershell
git status --short --branch
node .\scripts\diagnostic.cjs
if ($LASTEXITCODE) { throw "Reprendre le diagnostic" }
git branch -avv
git ls-remote origin HEAD refs/heads/main
if ($LASTEXITCODE) { throw "Lecture GitHub à reprendre" }
git rev-parse HEAD
~~~

1. Repérer toute modification locale avant d’éditer. 2. Contrôler les onze prérequis. 3. Vérifier la branche et sa référence suivie. 4. Lire GitHub puis comparer le dernier identifiant avec HEAD quand on se trouve sur main synchronisée.

## Résultats et décision

| Vérification | Preuve conservée | Suite |
|---|---|---|
| JDK, compilateur, Node et npm | Java 21.0.13.1, Node 24.22.3, npm 11.19.1 | Conserver ces installations |
| Docker et WSL | Serveur Linux 29.10.2, mode WSL 2 | Surveiller la mémoire |
| Git et Codex | Travail local et envois GitHub vérifiés | Garder la signature locale noreply |
| Maven | Absent au diagnostic initial | Wrapper du Community Service vérifié en 3A |

Le premier diagnostic restreint a renvoyé 1. La reprise sur le poste a donné 11 sur 11. Un premier push a demandé une connexion interactive, ensuite effectuée. Le mode précis de connexion à ChatGPT reste non documenté.

> Critère atteint : diagnostic à 0, lecture et publication vérifiées, modifications locales possibles. Livrables conservés : inventaire, script, suivi et historique Git. Aucune réinstallation nécessaire.

# Étape 2 • laboratoire d’identité

## Objectif et montage validé

Comparer deux comptes fictifs, un refus et le remplacement d’un pod. scripts/essai-keycloak.cjs partage les assertions Docker et Minikube. docs/04-ESSAIS-KEYCLOAK.md et docs/06-HTTPS-MINIKUBE.md décrivent le domaine pme, le client essai, le certificat temporaire et la sonde de disponibilité.

## Reprise facultative en cas de changement

~~~powershell
git status --short --branch
docker stats minikube --no-stream --format '{{.MemUsage}}'
kubectl --context minikube -n pme-essai get deploy,svc,pods
node --check scripts/essai-keycloak.cjs
node scripts/essai-keycloak.cjs
if ($LASTEXITCODE) { throw "Revoir le laboratoire Docker" }
node scripts/essai-keycloak.cjs --minikube
if ($LASTEXITCODE) { throw "Contrôler la restauration HTTP" }
kubectl --context minikube -n pme-essai get deploy,svc,pods
~~~

Contrôler d’abord la mémoire, le pod HTTP et la disponibilité du port 18443. Le premier essai crée puis arrête un conteneur. Le second interrompt temporairement le déploiement identite. Réserver cette commande à pme-essai, sans modification concurrente. Voir les fiches historiques de la partie 2.

## Ce qui a permis de valider

| Cas observé | Résultat et interprétation |
|---|---|
| Découverte HTTPS et connexion | 200 pour Alice et Sam, rôles vérifiés |
| Mauvais mot de passe | 400 invalid_grant sans jeton, attente 401 corrigée |
| Remplacement | Deux UID différents, mêmes assertions après réinjection |
| Retour HTTP | RollingUpdate, port 8080, pod prêt, 7,386 Gio sur 8 |

> Critère atteint : sorties à 0 et retour du service vérifié. Les essais n’ont pas été relancés pour rédiger le bilan. L’application finale devra encore démontrer la persistance, le parcours navigateur et les permissions 401/403.

# Étape 3 • du domaine au stockage

## 3A. Reproduire le contrôle du service • #19 et #20

Le Wrapper fournit Maven 3.10.2. Le test ciblé vérifie les invariants de Listing sans dépendance au serveur. Depuis la racine, contrôler le JDK et exécuter le test du domaine.

~~~powershell
git status --short --branch
Set-Location backend/community-service
.\mvnw.cmd -v
.\mvnw.cmd "-Dtest=ListingTest" test
Set-Location ../..
~~~

Résultat final • Dix tests du domaine. Les six échecs initiaux ont mis en évidence les titres invalides avant correction. Le domaine conserve aussi les règles de propriété lors d’une modification ou d’un retrait.

## 3B. Préparer PostgreSQL et Keycloak • #21 à #24

Depuis la racine, générer les paramètres locaux puis vérifier le fichier Compose sans afficher les valeurs. Démarrer les deux dépendances. Attendre la découverte du domaine pme avant les appels authentifiés.

~~~powershell
node scripts/init-dev.cjs
docker compose --env-file .local/dev.env -f infra/compose.yaml config --quiet
docker compose --env-file .local/dev.env -f infra/compose.yaml up -d postgres keycloak
docker compose --env-file .local/dev.env -f infra/compose.yaml ps
~~~

| Composant | Effet attendu |
|---|---|
| PostgreSQL | Seul le compte applicatif concerné accède à sa base métier. Le volume persiste après redémarrage. |
| Flyway | La migration V1 crée listings et les index. Une seconde exécution ne crée rien de plus. |
| JPA | Le schéma est vérifié puis les annonces sont conservées et filtrées. |
| Keycloak | Les deux clients techniques permettent de vérifier les droits sur des données fictives. |

> Les paramètres de .local/dev.env ne doivent jamais être publiés. Le guide de démarrage dans backend/community-service/README.md décrit les ports et la reprise.

# Étape 3 • API, tests et livraison

## 3C. Rejouer les tests des #25 à #27

Dans PowerShell depuis la racine, reconstruire le JAR, lancer les deux suites, contrôler le seuil de couverture et revenir à la racine. Docker est nécessaire à Testcontainers. Pour la recette externe, vérifier que les deux services de 3B sont prêts.

~~~powershell
Set-Location backend/community-service
.\mvnw.cmd -B -ntp -itr clean verify
if ($LASTEXITCODE) { throw "Validation Maven à reprendre" }
Set-Location ../..
node scripts/test-restart.cjs
npm.cmd install --prefix .local/bruno --ignore-scripts --no-fund --no-audit @usebruno/cli@4.4.0
node scripts/test-bruno.cjs
~~~

Le premier script vérifie la persistance entre deux démarrages du JAR. Le second lance les requêtes de tests/bruno/annonces/. Le fichier docs/contrats/annonces.yaml définit les six opérations.

| Parcours | Réponse |
|---|---|
| Visiteur | 200 pour la liste et le détail publié. Les annonces masquées et retirées sont exclues. |
| Membre | 201 à la création, 200 à la modification, 204 au retrait puis 404. |
| Refus | 400 pour les données invalides, 401 sans identité valide, 403 pour le mauvais propriétaire. |

## 3D. Relire les preuves • #28

Depuis la racine, utiliser git status --short --branch puis git diff --check. Vérifier également les nouveaux fichiers. Les résultats filtrés et la couverture sont dans docs/preuves/03/. Le journal est généré avec node scripts/rapport.cjs --apercu.

> 21 tests Java et 12 assertions Bruno réussis. Vérifier la CI sur la révision à intégrer. Chaque fusion requiert un accord explicite. La #29 reste bloquée tant que la série n’est pas validée.

# Étape 4 • publier depuis Angular

## 4A. Construire le parcours US01 à US04

Après intégration de l’étape 3, repartir de main synchronisée. Vérifier la compatibilité Angular et Node avant de retenir la version. Exemple de création initiale avec Angular 22, à exécuter une seule fois.

~~~powershell
git status --short --branch
git switch main
git pull --ff-only
git switch -c feature/29-init-angular
if (Test-Path frontend) { throw "Client déjà présent" }
npx @angular/cli@22 new frontend --routing --style=css --skip-git --skip-install
Set-Location frontend
npm install
npm test -- --watch=false
npm run build
Set-Location ..
~~~

Le générateur prépare le routage. npm install crée le verrou à conserver. Utiliser npm ci aux exécutions suivantes. Compléter les sources avant les tests et la compilation. Ajouter le contrôle npm ci, tests et build à ci.yml.

| Fichier ou dossier | Contenu à écrire |
|---|---|
| frontend/public/config.json et src/app/auth/ | Émetteur, identifiant public, connexion par code avec PKCE, déconnexion. Aucun secret client dans Angular. |
| src/app/listings/ et app.routes.ts | Liste paginée, détail, formulaire accessible, retrait confirmé et affichage des erreurs. Tests associés .spec.ts. |
| backend/community-service | Réutiliser les contrôles de propriété de la partie 03 et tester les refus depuis Angular. |
| infra/nginx/default.conf | Servir Angular, repli sur index.html, conserver les chemins /api/listings, bloquer les routes internes. Certificat local valide. |
| frontend/Dockerfile et infra/compose.yaml | Construire le client puis servir sa sortie via Nginx. Ajouter les services annonces et web. Monter les certificats hors Git. |

> Configurer Keycloak avec URL de retour et origine HTTPS précises. L’émetteur public doit correspondre à celui vérifié par l’API. Ne plus utiliser le flux par mot de passe du laboratoire. Le navigateur n’envoie le jeton qu’aux destinations autorisées.

# Étape 4 • valider les droits et l’accès

## 4B. Vérifier le site assemblé

Depuis la racine, après création des fichiers et des images locales. Les noms web et annonces sont les clés de services proposées pour Compose. Préparer le certificat de localhost et l’autorité locale dans .local. Prévoir un contrôle de disponibilité pour chaque dépendance.

~~~powershell
$c = @('compose','--env-file','.local/dev.env','-f','infra/compose.yaml')
docker @c config --quiet
docker @c up -d --build postgres keycloak annonces web
docker @c ps
docker @c exec web nginx -t
curl.exe --cacert .local/ca.crt -i https://localhost/api/listings
~~~

La première ligne regroupe les paramètres PowerShell. Valider le fichier avant de démarrer. Vérifier ensuite les conteneurs, la syntaxe Nginx et la lecture publique en HTTPS. Contrôler que la réponse est du JSON, sans page HTML de secours.

## Parcours à réaliser avec deux membres distincts

| Test | Ce que l’on doit observer |
|---|---|
| Visiteur anonyme | Liste paginée et détail disponibles, publication sans jeton à 401 |
| Alice connectée | Création 201 puis modification autorisée de son annonce |
| Noé connecté | Modification et retrait de l’annonce d’Alice à 403, contenu inchangé |
| Alice retire l’annonce | Disparition de la liste publique, détail à 404 |
| Clavier et mobile | Ordre du focus, libellés, erreurs annoncées, contrastes et absence de défilement horizontal injustifié |

Les tests d’autorisation doivent aussi appeler directement l’API. Cacher un bouton ne prouve pas la sécurité. Documenter les tailles d’écran et les anomalies d’accessibilité. Rejouer chaque échec après correction.

> Validation et livrables : code du client, configuration HTTPS, tests du propriétaire et rapport de parcours sous docs/preuves/04/. Le contrôle ciblé d’accessibilité ne vaut pas audit complet RGAA. Ne passer à Modération qu’après vérification du retrait et des refus.

# Étape 5 • signaler et modérer

## 5A. Préparer le deuxième service

Reprendre la structure Maven validée et les versions du premier service. Utiliser le générateur de l’étape 3 avec les valeurs propres à Modération. Ne pas dupliquer les classes du domaine Annonces.

~~~powershell
git status --short --branch
git switch main
git pull --ff-only
git switch -c feature/37-init-moderation-service
if (Test-Path backend/moderation-service) { throw "Dossier existant" }
$u = 'https://start.spring.io/starter.zip?type=maven-project'
$u += '&javaVersion=21&groupId=fr.cesi.pme&language=java'
$u += '&artifactId=moderation-service&packageName=fr.cesi.pme.moderation'
$u += '&dependencies=web,validation'
Invoke-WebRequest -Uri $u -OutFile .local/moderation.zip
Expand-Archive .local/moderation.zip backend/moderation-service
Set-Location backend/moderation-service
.\mvnw.cmd -v
.\mvnw.cmd "-Dtest=ReportTest" test
.\mvnw.cmd verify
Set-Location ../..
~~~

Contrôler le Wrapper puis créer le domaine et ses tests avant de lancer ReportTest. Ajouter les dépendances de persistance et de sécurité comme en 3C, avec la base moderation et son utilisateur dédié. Étendre la CI au second service.

## Responsabilités et preuves à construire

| Fichier ou composant | Règle ou configuration |
|---|---|
| Report.java et ReportTest.java | Motif requis, auteur distinct du propriétaire, transitions de décision contrôlées |
| SubmitReport.java et client Annonces | Lire le propriétaire par API interne, refuser si la vérification est impossible |
| V1__init.sql dans Modération | Reports et décisions. Index unique conditionnel sur annonce et auteur pour les signalements actifs. Identifiant unique de décision. |
| docs/contrats/moderation.yaml | POST /api/reports, file réservée et décision. Décrire le conflit 409 et les échecs réseau. |

> Livrer d’abord US05 : un motif absent échoue, l’auto-signalement est refusé et deux requêtes concurrentes identiques ne créent qu’un signalement actif. Vérifier la contrainte dans PostgreSQL avec ReportIT.

# Étape 5 • vérifier la coopération

## 5B. Parcours de décision US06 à US08

Modérateur → Modération enregistre → Annonces confirme → Visibilité vérifiée

Proposition : enregistrer une décision en attente avec identifiant stable. Envoyer une demande de masquage protégée à Annonces. Après une coupure, réutiliser le même identifiant et confirmer l’état final. Une décision de classement ne change pas la visibilité.

| Modification | Résultat recherché |
|---|---|
| Keycloak et SecurityConfig.java | Rôle moderateur sur la file. Identité technique dédiée et audience vérifiée pour le masquage interne. |
| Annonces, client HTTP de Modération | Contrat interne protégé, délai borné, reprise sans doublon. Aucune exposition directe par Nginx. |
| frontend/src/app/reports/ | Motif, file, classement, masquage, confirmation en attente, erreurs lisibles. |
| Nginx et Compose | Route publique /api/reports vers moderation. Ajouter le service et ses dépendances. |

## Séquence de vérification à la racine

~~~powershell
.\backend\community-service\mvnw.cmd -f backend/community-service/pom.xml verify
.\backend\moderation-service\mvnw.cmd -f backend/moderation-service/pom.xml verify
npm --prefix frontend test -- --watch=false
npm --prefix frontend run build
docker compose --env-file .local/dev.env -f infra/compose.yaml up -d --build
~~~

Rejouer les deux suites, tester Angular et reconstruire la pile. Depuis tests/bruno/moderation, essayer successivement le membre, le modérateur puis le visiteur. Couper la réponse après masquage dans un test contrôlé, relancer et compter les décisions.

> Critère de passage : 403 pour le membre, classement sans masquage, décision confirmée une fois malgré la reprise, liste sans l’objet et détail 404. Livrer les tests de panne, les contrats et les preuves de parcours. Un refus incomplet bloque la validation.

# Étape 6 • construire et déployer

## 6A. Automatiser les contrôles

| Fichier prévu | Configuration à fournir |
|---|---|
| .github/workflows/ci.yml | Sur branche et demande de fusion, exécuter les vérifications Maven des deux API et la compilation Angular. Publier rapports JUnit, JaCoCo et analyse SonarQube. |
| Dockerfile et .dockerignore de chaque composant | Construction en plusieurs phases, runtime réduit, utilisateur non privilégié, exclusion des paramètres locaux. |
| .github/workflows/images.yml | Sur main validée, construire les images étiquetées avec le commit, scanner chacune avec Trivy, publier dans GHCR uniquement après réussite et autorisation. |
| infra/k8s/base/ | kustomization.yaml, deployments.yaml, services.yaml, config.yaml, stockage PostgreSQL persistant et sondes. Définir les demandes et limites à partir des mesures. |
| infra/k8s/overlays/minikube/ | kustomization.yaml, namespace dédié pme-demo, images vérifiées, routes HTTPS, références aux secrets provisionnés localement. |

## 6B. Déploiement manuel futur

Préparer les outils de scan, l’accès aux images, l’espace pme-demo et les secrets hors dépôt. Exemple de contrôle d’une image construite localement, à répéter pour les autres avant publication. Ne pas utiliser pme-essai comme cible de démonstration.

~~~powershell
git status --short --branch
$tag = git rev-parse --short HEAD
docker build -t "pme-annonces:$tag" backend/community-service
trivy image --severity CRITICAL --exit-code 1 "pme-annonces:$tag"
docker stats minikube --no-stream
kubectl --context minikube apply --dry-run=server -k infra/k8s/overlays/minikube
kubectl --context minikube apply -k infra/k8s/overlays/minikube
kubectl --context minikube -n pme-demo get deploy,svc,pods,pvc
~~~

> Vérifier les ressources avant application. Le mode dry-run contrôle les objets sans les enregistrer. Si manque de mémoire, scan critique ou échec de validation, suspendre le déploiement. Conserver les empreintes des images et la version précédente pour permettre le retour arrière.

# Étape 6 • mesurer et soutenir

## 6C. Rejouer la démonstration et la charge

Configurer infra/monitoring/prometheus.yml pour collecter les métriques internes des API, sans exposition publique. Dans tests/k6/lectures.js, préparer les données fictives, l’échauffement isolé et un scénario de lecture de deux minutes avec dix utilisateurs virtuels. Définir un seuil sur les lectures réussies mesurées hors échauffement. Compter aussi les erreurs.

~~~powershell
kubectl --context minikube -n pme-demo rollout status deployment/annonces
kubectl --context minikube -n pme-demo rollout status deployment/moderation
kubectl --context minikube -n pme-demo port-forward svc/web 8443:443
~~~

Ouvrir un autre terminal à la racine. Le certificat doit couvrir localhost et être reconnu par les clients. Utiliser le même chemin réseau pour comparer deux versions. Le tunnel fait partie des conditions de mesure.

~~~powershell
curl.exe --cacert .local/ca.crt -i https://localhost:8443/api/listings
k6 run -e BASE_URL=https://localhost:8443 tests/k6/lectures.js
~~~

## Indicateurs proposés dans le suivi CESI

| Cible | Preuve et réponse à un écart |
|---|---|
| Nouveau Java couvert à 80 % ou plus, maintenabilité A | Rapports JaCoCo et SonarQube. Ajouter les cas manquants ou simplifier les méthodes. |
| Aucune vulnérabilité critique détectée | Rapport Trivy par image. Corriger, reconstruire et rescanner. |
| 95 % des lectures en 500 ms ou moins | p95 k6, taux d’erreur et métriques Prometheus. Corriger et remesurer à charge identique. |

> Livrer le bilan US01 à US08, les rapports liés au commit, les écarts et corrections, une démonstration de 20 minutes et 15 minutes de questions. Dans docs/soutenance/competences.md, répartir architecture et sécurité, interface accessible, API et SQL. Prévoir un atelier avec un succès puis deux refus 401 et 403.

# Suivi continu • publication et reprise

## Même méthode pour chaque fonctionnalité

Hypothèse → Test → Correction → Preuve → Revue

Dans docs/preuves/<etape>/<commit>/bilan.md, indiquer la date, la branche, le commit testé, le besoin, le contexte, les versions, les commandes, les résultats attendus et observés, le code de sortie et les limites. Après correction, conserver aussi le premier échec. Mettre à jour docs/02-SUIVI.md avant de régénérer le journal.

## Commandes de fin de travail • modèle futur

~~~powershell
git status --short --branch
git diff --check
node scripts/rapport.cjs --apercu
git diff --stat
# Sélection explicite des fichiers du changement après relecture
git add -- docs/02-SUIVI.md docs/07-PLAN.md docs/suivi/Journal.pdf
git diff --cached --stat
git diff --cached --check
git commit -m "docs: consigner les vérifications (#NUMERO)"
$branche = git branch --show-current
git push -u origin $branche
$ref = git ls-remote origin "refs/heads/$branche"
if ($LASTEXITCODE) { throw "Lecture distante impossible" }
($ref -split '\s+')[0] -eq (git rev-parse HEAD)
~~~

Une seule Issue par branche. Après les tests et la revue locale, commiter avec la référence de l’Issue, publier et ouvrir la PR vers main avec Closes #NUMERO. Passer en Testing. Contrôler la CI et attendre la validation explicite avant fusion. Passer en Done après intégration, puis actualiser main avant la prochaine branche.

## Règles du tableau

Terminé signifie que les critères sont atteints et la preuve disponible. En cours désigne le travail engagé ou un contrôle à reprendre. À faire désigne une activité non commencée. Une seule étape de réalisation active à la fois. Les étapes ne sont pas de taille identique.

> Le PDF regroupe les fiches historiques, le plan et les validations par partie. Ajouter les preuves datées sous un titre de premier niveau « Partie N • Date et preuve » dans docs/08-VALIDATION-CESI.md. Conserver les essais précédents. Le sommaire est recalculé à chaque export.
