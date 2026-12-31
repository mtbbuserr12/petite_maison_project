# #52 • Déploiement Minikube suspendu après échec des sondes

[Issue #52](https://github.com/mtbbuserr12/petite_maison_project/issues/52) · [Commit acb569e](https://github.com/mtbbuserr12/petite_maison_project/commit/acb569e) · [Partie 06](../../../parties/06-deploiement.md) · [Plan](../../../07-PLAN.md)

31/12/2026 • Branche `feature/52-kubernetes` depuis `c8e4e62`.

La #51 est intégrée par la PR #91. La #52 doit rendre les huit parcours accessibles en HTTPS dans pme-demo, séparément de la recette Compose. Le profil partagé reste actif. La recette est interrompue sur décision de la responsable en cas d’instabilité persistante.

## Fichiers et responsabilités

- `infra/k8s/base/` regroupe cinq déploiements avec sondes, limites et jetons de service désactivés, cinq services ClusterIP et la demande de stockage. `infra/k8s/overlays/minikube/` impose le namespace pme-demo.
- `scripts/deploy.cjs` vérifie la livraison, prépare les configurations à partir de `infra/nginx/default.conf` et `infra/postgres/init.sql`, puis utilise la validation serveur avant le démarrage séquentiel. Les trois images applicatives sont locales. PostgreSQL 17 et Keycloak 26.8.3 sont référencés par empreinte.
- `scripts/recipe-target.cjs`, `scripts/auth-recipe.cjs`, `scripts/test-https.cjs` et `frontend/recette/` séparent les deux origines, certificats et comptes fictifs. L’option de simulation de panne Docker est bloquée en mode Minikube.
- `scripts/deploy.test.cjs` et `.github/workflows/ci.yml` contrôlent l’isolation des recettes, les propriétés des manifestes et le rejet des révisions incorrectes. La CI appelle le test de livraison locale qui remplace l’ancien test GHCR.

## Reproduire

Depuis la racine, vérifier le contexte et les ressources avec kubectl --context minikube get nodes et kubectl --context minikube top nodes. La procédure complète de reprise et les critères de validation figurent dans docs/preuves/06/52/.

## Mesures du 31 décembre

| Contrôle | Constat |
|---|---|
| Livraison | Les trois images de `ff184c83625cf10d67058a950e664c3e5d2e3319` ont été retrouvées sur le nœud. [Empreintes et historique](../51/README.md) |
| Premier démarrage | Le provisionnement a pris environ deux minutes. PostgreSQL a été prêt après environ sept minutes. L’image 17-alpine a également été chargée depuis Docker après contrôle de sa référence. |
| Deuxième tentative | Le script attend désormais PostgreSQL puis Keycloak avant les deux API et Nginx. Le nœud est passé temporairement indisponible. Le contrôle de découverte du realm a subi des refus de connexion et des délais dépassés. Le lancement de Keycloak a atteint l’import, puis Kubernetes a redémarré le conteneur après échec de la sonde. |
| Limite | Un déploiement à zéro peut présenter un rollout terminé. Le script exige maintenant un réplica prêt pour chacun des cinq composants. La sonde TCP de Modération ne suffit pas à valider ses règles métier. |
| Arrêt | Nginx a redémarré quatre fois, PostgreSQL et Keycloak une fois chacun sur la dernière observation. Arrêt des applications, puis de PostgreSQL. Aucun pod restant dans pme-demo. Volume pgdata Bound. Nœud Ready à la fin. |

## Procédure de reprise, non validée de bout en bout

Ne relancer sur ce poste qu’une fois le profil partagé stable. Préserver les données de `.local/minikube/` et le volume du laboratoire. Les secrets Kubernetes sont des ressources sensibles, sans présomption de chiffrement au repos. Vérifier la disponibilité des métriques dans la durée et les événements de la sonde. Contrôler si l’import du realm s’est terminé avant d’envisager une correction. Ne pas effacer le volume pour recommencer.

À la racine dans PowerShell, exécuter chaque commande après réussite de la précédente. Le chargement des images exige un dépôt propre. Sur un nouveau poste, utiliser une révision validée. Lors du test initial, les trois images avaient déjà été chargées et analysées lors de la #51.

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

Le transfert reste au premier plan. Après confirmation des cinq réplicas prêts, ouvrir un second terminal à la racine. Ces tests n’ont pas été exécutés contre Minikube lors de cet essai.

~~~powershell
$env:PME_MINIKUBE = '1'
$env:NODE_EXTRA_CA_CERTS = (Resolve-Path .local/minikube/localhost.crt).Path
node scripts/test-https.cjs
node frontend/recette/reports.cjs
node frontend/recette/moderation.cjs
node frontend/recette/session.cjs --https
~~~

Vérifier le refus des routes internes et les réponses des parcours membre et modérateur. Confirmer la persistance avec une donnée fictive témoin après remplacement contrôlé du pod PostgreSQL. Ne pas utiliser les options Docker de panne ou de redémarrage.

La mise au repos effectuée, depuis la racine, conserve le stockage et les configurations. Attendre la fin des pods applicatifs avant de réduire PostgreSQL.

~~~powershell
kubectl --context minikube -n pme-demo scale deployment web community moderation keycloak --replicas=0
kubectl --context minikube -n pme-demo get pods
kubectl --context minikube -n pme-demo scale deployment postgres --replicas=0
kubectl --context minikube -n pme-demo get deploy,pod,pvc
~~~

[PR #92 en brouillon](https://github.com/mtbbuserr12/petite_maison_project/pull/92) · [Dernière intégration validée](https://github.com/mtbbuserr12/petite_maison_project/pull/91)

## Résultats

16 tests Node réussis. Validation serveur des 11 objets réussie. Volume de 2 Gio lié. Keycloak a échoué à la sonde de démarrage et le déploiement a dépassé 480 s. Les cinq réplicas prêts ensemble, HTTPS et la conservation des données après reprise restent à vérifier.

Un événement NodeNotReady, des redémarrages et des interruptions des métriques ont persisté. Aucun arrêt par manque de mémoire observé dans le compteur du nœud. La cause exacte reste ouverte. Seuls les cinq déploiements de pme-demo sont à zéro, avec volume conservé. Le profil partagé reste actif.

## Suite

Reprendre la #52 sur le profil partagé une fois stable, contrôler l’import du realm, les cinq réplicas et la recette HTTPS. Maintenir les #53 à #58 en attente.
