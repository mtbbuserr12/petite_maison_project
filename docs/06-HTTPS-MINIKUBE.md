# Étape 2 · Vérifier Keycloak après remplacement du pod

**17 décembre 2026 — Hypothèse.** Si le client retrouve le certificat attendu et si le domaine fictif est réimporté, un nouveau pod doit reproduire les accès acceptés et refusés. Comparer les réponses de deux pods distincts sur le même poste.

## 1. Montage testé

```mermaid
flowchart TB
  subgraph PC["Poste Windows"]
    C["Node.js · client HTTPS"]
    O["OpenSSL · certificat de test pour 127.0.0.1"]
    F["kubectl port-forward · 127.0.0.1:18443"]
    O --> C
    C -->|HTTPS| F
  end
  subgraph MK["Minikube · espace pme-essai"]
    D["Deployment identite · une réplique"]
    A["Pod A · Keycloak 8443"]
    B["Pod B · Keycloak 8443"]
    D -->|Premier passage| A
    D -->|Second passage| B
  end
  F -->|Tunnel A| A
  F -->|Tunnel B| B
```

Les deux passages sont successifs. Le tunnel cible directement chaque pod. Le service interne HTTP sur 8080 est indisponible pendant l’essai. La stratégie Recreate évite deux JVM simultanées au prix d’une interruption. Le poste ne publie aucun port sur le réseau extérieur.

## 2. Contrôles préalables

Depuis la racine du dépôt dans PowerShell, vérifier le contexte, la disponibilité du pod et la consommation globale du nœud.

~~~powershell
git status --short --branch
kubectl --context minikube -n pme-essai get deploy,svc,pods
docker stats minikube --no-stream --format '{{.MemUsage}} {{.CPUPerc}}'
~~~

État initial observé · Un pod prêt, service ClusterIP sur 8080, image Keycloak 26.8.3. Docker indique 7,569 Gio sur 8 et 110,53 % de CPU. Le plafond Docker de 8 Gio est inférieur aux 11 218 588 Kio annoncés comme allouables par Kubernetes. La mesure Docker sert ici à surveiller le conteneur Minikube.

## 3. Exécution et vérifications

Le [script partagé](../scripts/essai-keycloak.cjs) réutilise les comptes et les assertions de [l’essai Docker](04-ESSAIS-KEYCLOAK.md). Réserver ce mode au déploiement éphémère décrit ci-dessus. Ne pas modifier le déploiement pendant le test. Le port 18443 doit être libre.

~~~powershell
node --check scripts/essai-keycloak.cjs
node scripts/essai-keycloak.cjs --minikube
$LASTEXITCODE
~~~

1. Conserver en mémoire la configuration du déploiement HTTP. Vérifier la réplique unique, l’image et le port de la sonde.
2. Créer un certificat de test valable un jour pour 127.0.0.1. Limiter le conteneur à deux CPU et 1 536 Mio. Placer les données dans un volume mémoire de 128 Mio.
3. Envoyer la configuration fictive par entrée standard. La sonde HTTPS attend la découverte du domaine pme. Le client Node contrôle ensuite le certificat et l’émetteur annoncé.
4. Tester les deux rôles et le refus OAuth. Changer le libellé de phase du modèle de pod pour provoquer son remplacement. Comparer les UID Kubernetes et recommencer avec le même certificat réinjecté.
5. Fermer chaque tunnel. Restaurer le modèle HTTP puis sa stratégie de déploiement. Vérifier la disponibilité après chaque opération.

## 4. Portée du résultat

La réinjection fournit le même jeu de données aux deux pods. Elle ne démontre ni la persistance des comptes, ni le maintien des sessions, ni un fonctionnement sans interruption. Le client inspecte les rôles émis. Les contrôles 401 et 403 des futures API restent à tester. Le flux par mot de passe est réservé à cet essai local.

Si le processus est interrompu brutalement, la restauration automatique peut ne pas avoir lieu. Contrôler le port de la sonde et l’état du déploiement avant toute relance. Ne jamais archiver de mot de passe, clé privée ou jeton dans le journal.

## 5. Résultats du 17/12/2026

| Contrôle | Pod A · identite-7c9bdff4b8-mbxtr | Pod B · identite-76ccdc986f-fgk6q |
|---|---|---|
| Certificat accepté et émetteur conforme | 200 | 200 |
| Alice, membre sans rôle de modération | 200 | 200 |
| Sam, rôle de modération | 200 | 200 |
| Mot de passe erroné | 400 invalid_grant, aucun jeton | 400 invalid_grant, aucun jeton |
| Mémoire du nœud sur 8 Gio | 7,478 Gio | 7,366 Gio |

Les UID des pods diffèrent. Le script se termine avec le code 0. Le contrôle final retrouve RollingUpdate, une sonde sur 8080, un pod prêt sans redémarrage et une réponse de découverte du domaine master via le service HTTP. Mémoire finale de 7,386 Gio sur 8. Ces relevés ponctuels justifient de surveiller la mémoire avant tout ajout de service. Ils ne mesurent pas une économie durable.

Depuis la racine, contrôler le retour au montage initial après chaque essai.

~~~powershell
kubectl --context minikube -n pme-essai get deploy,svc,pods
kubectl --context minikube -n pme-essai get deploy identite -o 'jsonpath={.spec.strategy.type} {.spec.template.spec.containers[0].readinessProbe.httpGet.port}'
(kubectl --context minikube get --raw='/api/v1/namespaces/pme-essai/services/http:identite:8080/proxy/realms/master/.well-known/openid-configuration' | ConvertFrom-Json).issuer
~~~
