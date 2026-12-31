# Matrice de soutenance • consignes et preuves

[Retour au scénario](scenario.md) · [Dossier de validation détaillé](../08-VALIDATION-CESI.md) · [Reproduire](installation.md)

**Source primaire.** Consignes individuelles du bloc « Superviser et assurer le développement des applications logicielles », six pages consultées hors dépôt. Revue du 1er janvier 2027. Le contexte métier complète ces consignes. La colonne de droite donne le niveau de preuve disponible avant le passage devant le jury.

| Page | Exigence ou indication | Preuve et portée |
|---|---|---|
| 1 | Présentation individuelle de 20 min puis 15 min d’échanges | [Scénario minuté et questions](scenario.md). Durée réelle à confirmer en répétition. |
| 2 | Superviser la qualité et la sécurité, piloter la livraison, accompagner l’équipe, expérimenter et réaliser le POC | [Processus et indicateurs](../08-VALIDATION-CESI.md), [compétences](competences.md), [expérimentations](../parties/02-experimentations.md). Compétences à défendre à l’oral. |
| 3 | Formaliser le processus, choisir quatre indicateurs justifiés et expliquer leur effet sur la dette | Mesures et décisions ci-dessous. Les seuils chiffrés sont ceux du projet. |
| 3 | Au moins une fonctionnalité métier, CI/CD avec tests, orchestrateur ou cloud, HTTPS, identité, habilitations, scan, analyse et plan | [Recette des huit parcours](../preuves/06/52/README.md), [CI](../../.github/workflows/ci.yml), [audit](../preuves/06/56/README.md) et [remédiation](../preuves/06/57/README.md). Livraison locale sous Minikube. |
| 4 | Détailler sécurité du cycle, CI/CD, outils et types de tests | [Schémas](scenario.md), [contrôles par étape](../08-VALIDATION-CESI.md) et [rapports](../preuves/06/47/README.md). La dernière étape locale reste manuelle. |
| 4 | Cartographier les profils et proposer une formation réaliste | [Atelier de 90 minutes](competences.md). Proposition pour l’équipe fictive. |
| 4 | Reformuler le besoin, relier les US à des critères, représenter les flux et la sécurité | [Contexte](../01-CONTEXTE.md), [backlog](https://github.com/mtbbuserr12/petite_maison_project/issues?q=is%3Aissue), [architecture](../05-ARCHITECTURE.md). Huit US clôturées. Tickets historiques #9 à #18 encore ouverts au contrôle. |
| 4–5 | Expérimenter les solutions critiques, préciser environnement, étapes, difficultés, limites et décision | [Keycloak](../04-ESSAIS-KEYCLOAK.md) et [Minikube](../06-HTTPS-MINIKUBE.md). Les tests unitaires locaux ou le seul échange REST ne constituent pas ces expérimentations. |
| 5 | Démontrer les appels ou l’acceptation, respecter l’architecture et intégrer au moins une composante d’observabilité | [Contrôles des rôles et des routes](../preuves/06/52/README.md), [collecte des deux services](../preuves/06/53/README.md). Les dix requêtes sont testées. La vue Grafana authentifiée reste à contrôler. |
| 5 | Intégrer au moins **deux types de tests automatisés** dans le pipeline et suivre les métriques | Unitaires et intégration dans Maven, complétés par l’interface et les parcours navigateur. Vérification détaillée ci-dessous. |
| 5 | Lancer la montée en charge en soutenance, auditer la V1 et motiver les corrections par les mesures | [Charge](../preuves/06/54/k6.txt), [disponibilité](../preuves/06/55/reprise.json), [contre-test](../preuves/06/57/k6.txt). Campagnes effectuées. Le lancement devant le jury reste à faire. |
| 6 | Travail individuel, présentation technique précise, schémas lisibles et démonstration préparée | [Dossier de présentation](scenario.md). La vidéo de secours est facultative. L’annexe d’évaluation n’est pas disponible. |

## Deux types de tests et nombre de plateformes

Le minimum de la page 5 concerne les **types de tests**. La page 4 donne la mise en place d’une plateforme CI/CD comme exemple d’expérimentation possible. Les six pages ne prescrivent ni deux plateformes distinctes, ni GitHub Actions, ni Jenkins. Le projet utilise **GitHub Actions**. Aucune expérimentation Jenkins n’est revendiquée. Plusieurs workflows dans un dépôt ne constituent pas plusieurs plateformes.

Pour le prouver, ouvrir [les contrôles de la PR de livraison](https://github.com/mtbbuserr12/petite_maison_project/pull/98/checks), puis l’exécution « Validation du projet ». Comparer les trois archives d’une même révision aux commandes de [ci.yml](../../.github/workflows/ci.yml).

| Nature | Commande exécutée | Preuve consultable et intérêt |
|---|---|---|
| Unitaire Java | `sh ./mvnw -B -ntp -itr clean verify` | `community-reports` et `moderation-reports`, fichiers Surefire. Les cas métier ciblent les règles et leurs refus. |
| Intégration API et persistance | Même cycle Maven, Failsafe et PostgreSQL dans Testcontainers | Rapports Failsafe de ListingApiIT et ReportApiIT. Détecter un oubli d’autorisation ou une écriture incorrecte en base. JaCoCo mesure les lignes exercées. |
| Interface et navigateur | `npm run test:ci` puis `npm run test:e2e` | `frontend-reports`, fichiers junit.xml et playwright.xml. Contrôler navigation, droits et accessibilité. Compléter par la recette réelle avec Keycloak. |

Les analyses statiques et les scans restent des contrôles complémentaires. Ils ne sont pas comptés comme deux types de tests fonctionnels.

## Quatre indicateurs et décisions

| Indicateur du projet | Résultat observé | Action contre la dette |
|---|---|---|
| Couverture des nouvelles lignes Java ≥ 80 % | [#48](../preuves/06/48/README.md) • 14/14 et 16/18. [#53, rapports repris en #56](../preuves/06/56/README.md) • 1/1 par service, 97,9 % des lignes au global dans chacun. | Revoir les lignes non exercées avant fusion. Une ligne couverte donne peu de recul. |
| Maintenabilité A | SonarQube A sur les deux API pour la comparaison documentée en #56. | Examiner les duplications et le coût de correction à chaque changement Java. |
| Zéro vulnérabilité critique par image applicative | [Cinq critiques web corrigées](../preuves/06/50/README.md). Zéro critique ou élevée sur les trois images de recette et les sources contrôlées en #56. | Refuser la livraison en cas de critique, refaire le scan après reconstruction et actualiser les bases. |
| p95 des lectures inférieur à 500 ms | 15,83 ms puis 9,69 ms à 10 utilisateurs, aucune erreur sur chaque plateau. | Comparer des charges équivalentes. Investiguer service et ressources avant de conclure à une régression. |

## Recommandations, options et limite documentaire

- **Conseils**. Visuellement privilégier les schémas lisibles, des données fictives stables et une démonstration répétée. La forme du diaporama ne fait pas l’objet d’une évaluation annoncée page 6.
- **Facultatif dans les six pages**. ISO 25010 comme cadre, vidéo de repli, charge intégrée au pipeline. La page 5 indique que l’absence d’étape de déploiement en préproduction ou production dans le pipeline n’est pas pénalisée. L’orchestration de la V1 est bien demandée.
- **Non confirmé**. La page 6 cite les critères du bloc en annexe. Recherche sans résultat dans le dépôt, les pièces jointes, les dossiers locaux de documents et téléchargements et les sources publiques consultées. La [fiche publique CESI](https://www.cesi.fr/formation/superviser-et-assurer-le-developpement-des-applications-logicielles-2336537/) décrit le bloc. Elle ne permet pas de reconstituer la grille de ce sujet. À réception, vérifier mot pour mot l’éventuel critère sur les plateformes, les niveaux et les pondérations. Aucune note ni conformité exhaustive présumée.
