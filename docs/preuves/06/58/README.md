# #58 • Livraison locale et soutenance CESI

[Issue #58](https://github.com/mtbbuserr12/petite_maison_project/issues/58) · [Commit 7615390](https://github.com/mtbbuserr12/petite_maison_project/commit/7615390) · [Partie 06](../../../parties/06-deploiement.md) · [Plan](../../../07-PLAN.md)

01/01/2027 • Branche `feature/58-cesi-delivery` depuis `dc343bd`.

Livrer le prototype local avec les preuves des huit parcours et le scénario de 20 minutes. Distinguer les exigences des six pages CESI des points à vérifier dans la grille complémentaire.

## Fichiers et responsabilités

[Mode opératoire](../../../soutenance/installation.md) · [Matrice des six pages](../../../soutenance/matrice.md) · [Scénario, schémas et checklist](../../../soutenance/scenario.md) · [Compétences et atelier](../../../soutenance/competences.md) · [Journal](../../../suivi/Journal.pdf)

## Reproduire

Depuis la racine, suivre docs/soutenance/installation.md pour vérifier la révision, le ZIP, les cinq déploiements, les tests HTTPS et la supervision. Consulter les rapports de la PR pour les suites Java et Angular.

## Notes de livraison V1

La V1 réunit consultation, connexion, publication, modification et retrait par le propriétaire, signalement, file de modération, décision et invisibilité publique. Deux services Spring Boot partagent une instance PostgreSQL avec bases séparées. La recette tourne dans pme-demo, avec Angular et Nginx en HTTPS sur 19443, Keycloak et un PVC de 2 Gio.

**Version applicative contrôlée** • `c5dfe2188c066d6279b4d6c27a83a05b2513ad1a`. La comparaison Git des dossiers backend, frontend et infra/nginx avec la candidate ne montre aucun écart. La configuration réseau et les tests sont ceux de la #57. L’archive est un export des sources suivies, des preuves et de la documentation. Conserver les images, les fichiers de connexion et les données de démonstration localement. Aucune publication de release ou d’image.

**Candidate documentaire** • `76153909bf0f16355d7f4b16ab3c3f5a1936aa81`. ZIP de 441 entrées dont les répertoires, SHA-256 `fa1380887b02723cacce37f791abb473d51fd057d23a7c8e317a4c9319ebc287`. Les contrôles incluent le rendu du ServiceMonitor. Le premier rendu isolé était bloqué par les droits du poste. La reprise sur un nouvel export a réussi. Le ZIP final se génère après intégration dans `.local/release/<SHA de main>/` avec sa propre somme et le journal actualisé. Le contrôle par extraction ne prouve pas une installation sur une machine vierge.

**Secours** • fichier local `.local/release/secours-58.webm`, 1 600 × 1 000, lecture complète de 24 s dans Edge. Le montage associe deux vues de la recette publique, les captures de signalement et de décision et la courbe Prometheus. Il complète la démonstration.

## Bilan technique et historique

Les références #47 à #57 sont les fusions dans main. La dernière référence identifie la candidate contrôlée avant intégration. Suivre la PR pour le SHA intégré et les rapports définitifs.

| Preuve | PR | Révision | Observation |
|---|---|---|---|
| [#47](../47/README.md) | [#87](https://github.com/mtbbuserr12/petite_maison_project/pull/87) | [4718e99](https://github.com/mtbbuserr12/petite_maison_project/commit/4718e99) | 142 tests du produit à cette étape, dont 46 Java, 63 Angular et 33 Playwright. |
| [#48](../48/README.md) | [#88](https://github.com/mtbbuserr12/petite_maison_project/pull/88) | [c22f9e9](https://github.com/mtbbuserr12/petite_maison_project/commit/c22f9e9) | Couverture différentielle 100 % et 88,9 % sur la comparaison historique, maintenabilité A. |
| [#49](../49/README.md) | [#89](https://github.com/mtbbuserr12/petite_maison_project/pull/89) | [e188eab](https://github.com/mtbbuserr12/petite_maison_project/commit/e188eab) | Deux constructions du contenu applicatif comparées, trois images et comptes non privilégiés. |
| [#50](../50/README.md) | [#90](https://github.com/mtbbuserr12/petite_maison_project/pull/90) | [3e21385](https://github.com/mtbbuserr12/petite_maison_project/commit/3e21385) | Cinq alertes critiques web corrigées, règles de refus Trivy testées. |
| [#51](../51/README.md) | [#91](https://github.com/mtbbuserr12/petite_maison_project/pull/91) | [c8e4e62](https://github.com/mtbbuserr12/petite_maison_project/commit/c8e4e62) | Trois empreintes vérifiées sur Minikube. Critère remplacé par la livraison locale après incident de visibilité. |
| [#52](../52/README.md) | [#92](https://github.com/mtbbuserr12/petite_maison_project/pull/92) | [930308f](https://github.com/mtbbuserr12/petite_maison_project/commit/930308f) | Cinq pods prêts, huit US, 14 contrôles HTTPS et données intactes après remplacement de PostgreSQL. |
| [#53](../53/README.md) | [#93](https://github.com/mtbbuserr12/petite_maison_project/pull/93) | [cddba32](https://github.com/mtbbuserr12/petite_maison_project/commit/cddba32) | 48 tests Java, 2 cibles et 10 requêtes. Les images instrumentées sont celles du commit c5dfe21. |
| [#54](../54/README.md) | [#94](https://github.com/mtbbuserr12/petite_maison_project/pull/94) | [c5fe5c4](https://github.com/mtbbuserr12/petite_maison_project/commit/c5fe5c4) | 2 360 lectures en 120 s, p95 de 15,83 ms, zéro erreur. |
| [#55](../55/README.md) | [#95](https://github.com/mtbbuserr12/petite_maison_project/pull/95) | [511ee2e](https://github.com/mtbbuserr12/petite_maison_project/commit/511ee2e) | Coupure de 17,906 s. Même volume et six fiches identiques au retour de Community. |
| [#56](../56/README.md) | [#96](https://github.com/mtbbuserr12/petite_maison_project/pull/96) | [f2ce934](https://github.com/mtbbuserr12/petite_maison_project/commit/f2ce934) | TLS 1.3, droits et journaux contrôlés, quatre rapports de scan et deux analyses qualité. |
| [#57](../57/README.md) | [#97](https://github.com/mtbbuserr12/petite_maison_project/pull/97) | [dc343bd](https://github.com/mtbbuserr12/petite_maison_project/commit/dc343bd) | Quatre politiques réseau. Contre-test de 2 370 lectures en 120 s, p95 de 9,69 ms, zéro erreur. |
| [#58](../../../soutenance/scenario.md) | [#98](https://github.com/mtbbuserr12/petite_maison_project/pull/98) | [7615390](https://github.com/mtbbuserr12/petite_maison_project/commit/7615390) | ZIP local, SHA-256, contrôles après extraction, matrice et préparation de la soutenance. |

## Conditions de mesure

| Instantané Docker de Minikube | Mémoire sur 8 Gio | CPU |
|---|---|---|
| Avant mise au repos | 7,423 Gio | 125,57 % |
| Autres environnements au repos | 6,115 Gio | 60,53 % |
| Recette #52 active | 7,260 Gio | 53,77 % |
| Charge #54 | 7,341 Gio | 116,76 % |
| Contrôle #58 | 7,419 Gio | 68,67 % |

La baisse immédiate était de 1,308 Gio. La marge finale est réduite. Le CPU Docker est rapporté à un cœur. Les instantanés ne démontrent ni gain durable ni capacité maximale. Les cinq pods actifs n’avaient aucun redémarrage au relevé final. Les deux volumes des services arrêtés restent liés. La syntaxe du script de restauration a été contrôlée sans le lancer. [Inventaire et décisions](../52/README.md).

![Mesure du débit de lecture pendant la campagne](../54/prometheus.png)

Au nouveau passage de l’audit, TLS 1.3 et les règles réseau ont été vérifiés. Aucun motif sensible relevé dans les 276 lignes examinées sur les conteneurs courants. Cette lecture ne couvre pas l’historique complet. Les rapports Trivy relus sont ceux de la livraison instrumentée. Avant exposition externe, traiter les [risques résiduels](../57/README.md).

## Revue du backlog au 1er janvier

[Project 2](https://github.com/users/mtbbuserr12/projects/2) · [Jalons](https://github.com/mtbbuserr12/petite_maison_project/milestones). Lecture des 58 Issues avec `gh issue list --state all --limit 100 --json number,title,body,state,milestone` et du tableau avec `gh project item-list 2 --owner mtbbuserr12 --limit 100`. Huit US et cinquante tâches avec une rubrique de critères, six jalons. Les US #1 à #8 et tâches #19 à #57 sont closes au contrôle avant PR. La #58 suit son propre cycle. Les #9 à #14 et #16 à #18 restent en Testing, la #15 en In Progress. Les livrables historiques sont référencés au [sommaire](../../../SOMMAIRE.md). Ces dix clôtures demandent une revue séparée.

[PR #98 et contrôles](https://github.com/mtbbuserr12/petite_maison_project/pull/98) · [Issue précédente intégrée en dc343bd](https://github.com/mtbbuserr12/petite_maison_project/commit/dc343bd)

## Résultats

Archive candidate extraite, 16 tests Node réussis et cinq déploiements rendus. Cinq composants prêts, 14 contrôles HTTPS et dix requêtes de supervision réussis. Huit US clôturées. Vidéo locale relue.

La grille séparée reste introuvable. Deux types de tests sont exigés page 5. Aucune obligation de deux plateformes dans les six pages. Rendu Grafana connecté et répétition chronométrée à confirmer.

## Suite

Répéter la démonstration avec k6 en direct et confronter la matrice à la grille dès réception.
