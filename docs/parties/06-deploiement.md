# Partie 06 — Déploiement et audit

[Sommaire des six parties](../SOMMAIRE.md) · [Plan complet](../07-PLAN.md) · [Matrice CESI](../08-VALIDATION-CESI.md)

**[Bilan final et release locale](../preuves/06/58/README.md)** · [Soutenance et schémas](../soutenance/scenario.md)

**[Bilan intermédiaire illustré et livraison locale](../preuves/06/51/README.md)** · **[Recette de la #52](../preuves/06/52/README.md)**

Le tableau décrit les objectifs. Les fiches datées sous le tableau distinguent les résultats obtenus des étapes restantes.

| Issue | Étape | Objectif | Fichiers et vérification attendue |
|---|---|---|---|
| [#47](https://github.com/mtbbuserr12/petite_maison_project/issues/47) | Finaliser les tests | Réunir JUnit, Testcontainers, Angular et E2E. | Relier les rapports aux huit US et à la version testée. |
| [#48](https://github.com/mtbbuserr12/petite_maison_project/issues/48) | Analyser la qualité | Importer JaCoCo dans SonarQube. | Comparer le nouveau code à main et vérifier la maintenabilité A. |
| [#49](https://github.com/mtbbuserr12/petite_maison_project/issues/49) | Construire les images | Préparer les Dockerfile des services et du site. | Prouver la reconstruction et le démarrage des images. |
| [#50](https://github.com/mtbbuserr12/petite_maison_project/issues/50) | Scanner les livrables | Contrôler vulnérabilités et secrets dans la CI. | Conserver les rapports filtrés et rejouer après correction. |
| [#51](https://github.com/mtbbuserr12/petite_maison_project/issues/51) | Finaliser la livraison | Construire et scanner pour Minikube. | Vérifier les empreintes des trois images locales. |
| [#52](https://github.com/mtbbuserr12/petite_maison_project/issues/52) | Déployer sur Kubernetes | Créer les manifestes infra/k8s/ pour le prototype complet. | Contrôler disponibilité, configuration et stockage. |
| [#53](https://github.com/mtbbuserr12/petite_maison_project/issues/53) | Observer les services | Rassembler les métriques avec Prometheus. | infra/monitoring/. Corréler latence, erreurs et ressources. |
| [#54](https://github.com/mtbbuserr12/petite_maison_project/issues/54) | Mesurer les performances | Préparer tests/k6/lectures.js avec données fictives. | Comparer le p95 à 500 ms avec 10 utilisateurs pendant 2 minutes après échauffement. |
| [#55](https://github.com/mtbbuserr12/petite_maison_project/issues/55) | Tester la reprise | Simuler un incident maîtrisé sur le laboratoire. | Vérifier délai de retour et intégrité des données. |
| [#56](https://github.com/mtbbuserr12/petite_maison_project/issues/56) | Auditer | Contrôler accès, dépendances, disponibilité et journaux. | docs/preuves/06/56/ regroupe les constats et les limites. |
| [#57](https://github.com/mtbbuserr12/petite_maison_project/issues/57) | Planifier les corrections | Prioriser par impact et probabilité. | Associer à chaque écart une correction et un contre-test. |
| [#58](https://github.com/mtbbuserr12/petite_maison_project/issues/58) | Préparer la soutenance | Structurer docs/soutenance/ et la démonstration. | Répéter 20 minutes de présentation et 15 minutes d’échanges. |

## Vérification de la cible

Suivre le [mode opératoire](../soutenance/installation.md) depuis la racine. Déploiement en #52, supervision en #53, charge et reprise en #54 et #55, audit et contre-tests en #56 et #57. La [matrice de soutenance](../soutenance/matrice.md) sépare les résultats mesurés des exigences à vérifier.

## #47 • Tests automatisés des huit parcours et rapports CI

Relier les huit parcours aux tests exécutés et rendre les résultats consultables. Les nouveaux cas vérifient le retrait définitif, la perte du rôle membre et le refus de reprise par un autre modérateur.

142 tests réussis, dont 23 par API, 63 tests Angular et 33 tests Playwright. Couverture des lignes de 97,90 % pour Community, 97,85 % pour Modération et 91,90 % pour Angular. Les rapports XML comptent 63 et 33 tests. Les trois recettes HTTPS ont réussi.

[Issue #47](https://github.com/mtbbuserr12/petite_maison_project/issues/47) · [Commit 989e738](https://github.com/mtbbuserr12/petite_maison_project/commit/989e738) · [Fichiers, commandes et résultats](../preuves/06/47/README.md)

## #48 • Mesure de la qualité Java avec SonarQube et JaCoCo

Mesurer les lignes exécutables couvertes et la maintenabilité du nouveau code Java de chaque API. Séparer la référence Git, la version analysée et les mesures globales.

Quatre tests de seuils réussis. Comparaison historique de la #42 aux derniers changements métier, Community 14 lignes exécutables sur 14 couvertes et Modération 16 sur 18, soit 100 % et 88,9 %. Maintenabilité A des deux côtés. Aucun changement de production Java propre à la #48.

[Issue #48](https://github.com/mtbbuserr12/petite_maison_project/issues/48) · [Commit 15a64ed](https://github.com/mtbbuserr12/petite_maison_project/commit/15a64ed) · [Fichiers, commandes et résultats](../preuves/06/48/README.md)

## #49 • Construction et démarrage des trois images applicatives

Construire les deux services et le site à partir des sources, puis exécuter les mêmes parcours sans monter de JAR ou de répertoire dist. Le navigateur garde le port HTTPS 18443.

Deux constructions, dont une sans cache de couches, ont produit des JAR et des fichiers web identiques. Les API tournent sous le compte 10001 et Nginx sous le compte 101. TLS, routage, tests API et parcours Angular de modération réussis.

[Issue #49](https://github.com/mtbbuserr12/petite_maison_project/issues/49) · [Commit 9825073](https://github.com/mtbbuserr12/petite_maison_project/commit/9825073) · [Fichiers, commandes et résultats](../preuves/06/49/README.md)

## #50 • Contrôles des dépendances, des images et des secrets

Bloquer les images présentant une alerte critique ou un secret détecté et surveiller les dépendances sur les PR, sur main et chaque lundi. Une absence de rapport empêche aussi la validation.

Quatre tests de politique réussis. Les cinq alertes critiques de l’image web ont disparu après correction. Les scans des trois images et des sources ne remontent plus d’alerte critique ou élevée ni de secret. Recettes HTTPS, API et interface réussies après reconstruction.

[Issue #50](https://github.com/mtbbuserr12/petite_maison_project/issues/50) · [Commit b0d20c3](https://github.com/mtbbuserr12/petite_maison_project/commit/b0d20c3) · [Fichiers, commandes et résultats](../preuves/06/50/README.md)

## #51 • Livraison locale vérifiée dans Minikube

Le 31 décembre, les trois paquets sont inaccessibles (HTTP 404). Sur décision de la responsable, le critère de la #51 devient la livraison locale vérifiée. Le workflow ne dispose plus du droit de publier. Les images restent sur le poste et le nœud de démonstration.

13 tests réussis. Trivy ne relève aucun secret ni alerte critique ou élevée sur les sources et les trois images. Les trois empreintes de configuration concordent sur Minikube.

[Code ff184c8, commandes, empreintes et historique](../preuves/06/51/README.md)

## #52 • Déploiement HTTPS des cinq composants sur Minikube

16 tests Node réussis. Cinq pods prêts, 14 contrôles HTTPS et US01 à US08 validés. Quatre annonces et quatre signalements identiques sur le même volume après remplacement de PostgreSQL. Sept contrôles espacés de 20 s sans redémarrage ni erreur HTTPS.

[Code, preuves et commandes](../preuves/06/52/README.md)

## #53 • Supervision des deux API dans Prometheus et Grafana

Relier la charge et les refus HTTP aux ressources de chaque processus Java. Utiliser la supervision existante et réserver le port de gestion à Prometheus.

48 tests Java réussis. Les deux cibles sont UP, les dix requêtes du tableau renvoient des valeurs et le fichier de configuration est présent dans Grafana. Les 14 contrôles HTTPS et la recette de signalement passent. Les chemins de gestion externes répondent 404.

[Issue #53](https://github.com/mtbbuserr12/petite_maison_project/issues/53) · [Commit c5dfe21](https://github.com/mtbbuserr12/petite_maison_project/commit/c5dfe21) · [Fichiers, commandes et résultats](../preuves/06/53/README.md)

## #54 • Charge HTTPS avec k6 et mesure du p95

Comparer les lectures de la liste et des fiches sur six annonces fictives. Les deux phases mesurées excluent les 20 secondes de préchauffage et la préparation. La cible du projet est un p95 inférieur à 500 ms.

À 10 utilisateurs sur 120 s, 2 360 lectures, 19,67 par seconde, p95 de 15,83 ms et zéro erreur. Les 2 497 vérifications de contenu passent. Sept observations HTTPS et cinq pods stables pendant et après la charge.

[Issue #54](https://github.com/mtbbuserr12/petite_maison_project/issues/54) · [Commit af6af40](https://github.com/mtbbuserr12/petite_maison_project/commit/af6af40) · [Fichiers, commandes et résultats](../preuves/06/54/README.md)

## #55 • Reprise après remplacement du pod Community

Mesurer l’effet du remplacement d’un réplica sur les visiteurs. Le test porte sur le profil Minikube, la stratégie Recreate et le jeu de six annonces de la #54.

Pod remplacé, même image, même volume et six fiches identiques. Coupure observée de 17,906 s. Première réponse rétablie à 18,943 s après déclenchement, suivie de deux succès. Les 14 contrôles HTTPS passent après reprise.

[Issue #55](https://github.com/mtbbuserr12/petite_maison_project/issues/55) · [Commit f97aea8](https://github.com/mtbbuserr12/petite_maison_project/commit/f97aea8) · [Fichiers, commandes et résultats](../preuves/06/55/README.md)

## #56 • Audit de sécurité du prototype V1

Évaluer les protections du prototype sur données fictives et identifier les risques résiduels avant toute extension du périmètre. Les tests fonctionnels complètent la revue des configurations et des résultats de la CI.

TLS 1.3, origine et droits vérifiés. 251 lignes de journaux examinées, aucun motif sensible relevé. Trois autorisations refusées au compte par défaut. Trivy sans alerte critique et maintenabilité A pour les deux services. Cinq pods prêts.

[Issue #56](https://github.com/mtbbuserr12/petite_maison_project/issues/56) · [Commit 9d52a69](https://github.com/mtbbuserr12/petite_maison_project/commit/9d52a69) · [Fichiers, commandes et résultats](../preuves/06/56/README.md)

## #57 • Plan de remédiation et isolation réseau

Réduire les flux entrants autorisés dans le cluster partagé. Prioriser les autres risques selon leur impact et leur exposition. Distinguer les correctifs appliqués des actions proposées avant une ouverture externe.

16 tests Node réussis. Ancienne configuration refusée, quatre politiques vérifiées après correction. Lecture métier permise depuis Nginx et collecte directe bloquée. Deux API supervisées. Sur 120 s à 10 utilisateurs, 2 370 lectures, p95 de 9,69 ms et zéro erreur.

[Issue #57](https://github.com/mtbbuserr12/petite_maison_project/issues/57) · [Commit 968e3af](https://github.com/mtbbuserr12/petite_maison_project/commit/968e3af) · [Fichiers, commandes et résultats](../preuves/06/57/README.md)

## #58 • Livraison locale et soutenance CESI

Livrer le prototype local avec les preuves des huit parcours et le scénario de 20 minutes. Distinguer les exigences des six pages CESI des points à vérifier dans la grille complémentaire.

Archive candidate extraite, 16 tests Node réussis et cinq déploiements rendus. Cinq composants prêts, 14 contrôles HTTPS et dix requêtes de supervision réussis. Huit US clôturées. Vidéo locale relue.

[Issue #58](https://github.com/mtbbuserr12/petite_maison_project/issues/58) · [Commit 7615390](https://github.com/mtbbuserr12/petite_maison_project/commit/7615390) · [Fichiers, commandes et résultats](../preuves/06/58/README.md)
