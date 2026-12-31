# #53 • Supervision des deux API dans Prometheus et Grafana

[Issue #53](https://github.com/mtbbuserr12/petite_maison_project/issues/53) · [Commit c5dfe21](https://github.com/mtbbuserr12/petite_maison_project/commit/c5dfe21) · [Partie 06](../../../parties/06-deploiement.md) · [Plan](../../../07-PLAN.md)

31/12/2026 • Branche `feature/53-observability` depuis `930308f`.

Relier la charge et les refus HTTP aux ressources de chaque processus Java. Utiliser la supervision existante et réserver le port de gestion à Prometheus.

## Fichiers et responsabilités

[Instrumentation et configuration c5dfe21](https://github.com/mtbbuserr12/petite_maison_project/commit/c5dfe21). Les deux pom.xml ajoutent Actuator et le registre Micrometer Prometheus. Les fichiers application.yml désactivent le port hors supervision et activent les histogrammes HTTP. SecurityConfig autorise uniquement la lecture du chemin de collecte parmi les routes de gestion. Les tests ListingApiIT et ReportApiIT vérifient son absence sur les ports métier.

Dans `infra/k8s/base/`, les services et déploiements ajoutent le port 9091. La politique réseau sépare trafic métier et collecte sur le CNI Calico du profil. La limite mémoire de chaque JVM passe de 320 à 384 Mio pour conserver une marge. Les services restent en ClusterIP. Le namespace monitoring, son opérateur Prometheus et le mécanisme de chargement des ConfigMaps Grafana sont des prérequis.

`infra/monitoring/services.yaml` cible les deux services toutes les 15 secondes. Le générateur Kustomize fournit `pme-overview.json` au conteneur de provisionnement. [Script de vérification 1a1ffd4](https://github.com/mtbbuserr12/petite_maison_project/commit/1a1ffd4) · `scripts/test-monitoring.cjs` produit un trafic synthétique puis évalue chaque requête du tableau sur la source Prometheus réelle.

## Reproduire

Depuis la racine, après livraison et déploiement des images instrumentées, appliquer kubectl --context minikube apply -k infra/monitoring. Maintenir ouverts les transferts du site et de Prometheus. Lancer node scripts/test-monitoring.cjs avec le certificat local.

Dans des terminaux distincts depuis la racine, avec le profil Minikube actif, exposer les interfaces uniquement sur la boucle locale. Le compte Grafana reste celui du poste.

~~~powershell
kubectl --context minikube -n pme-demo port-forward --address=127.0.0.1 svc/web 19443:443
kubectl --context minikube -n monitoring port-forward --address=127.0.0.1 svc/monitoring-kube-prometheus-prometheus 19090:9090
kubectl --context minikube -n monitoring port-forward --address=127.0.0.1 svc/monitoring-grafana 13000:80
~~~

Relancer le transfert HTTPS après remplacement du pod web. Le premier essai avec l’ancien transfert a donné ECONNRESET. Les 14 réponses attendues ont été obtenues après réouverture.

~~~powershell
$env:PME_MINIKUBE = '1'
$env:NODE_EXTRA_CA_CERTS = (Resolve-Path .local/minikube/localhost.crt).Path
node scripts/test-https.cjs
node frontend/recette/reports.cjs
node scripts/test-monitoring.cjs
~~~

Ouvrir [le tableau PME](http://127.0.0.1:13000/d/pme-cesi-api/) après connexion. L’opérateur sélectionne les ServiceMonitors de pme-demo, la source a pour UID prometheus et le conteneur grafana-sc-dashboard recherche le label grafana_dashboard à 1. Présence de pme-overview.json vérifiée dans /tmp/dashboards. Les requêtes PromQL sont limitées à pme-demo.

## Échantillon de validation au repos

| Indicateur | Community | Modération |
|---|---|---|
| Collecte | 1 | 1 |
| CPU processus | 4,035 % | 1,182 % |
| Tas Java utilisé | 40 800 160 octets | 50 914 984 octets |
| Erreurs 5xx par seconde | 0 | 0 |

La lecture instrumentée donne une estimation de 52,43 ms au p95 serveur pendant le premier contrôle de faible trafic. Ce résultat ne remplace pas la charge k6. Les quatre scans Trivy du commit c5dfe21 donnent zéro secret et zéro alerte élevée ou critique.

[PR #93 et contrôles](https://github.com/mtbbuserr12/petite_maison_project/pull/93) · [Issue précédente intégrée en 930308f](https://github.com/mtbbuserr12/petite_maison_project/commit/930308f)

## Résultats

48 tests Java réussis. Les deux cibles sont UP, les dix requêtes du tableau renvoient des valeurs et le fichier de configuration est présent dans Grafana. Les 14 contrôles HTTPS et la recette de signalement passent. Les chemins de gestion externes répondent 404.

Le tableau affiche la disponibilité de la collecte, la mémoire du tas et le CPU de la JVM. Le p95 serveur est estimé sur des classes de latence. La mesure utilisateur est distincte. L’API Grafana refuse l’accès sans session avec 401. Le rendu authentifié reste à contrôler visuellement.

## Suite

Mesurer les lectures avec k6 en #54.
