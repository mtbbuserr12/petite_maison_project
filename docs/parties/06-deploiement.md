# Partie 06 — Déploiement et audit

[Sommaire des six parties](../SOMMAIRE.md) · [Plan complet](../07-PLAN.md) · [Matrice CESI](../08-VALIDATION-CESI.md)

**[Bilan intermédiaire illustré et conditions de reprise de la #51](../preuves/06/51/README.md)**

Le tableau décrit les objectifs. Les fiches datées sous le tableau distinguent les résultats obtenus des étapes restantes.

| Issue | Étape | Objectif | Fichiers et vérification attendue |
|---|---|---|---|
| [#47](https://github.com/mtbbuserr12/petite_maison_project/issues/47) | Finaliser les tests | Réunir JUnit, Testcontainers, Angular et E2E. | Relier les rapports aux huit US et à la version testée. |
| [#48](https://github.com/mtbbuserr12/petite_maison_project/issues/48) | Analyser la qualité | Importer JaCoCo dans SonarQube. | Comparer le nouveau code à main et vérifier la maintenabilité A. |
| [#49](https://github.com/mtbbuserr12/petite_maison_project/issues/49) | Construire les images | Préparer les Dockerfile des services et du site. | Prouver la reconstruction et le démarrage des images. |
| [#50](https://github.com/mtbbuserr12/petite_maison_project/issues/50) | Scanner les livrables | Contrôler vulnérabilités et secrets dans la CI. | Conserver les rapports filtrés et rejouer après correction. |
| [#51](https://github.com/mtbbuserr12/petite_maison_project/issues/51) | Finaliser la livraison | Préparer les workflows GitHub Actions et GHCR. | Vérifier droits et traçabilité avant toute publication autorisée. |
| [#52](https://github.com/mtbbuserr12/petite_maison_project/issues/52) | Déployer sur Kubernetes | Créer les manifestes infra/k8s/ pour le prototype complet. | Contrôler disponibilité, configuration et stockage. |
| [#53](https://github.com/mtbbuserr12/petite_maison_project/issues/53) | Observer les services | Rassembler les métriques avec Prometheus. | infra/monitoring/. Corréler latence, erreurs et ressources. |
| [#54](https://github.com/mtbbuserr12/petite_maison_project/issues/54) | Mesurer les performances | Préparer tests/k6/lectures.js avec données fictives. | Comparer le p95 à 500 ms avec 10 utilisateurs pendant 2 minutes après échauffement. |
| [#55](https://github.com/mtbbuserr12/petite_maison_project/issues/55) | Tester la reprise | Simuler un incident maîtrisé sur le laboratoire. | Vérifier délai de retour et intégrité des données. |
| [#56](https://github.com/mtbbuserr12/petite_maison_project/issues/56) | Auditer | Contrôler accès, dépendances, disponibilité et journaux. | docs/preuves/06/ devra contenir constats et impacts vérifiables. |
| [#57](https://github.com/mtbbuserr12/petite_maison_project/issues/57) | Planifier les corrections | Prioriser par impact et probabilité. | Associer à chaque écart une correction et un contre-test. |
| [#58](https://github.com/mtbbuserr12/petite_maison_project/issues/58) | Préparer la soutenance | Structurer docs/soutenance/ et la démonstration. | Répéter 20 minutes de présentation et 15 minutes d’échanges. |

## Vérification de la cible

Depuis la racine, les commandes de [l’étape 6](../07-PLAN.md) prépareront la construction, le déploiement local puis la charge. `k6 run tests/k6/lectures.js` nécessitera le scénario et une cible validée. Aucun déploiement ni audit de la V1 à ce stade. Consulter la [matrice CESI](../08-VALIDATION-CESI.md) pour les seuils et les preuves attendues.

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

## #51 • Livraison privée en attente des trois paquets GHCR

La livraison reste suspendue à la demande de la responsable du projet. Les trois paquets GHCR doivent être privés et liés au dépôt avant tout nouvel envoi. La #51 reste ouverte et la partie 06 est partiellement réalisée.

Treize tests locaux réussis. CI, SonarQube et Trivy réussis sur 94cd31c. Le premier envoi a créé un paquet Community public sans étiquette malgré le refus de GHCR. Retrait ciblé autorisé et vérifié par absence dans la liste, réponse 404 et accès anonyme refusé.

[Issue #51](https://github.com/mtbbuserr12/petite_maison_project/issues/51) · [Commit 94cd31c](https://github.com/mtbbuserr12/petite_maison_project/commit/94cd31c) · [Fichiers, commandes et résultats](../preuves/06/51/README.md)
