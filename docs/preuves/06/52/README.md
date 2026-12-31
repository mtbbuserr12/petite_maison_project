# #52 • Déploiement HTTPS des cinq composants sur Minikube

[Issue #52](https://github.com/mtbbuserr12/petite_maison_project/issues/52) · [PR #92](https://github.com/mtbbuserr12/petite_maison_project/pull/92) · [Code f65913d](https://github.com/mtbbuserr12/petite_maison_project/commit/f65913d) · [Premier essai suspendu](https://github.com/mtbbuserr12/petite_maison_project/blob/ce4d461/docs/preuves/06/52/README.md)

31 décembre 2026. Isoler la démonstration dans pme-demo sur le profil partagé, sans toucher aux données des autres projets. La livraison locale ce4d461 est réutilisée après contrôle des trois empreintes. Le choix du port dépend de PME_MINIKUBE.

## Résultats de la reprise

16 tests Node réussis. Cinq pods prêts, 14 contrôles HTTPS et US01 à US08 validés. Quatre annonces et quatre signalements identiques sur le même volume après remplacement de PostgreSQL. Sept contrôles espacés de 20 s sans redémarrage ni erreur HTTPS.

| Moment | Mesure Docker du conteneur Minikube | CPU instantané |
|---|---|---|
| Avant | 7,423 Gio sur 8 | 125,57 % |
| Après mise au repos des anciens services | 6,115 Gio sur 8 | 60,53 % |
| Après la recette | 7,260 Gio sur 8 | 53,77 % |

Les valeurs instantanées de Docker sont rapportées à un cœur pour le CPU. Elles diffèrent de kubectl top qui mesure le nœud Linux. Les mesures ne suffisent pas à attribuer un gain CPU durable.

1. Inventaire des volumes, dépendances, réplicas, conteneurs éphémères, propriétaires et de la synchronisation GitOps. Sauvegarde locale de l’état initial et des commandes inverses. Aucun secret enregistré dans les rapports.
2. Arrêt ordonné d’un ancien environnement Compose avec volume et réduction à zéro du contrôleur de synchronisation dédié à l’autre projet, puis de ses cinq déploiements et deux StatefulSets. Les deux volumes de 2 Gio restent liés avec rétention. Les services système, la supervision, le laboratoire sans volume et le conteneur à suppression automatique restent actifs.
3. Contrôle du contexte, des trois images et des rapports Trivy de ce4d461. Démarrage ordonné en 85 s environ. Import du realm confirmé. Les seuils de sonde et les limites sont restés actifs. PostgreSQL, Keycloak, Community, Modération et Nginx avec Angular étaient prêts simultanément.
4. Le navigateur de recette suivait toujours le port 18443. Le correctif dans `frontend/recette/browser.cjs` réutilise la même origine que le reste de la recette. `scripts/deploy.test.cjs` détecte le retour d’un port fixe.
5. Les commandes de restauration propres au poste sont dans `.local/restore-pme52.ps1`. Une fois la démonstration mise au repos, exécuter ce script depuis la racine. Il contrôle les identifiants des volumes avant remise à un réplica des bases, des applications et du contrôleur, puis relance les deux conteneurs locaux. Ne pas l’exécuter pendant la démonstration.

## Parcours vérifiés

| US | Contrôle réel |
|---|---|
| 01 et 02 | Consultation mobile, refus sans jeton 401, identité invalide, renouvellement puis déconnexion |
| 03 et 04 | Publication 201, titre vide 400, modification 200, retrait 204 puis 404. Autre membre refusé sur PUT et DELETE avec 403 |
| 05 et 06 | Signalement 201, doublon 409, consultation de la file réservée au modérateur |
| 07 et 08 | Classement et masquage, nouvelle décision identique acceptée, fiche masquée 404 et autre annonce accessible |

[Signalement mobile](report.png) · [Confirmation de masquage](hide.png). Aucune violation axe remontée sur les états de signalement, file et masquage testés.

## Fichiers et responsabilités

- `infra/k8s/base/` regroupe cinq déploiements avec sondes, limites et jetons de service désactivés, cinq services ClusterIP et la demande de stockage. `infra/k8s/overlays/minikube/` impose le namespace pme-demo.
- `scripts/deploy.cjs` vérifie la livraison, prépare les configurations à partir de `infra/nginx/default.conf` et `infra/postgres/init.sql`, puis utilise la validation serveur avant le démarrage séquentiel. Les trois images applicatives sont locales. PostgreSQL 17 et Keycloak 26.8.3 sont référencés par empreinte.
- `scripts/recipe-target.cjs`, `scripts/auth-recipe.cjs`, `scripts/test-https.cjs` et `frontend/recette/` séparent les deux origines, certificats et comptes fictifs. L’option de simulation de panne Docker est bloquée en mode Minikube.
- `scripts/deploy.test.cjs` et `.github/workflows/ci.yml` contrôlent l’isolation des recettes, les propriétés des manifestes et le rejet des révisions incorrectes. La CI appelle le test de livraison locale qui remplace l’ancien test GHCR.


## Démarrage et validation

Depuis la racine dans PowerShell, sélectionner le contexte minikube et vérifier la stabilité du nœud. Les secrets Kubernetes sont des ressources sensibles, sans présomption de chiffrement au repos. Conserver les fichiers ignorés dans `.local/minikube/` et le volume de données. Le premier contrôle de cette recette a utilisé `node scripts/deploy.cjs ce4d461057626ce957db9e2d9167fbac356802c4`. Pour une livraison plus récente, suivre la séquence ci-dessous.

~~~powershell
git status --short --branch
kubectl config current-context
kubectl --context minikube get nodes
kubectl --context minikube top nodes
docker stats minikube --no-stream
node --test scripts/deploy.test.cjs scripts/local-images.test.cjs scripts/check-delivery.test.cjs scripts/quality.test.cjs
# Pour une nouvelle livraison uniquement, reconstruire et contrôler la révision courante.
node scripts/local-images.cjs
if ($LASTEXITCODE) { throw 'Livraison à vérifier' }
node scripts/deploy.cjs (git rev-parse HEAD)
if ($LASTEXITCODE) { throw 'Déploiement à vérifier' }
kubectl --context minikube -n pme-demo get deploy,pod,svc,pvc
kubectl --context minikube -n pme-demo port-forward --address=127.0.0.1 svc/web 19443:443
~~~

Le transfert reste au premier plan. Après confirmation des cinq réplicas prêts, ouvrir un second terminal à la racine. Le certificat de recette est limité à ce terminal.

~~~powershell
$env:PME_MINIKUBE = '1'
$env:NODE_EXTRA_CA_CERTS = (Resolve-Path .local/minikube/localhost.crt).Path
node scripts/test-https.cjs
node frontend/recette/reports.cjs
node frontend/recette/moderation.cjs
node frontend/recette/session.cjs --https
# Après la recette uniquement, le premier script interrompt temporairement la base de démonstration.
.\scripts\test-persistence.ps1
.\scripts\test-stability.ps1
~~~

Vérifier le refus des routes internes et les réponses des parcours membre et modérateur. Confirmer la persistance avec une donnée fictive témoin après remplacement contrôlé du pod PostgreSQL. Ne pas utiliser les options Docker de panne ou de redémarrage.

La mise au repos effectuée, depuis la racine, conserve le stockage et les configurations. Attendre la fin des pods applicatifs avant de réduire PostgreSQL.

~~~powershell
kubectl --context minikube -n pme-demo scale deployment web community moderation keycloak --replicas=0
kubectl --context minikube -n pme-demo get pods
kubectl --context minikube -n pme-demo scale deployment postgres --replicas=0
kubectl --context minikube -n pme-demo get deploy,pod,pvc
~~~


Un seul nœud, un réplica par composant, certificat local et Keycloak en mode développement. La reprise du volume ne démontre ni sauvegarde externe ni haute disponibilité.
