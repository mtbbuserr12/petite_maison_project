# Installation, recette et arrêt • V1 locale

[Scénario](scenario.md) · [Matrice](matrice.md) · [Journaux des Issues](../parties/06-deploiement.md)

Utiliser PowerShell à la **racine de la copie Git** sauf indication contraire. Vérifier `$LASTEXITCODE` après chaque commande native. En cas d’échec, interrompre la séquence et diagnostiquer avant de reprendre. Les tests de parcours écrivent des données fictives. Les deux tests d’incident provoquent une coupure.

## 1. Choisir la bonne procédure

**Recette déjà ouverte**. Si les cinq déploiements sont prêts, conserver cette instance. Vérifier les tunnels à l’étape 3. Ne pas reconstruire ou importer une autre version pour une simple visite.

**Reprise de la recette du poste**. Conserver le répertoire ignoré `.local/minikube/`, les analyses `.local/checks/`, les images et le PVC. Le SHA des images instrumentées est distinct du SHA de l’archive documentaire. Les sources backend, frontend et Nginx n’ont pas changé depuis cette livraison. Les manifestes et les tests ont évolué.

~~~powershell
git status --short --branch
kubectl config current-context
minikube -p minikube status
kubectl --context minikube get nodes
kubectl --context minikube -n pme-demo get deploy,pod,pvc
docker stats minikube --no-stream
$revision = 'c5dfe2188c066d6279b4d6c27a83a05b2513ad1a'
# Uniquement après mise au repos des déploiements PME, avec les rapports de cette version.
node scripts/deploy.cjs $revision
~~~

Si le profil existant est arrêté, le redémarrer avec `minikube start -p minikube` après démarrage de Docker Desktop. Vérifier le contexte minikube avant de continuer. Si le volume existe et que les fichiers locaux associés manquent, s’arrêter et restaurer les fichiers d’origine.

## 2. Reconstruire sur un environnement distinct

Prérequis de la recette reproduite • Git pour Windows avec OpenSSL, Java 21, Node 24, npm, Edge, Docker Linux amd64, kubectl et Minikube. Le profil de test existant utilise containerd, Calico, un volume provisionné par défaut et 8 Gio. Pour la supervision, prévoir Prometheus Operator et Grafana dans monitoring, découverte des ServiceMonitors de pme-demo et des tableaux étiquetés comme décrit en [#53](../preuves/06/53/README.md). Vérifier que le nœud est stable, avec de la marge. Ne pas réutiliser un namespace ou un volume appartenant à une autre recette.

Depuis le dossier parent du nouveau projet, utiliser la révision figurant dans le nom du dossier de release. Le ZIP sert à consulter les sources et à tester les contrôles hors ligne. La construction des images exige les métadonnées Git.

~~~powershell
git clone https://github.com/mtbbuserr12/petite_maison_project.git pme-recette
Set-Location pme-recette
$revision = Read-Host 'SHA complet de la release'
if ($revision -notmatch '^[0-9a-f]{40}$') { throw 'Révision incorrecte' }
git switch --detach $revision
if ($LASTEXITCODE -or (git rev-parse HEAD) -ne $revision) { throw 'Révision absente' }
Push-Location frontend
try { npm.cmd ci } finally { Pop-Location }
if ($LASTEXITCODE) { throw 'Installation Angular' }
node scripts/local-images.cjs
if ($LASTEXITCODE) { throw 'Livraison à vérifier' }
node scripts/deploy.cjs $revision
if ($LASTEXITCODE) { throw 'Déploiement incomplet' }
kubectl --context minikube apply -k infra/monitoring
kubectl --context minikube -n pme-demo get deploy,pod,svc,pvc,networkpolicy
~~~

Les trois images sont construites, scannées et contrôlées dans le nœud. Le démarrage attend successivement PostgreSQL, Keycloak, Community, Moderation et le site. Les dépendances et les bases du scanner peuvent évoluer. Une reconstruction donne une nouvelle mesure. Conserver les rapports générés et comparer les résultats. Aucun envoi vers un registre.

## 3. Accès local et vérification rapide

Dans des terminaux distincts à la racine, lancer seulement les transferts manquants. Les commandes restent actives. En cas de remplacement du pod web, relancer le transfert 19443.

~~~powershell
kubectl --context minikube -n pme-demo port-forward --address=127.0.0.1 svc/web 19443:443
kubectl --context minikube -n monitoring port-forward --address=127.0.0.1 svc/monitoring-kube-prometheus-prometheus 19090:9090
kubectl --context minikube -n monitoring port-forward --address=127.0.0.1 svc/monitoring-grafana 13000:80
~~~

Dans chaque nouveau terminal de recette, initialiser les deux variables ci-dessous. Ouvrir le [catalogue](https://localhost:19443/annonces) dans Edge avec le lanceur du projet, qui limite l’exception à la clé publique du certificat local. La commande navigateur se termine à la fermeture de la fenêtre.

~~~powershell
$env:PME_MINIKUBE = '1'
$env:NODE_EXTRA_CA_CERTS = (Resolve-Path .local/minikube/localhost.crt).Path
node scripts/test-https.cjs
node scripts/test-monitoring.cjs
node frontend/recette/browser.cjs
~~~

Attendre 14 résultats HTTP attendus, deux cibles à 1 et dix requêtes renseignées. Consulter [Prometheus](http://127.0.0.1:19090/) et [Grafana](http://127.0.0.1:13000/d/pme-cesi-api/) après connexion personnelle. Les identités fictives de cette recette sont gérées sous `.local/minikube/accounts/`. Ne projeter aucune valeur de connexion.

## 4. Rejouer les tests

**Tests automatisés avec Docker actif**. Depuis la racine, hors charge et en évitant les compilations simultanées si le nœud est proche de sa limite. Les rapports Java se trouvent sous target, les rapports navigateur dans les artefacts [#47](../preuves/06/47/README.md).

~~~powershell
foreach ($service in 'community-service','moderation-service') {
  Push-Location "backend/$service"
  try {
    .\mvnw.cmd -B -ntp -itr clean verify
    if ($LASTEXITCODE) { throw $service }
  } finally { Pop-Location }
}
Push-Location frontend
try {
  npm.cmd run build
  if ($LASTEXITCODE) { throw 'Compilation' }
  npm.cmd run test:ci
  if ($LASTEXITCODE) { throw 'Tests Angular' }
  npm.cmd run test:e2e -- --workers=2
  if ($LASTEXITCODE) { throw 'Parcours navigateur' }
} finally { Pop-Location }
node --test scripts/deploy.test.cjs scripts/local-images.test.cjs scripts/check-delivery.test.cjs scripts/quality.test.cjs
~~~

**Parcours réels puis audit**. Conserver les variables de l’étape 3. Utiliser le SHA des images déployées pour l’audit. Les scripts automatisent la connexion des comptes de démonstration. Distinguer une recette réelle des doubles de test Playwright de la CI.

~~~powershell
node frontend/recette/reports.cjs
node frontend/recette/moderation.cjs
node frontend/recette/session.cjs --https
node scripts/audit.cjs $revision
.\scripts\test-stability.ps1
~~~

Les [résultats par US](../preuves/06/52/README.md), les [analyses SonarQube](../preuves/06/48/README.md), les [reconstructions Docker historiques](../preuves/06/49/README.md), les [commandes Trivy](../preuves/06/50/README.md), les [refus RBAC](../preuves/06/56/README.md) et les [contrôles réseau](../preuves/06/57/README.md) complètent ces commandes. Les recettes Compose historiques utilisent le port 18443. Ne pas les lancer simultanément sur ce poste.

**Charge**. Importer le client une seule fois si absent selon la [#54](../preuves/06/54/README.md). Préparer les six offres avec le tunnel HTTPS. Sans modification du catalogue ni test de panne en parallèle, lancer le Job dans pme-demo. Les mesures se font dans le cluster. Si les fichiers ps1 sont bloqués sur le poste, ouvrir le fichier dans VS Code, vérifier les commandes et envoyer la sélection au terminal PowerShell depuis la racine. Conserver la politique d’exécution du poste.

~~~powershell
node tests/k6/seed.cjs
.\tests\k6\run.ps1
~~~

Contrôler la chauffe de 20 s, la référence à un lecteur sur 30 s puis le plateau à dix sur 120 s. Vérifier le nombre de lectures, le p95, les erreurs, les contrôles et les pods. Lire le résultat sous `.local/minikube/` avec le nom du Job.

**Reprise et persistance**. Uniquement sur cette recette fictive, hors soutenance et hors charge, avec annonces et signalements déjà présents. Lancer séparément et attendre cinq déploiements prêts entre les interruptions. Le premier test remplace le pod Community, le second redémarre PostgreSQL et compare le contenu. Rejouer les contrôles HTTPS et de stabilité après chaque essai.

~~~powershell
node scripts/test-recovery.cjs --restart-community
node scripts/test-https.cjs
.\scripts\test-persistence.ps1
node scripts/test-https.cjs
.\scripts\test-stability.ps1
~~~

## 5. Mettre PME au repos et restaurer les autres environnements

Fermer les transferts avec Ctrl+C dans leurs terminaux. Attendre la fin des Jobs. Arrêter les clients avant la base. Les Jobs terminés peuvent rester visibles. Préserver le profil partagé, les volumes, les configurations et les fichiers locaux.

~~~powershell
$k = @('--context=minikube','-n','pme-demo')
kubectl @k get jobs,deploy,pvc
if (kubectl @k get jobs -o jsonpath='{.items[*].status.active}') { throw 'Attendre la fin des mesures' }
if ($LASTEXITCODE) { throw 'Lecture des Jobs' }
kubectl @k scale deployment web community moderation keycloak --replicas=0
if ($LASTEXITCODE) { throw 'Arrêt des clients' }
kubectl @k wait --for=delete pod -l 'app in (web,community,moderation,keycloak)' --timeout=180s
if ($LASTEXITCODE) { throw 'Vérifier les pods avant de poursuivre' }
kubectl @k scale deployment postgres --replicas=0
kubectl @k get deploy,pod,pvc
~~~

Le sélecteur de `kubectl wait` observe la fin des pods gérés par les déploiements. Il ne supprime aucune ressource lui-même. Attendre que le dernier pod de base soit arrêté et le PVC toujours lié. Pour redémarrer PME, reprendre l’étape 1.

Sur le poste inventorié uniquement, vérifier les commandes inverses de la [#52](../preuves/06/52/README.md) puis les exécuter si la démonstration est terminée. Ces fichiers restent locaux. Le script contrôle le contexte, l’absence de pods PME actifs et les identifiants des volumes avant de restaurer les réplicas et les conteneurs. Il ne fait pas partie du ZIP.

~~~powershell
Get-Content .\.local\restore-pme52.ps1 -Encoding UTF8
.\.local\restore-pme52.ps1
~~~

## 6. Produire et contrôler le ZIP local

Depuis une copie Git propre. Une seule création par SHA dans ce dossier. Le ZIP comprend les fichiers suivis de cette révision, dont le journal et les preuves. Les images et données de recette restent sur le poste. Pour contrôler un dossier déjà créé, comparer la sortie de `Get-FileHash` à SHA256SUMS.txt sans recréer le dossier.

~~~powershell
$ErrorActionPreference = 'Stop'
git status --short --branch
if (git status --porcelain) { throw 'Copie à vérifier' }
$sha = git rev-parse HEAD
if ($LASTEXITCODE -or $sha -notmatch '^[0-9a-f]{40}$') { throw 'Révision' }
$dir = ".local/release/$sha"
New-Item -ItemType Directory -Path "$dir/extrait" -ErrorAction Stop | Out-Null
$zip = "$dir/pme.zip"
git archive --format=zip --output=$zip $sha
if ($LASTEXITCODE) { throw 'Archive' }
$files = @(tar.exe -tf $zip)
if ($LASTEXITCODE -or !$files.Count -or ($files -match '(^|/)(\.local|\.git|\.env|node_modules|target)(/|$)|\.(pem|key|pfx|p12)$')) { throw 'Périmètre du ZIP' }
$hash = (Get-FileHash $zip -Algorithm SHA256).Hash
"$hash  pme.zip" | Set-Content "$dir/SHA256SUMS.txt" -Encoding ascii
tar.exe -xf $zip -C "$dir/extrait"
if ($LASTEXITCODE) { throw 'Extraction' }
Push-Location "$dir/extrait"
try {
  node --test scripts/deploy.test.cjs scripts/local-images.test.cjs scripts/check-delivery.test.cjs scripts/quality.test.cjs
  if ($LASTEXITCODE) { throw 'Tests' }
  $manifest = kubectl kustomize infra/k8s/overlays/minikube
  if ($LASTEXITCODE -or @($manifest -match '^kind: Deployment$').Count -ne 5) { throw 'Déploiements' }
  $monitoring = kubectl kustomize infra/monitoring
  if ($LASTEXITCODE -or !($monitoring -match '^kind: ServiceMonitor$')) { throw 'Supervision' }
} finally { Pop-Location }
if ($hash -ne (Get-FileHash $zip -Algorithm SHA256).Hash) { throw 'Intégrité' }
"Révision $sha | SHA256 $hash | $($files.Count) entrées | 5 déploiements et supervision"
~~~
