# Partie 1 • Exigences et preuves CESI

## Périmètre du travail individuel

L’entreprise souhaite une plateforme de commerce, de contenus et d’échanges. Le prototype retient le don et la modération d’une figurine. Les stocks répartis, les échanges CSV, la vente et la liseuse exigent des intégrations distinctes. Les alertes, le chat, les enchères et la diffusion restent hors de cette démonstration. La cible prend en compte l’accessibilité et le souhait d’hébergement européen.

## Correspondance entre mission et réalisation

| Source et phase | Attendu à démontrer | Parties et preuves attendues |
|---|---|---|
| Consignes p. 2 à 4 • Processus | Qualité, dette, sécurité du cycle, tests et compétences | 1 • Quatre indicateurs, circuit de livraison, responsabilités et exercice évalué |
| Contexte p. 1 à 3 et consignes p. 4 • Conception | Reformulation, backlog et architecture sécurisée | 1 • US01 à US08, deux vues Draw.io, responsabilités et flux |
| Consignes p. 4 et 5 • Expérimentation | Protocole reproductible et décision motivée | 2 • Keycloak et Minikube, mesures, incidents et limites |
| Consignes p. 3 à 5 • Réalisation | Au moins une fonctionnalité métier et ses tests d’acceptation | 3 à 5 • Publication, preuve HTTP, accès par rôle, décision et persistance |
| Consignes p. 5 • Livraison | Deux types de tests automatisés au minimum, sécurité et observabilité | 3 à 6 • CI, protection des routes, scan, déploiement et métriques |
| Consignes p. 5 et 6 • Remédiation | Analyse de la V1, recommandations motivées et preuve de charge en direct | 6 • Audit, corrections, contre-tests et oral technique |

## Portée de la vérification

Sources consultées hors dépôt : contexte La Petite Maison de l’Épouvante V1 du 06/03/2025 et consignes individuelles du bloc « Superviser et assurer le développement des applications logicielles », six pages. Les trois phases sont réparties sur six parties de réalisation. Le choix de deux microservices et les seuils chiffrés appartiennent au projet.

> L’annexe des critères de notation est citée en page 6. Elle reste à confronter à ce tableau. À réception, relever chaque libellé, niveau, pondération éventuelle, preuve et écart. Aucune note ni conformité exhaustive ne peut être déduite des seules consignes.

# Partie 1 • Mesurer la qualité

Le suivi porte sur quatre mesures complémentaires. Les seuils de travail reprennent docs/02-SUIVI.md. Les consignes demandent quatre indicateurs justifiés et la maîtrise de la dette. ISO 25010 est un repère possible. La première mesure de couverture figure en partie 03.

| Indicateur et cible proposés | Collecte et fréquence | Décision et effet sur la dette |
|---|---|---|
| Couverture du nouveau Java au moins 80 % | JaCoCo sur les deux suites, import SonarQube par demande de fusion. Référence main. | Vérifier les lignes et branches non exercées. Ajouter les cas métier manquants avant que les régressions se cumulent. |
| Maintenabilité A sur nouveau code | Note SonarQube par changement, mêmes règles pour les deux services | Examiner le coût des corrections, réduire les duplications et conserver les contre-tests avant fusion. |
| Zéro vulnérabilité critique détectée par image | Trivy sur chaque image candidate avec date de base et empreinte, puis réanalyse périodique | Bloquer la publication concernée, mettre à jour le composant, reconstruire et comparer le second rapport. |
| p95 des lectures au plus 500 ms | k6 sur données fixes après échauffement, 10 utilisateurs virtuels, 2 min. Prometheus pour expliquer les écarts. | Comparer à la version précédente. Étudier requêtes et saturation avant d’accepter une dégradation durable. |

## Règles d’interprétation

Une suite vide ou un rapport manquant donne un résultat indéterminé. Inspecter le nombre de tests, les exclusions et les erreurs HTTP. Un p95 satisfaisant sur les seules réponses réussies peut masquer une indisponibilité. Afficher aussi le nombre de refus, d’erreurs et le débit.

## Revue à chaque livraison

Attacher à chaque mesure la version, les conditions, la cible et la valeur observée. En cas d’écart, consigner le risque, le responsable, la correction et sa date de revue. Garder les mesures avant et après correction. Justifier toute dérogation et sa durée dans le bilan.

> Livrable de conception : politique de mesure. Preuves à obtenir pendant la réalisation : rapports par commit, tendance entre versions, décision documentée. Ne jamais présenter ces seuils comme les résultats de la V1.

# Partie 1 • Cycle DevSecOps

## Contrôles par changement

Besoin et risque → Branche Git → Tests et analyse → Revue avant fusion

| Moment | Contrôle de sécurité prévu | Preuve et réaction |
|---|---|---|
| Conception | Identifier acteur, propriétaire de la donnée, frontière de confiance et refus attendu | Relier la règle à une US. Bloquer un contrat qui accepte le propriétaire depuis le formulaire. |
| Développement | Identités fictives, secrets hors dépôt, dépendances fixées et revue du diff | Examiner les fichiers prêts au commit et les versions avant envoi. |
| CI sur branche | Droits GitHub minimaux, aucun secret de déploiement dans les tests. JUnit, PostgreSQL isolé, tests Angular et analyse statique. | Rapports unitaires, intégration, couverture et maintenabilité. Corriger tout échec avant fusion. |
| Livraison sur main | Construire les trois images, identifier la version et scanner avant chargement local | Lier les rapports aux empreintes. Contrôler la configuration sur le nœud. |
| Déploiement manuel | Séparer pme-demo du laboratoire. Restreindre les droits, monter les secrets, vérifier TLS, sondes et disponibilité. | Contrôler les routes et la version réellement servie. Revenir à la version compatible connue si nécessaire. |
| Exploitation et audit | Métriques internes, journaux filtrés, revue des erreurs et de la charge | Examiner les écarts en partie 6 et rattacher chaque correction à un nouveau test. |

## Après fusion

Images du commit → Scan Trivy → Import local → Minikube

Sondes et HTTPS → Tests Bruno → k6 et Prometheus → Remédiation

La CI exécute les tests unitaires et d’intégration, Angular et Playwright. La livraison reste locale. La page 5 fixe un minimum de deux types de tests. Les six pages ne prescrivent ni Jenkins ni deux plateformes. Voir docs/soutenance/matrice.md pour les preuves et les limites de cette lecture.

# Partie 1 • Compétences et formation

## Répartition proposée dans l’entreprise fictive

Le contexte prévoit une architecte ou un architecte issu du développement et deux juniors ayant une expérience en alternance. Les besoins ci-dessous sont des hypothèses à vérifier par exercice. L’étudiante conserve la responsabilité de l’ensemble du travail individuel.

| Profil simulé | Responsabilité | Compétence à consolider et preuve |
|---|---|---|
| Lead Developer | Découpage métier, contrats, sécurité et arbitrage qualité | Expliquer les frontières de confiance, relire la CI et justifier le retour arrière |
| Junior interface | Angular, formulaires, navigation clavier et parcours de connexion | Vérifier les refus côté navigateur et documenter les erreurs accessibles |
| Junior API | Java, règles métier, migrations et tests PostgreSQL | Vérifier propriété, doublons et refus sans dépendre de l’interface |
| Appui ponctuel exploitation | Revue des ressources Kubernetes et de la supervision | Vérifier sondes, mémoire, collecte et restauration lors d’une répétition |

## Action de formation proposée • 90 minutes

Objectif : chaque junior sait distinguer authentification et autorisation, reproduire un accès permis et deux refus, sans exposer de jeton. L’atelier se jouera sur le parcours propriétaire de la partie 4 avec deux utilisateurs fictifs.

| Durée | Activité et résultat attendu |
|---|---|
| 10 min | Positionnement individuel sur trois situations HTTP. Noter les confusions. |
| 20 min | Démonstration du trajet navigateur, Nginx, Keycloak et API avec un jeton masqué. |
| 40 min | En binôme, publier avec Alice, essayer sans identité puis modifier comme Noé. Inverser les rôles. |
| 20 min | Évaluation individuelle. Expliquer 201, 401 et 403, puis prouver que le refus laisse la base intacte. |

> Réussite proposée : trois réponses justifiées et absence d’écriture interdite. Sinon, reprendre le cas manqué avec accompagnement puis réévaluer sur une autre annonce. La formation est conçue, aucune participation réelle n’est revendiquée.

# Partie 2 • Décision après expérimentation

## Ce que l’on peut retenir pour le prototype

| Solution critique | Hypothèse et observations | Décision et limite |
|---|---|---|
| Keycloak | Les rôles membre et modérateur sont observables sous HTTPS. Un mot de passe faux ne délivre aucun jeton. | Retenir le fournisseur d’identité. Valider ensuite le flux navigateur et la vérification de signature dans les API. |
| Kubernetes local | Deux pods distincts ont reproduit les réponses attendues. La sonde a évité de déclarer le serveur prêt trop tôt. | Retenir Minikube pour le déploiement de démonstration. Le remplacement avec interruption ne prouve pas la haute disponibilité. |
| TLS de laboratoire | L’API du cluster puis Keycloak ont présenté des certificats acceptés sur les chemins testés. | Refaire le contrôle sur le nom réellement exposé par Nginx. Le service de laboratoire a été restauré en HTTP. |

## Ce qu’il faut rejouer avant une nouvelle charge

Depuis la racine, dans PowerShell, lire la branche, les ressources et la mémoire. Les scripts de test modifient temporairement le laboratoire. Ne les rejouer que pour un changement pertinent et sur l’environnement décrit.

~~~powershell
git status --short --branch
kubectl --context minikube -n pme-essai get deploy,svc,pods
docker stats minikube --no-stream --format '{{.MemUsage}}'
~~~

Comparer à la dernière observation après restauration, 7,386 Gio sur 8. En cas de pression mémoire, différer le démarrage de la pile, dimensionner les limites de chaque composant et relever une nouvelle mesure. Éviter de déduire une capacité de production de ce nœud unique.

> Validation expérimentale acquise pour les deux technologies. Les fiches 04 et 06 constituent le protocole. Les appels HTTP et les tests unitaires à venir serviront à valider le produit sans remplacer cette expérimentation.

# Partie 3 • Premier jalon US03

## Contrat métier à vérifier avant le stockage

En tant que membre connecté, Alice veut publier le don d’une figurine. L’objet doit avoir un titre. La première décision du domaine consiste à accepter ou refuser la création avant toute tentative de sauvegarde. La #20 a vérifié la règle dans le domaine.

Formulaire → Requête de création → Création de Listing → Sauvegarde si valide

| Fichier sous community-service | Responsabilité | Contrôle |
|---|---|---|
| domain/Listing.java | Porter la règle du titre à la création et à la modification | ListingTest vérifie un titre valide, vide et composé d’espaces |
| application/ListingService.java | Obtenir le propriétaire vérifié et enregistrer une seule fois | Tester que le dépôt ne reçoit aucun appel en cas de refus |
| web/ListingController.java | Transformer la demande JSON et retourner 201 ou 400 | Simuler la route avec puis sans titre. Vérifier 401 sans identité. |
| infrastructure et migration V1 | Conserver propriétaire, type et visibilité dans la base annonces | ListingIT relit la ligne depuis PostgreSQL et contrôle le nombre d’écritures |

## Exécution du jalon

1. Reprise de la #19 avec son Wrapper. Les prérequis #15 et #18 sont toujours ouverts sur GitHub.

2. Six échecs observés sur les titres invalides puis neuf tests réussis après correction. La suite actuelle inclut également les droits du propriétaire.

3. Contrôles de stockage et de sécurité exécutés. Voir la fiche de recette locale de la partie 03 et les résultats dans docs/preuves/03/.

> Décision de fin de partie 3 : le titre seul ne suffit pas. Exiger une création 201, les refus 400 et 401, la liste paginée US01, une relecture après redémarrage et deux suites réellement exécutées dans la CI. Conserver le rapport du commit testé.

# Partie 4 • Recette du parcours public

## Relier le backlog aux vérifications

| Besoin | Manipulation à effectuer | Preuve à conserver |
|---|---|---|
| US01 • visiteur | Charger deux pages distinctes puis retirer une annonce et rafraîchir | Réponses paginées et capture de la liste sans élément retiré |
| US02 • membre | Ouvrir la connexion Keycloak, revenir sur le site puis rejouer un appel protégé sans jeton | Retour HTTPS conforme, accès permis puis refus 401 |
| US03 • don | Envoyer un titre vide par l’API, puis créer la figurine depuis le site | 400 sans ligne supplémentaire, puis 201 avec propriétaire vérifié |
| US04 • propriété | Alice modifie sa figurine. Noé tente une modification et un retrait. Alice retire ensuite le don. | Deux refus 403, contenu intact avant retrait puis détail 404 |

## Accessibilité de la fonctionnalité

Exécuter le parcours sans souris. Contrôler que chaque champ possède un nom accessible, que l’erreur est reliée au champ, que le focus reste visible et que l’information ne dépend pas seulement de la couleur. Refaire le parcours en largeur mobile et mesurer les contrastes. Conserver la taille de fenêtre, l’outil et le résultat de chaque contrôle.

## Validation avant la partie 5

Les appels directs et les interactions du navigateur doivent être cohérents. Consigner le retour réel de Nginx et des API, sans les en-têtes sensibles. Si un bouton est caché mais qu’une modification directe réussit, maintenir cette partie en cours.

> Livrables futurs : tests du client, parcours Bruno, rapport de contrôles ciblés RGAA, preuves de refus et correction des anomalies bloquantes. La réussite du laboratoire Keycloak ne valide pas US02 sur le site.

# Partie 5 • Recette de la modération

## Prérequis et jeux de données

La #46 utilise deux annonces fictives, un don et un échange. Alice désigne le propriétaire, Noé le second membre et Sam le modérateur. Utiliser le don pour le classement et l’échange pour le masquage. Cette séparation permet d’observer indépendamment les deux résultats.

| Besoin | Cas à rejouer | Preuve à obtenir |
|---|---|---|
| US05 | Noé signale sans motif, Alice se signale elle-même, puis Noé envoie deux fois le même signalement actif | Refus des deux premiers cas, un seul dossier actif et conflit 409 sur le doublon |
| US06 | Noé et Sam demandent la même file | 403 pour Noé, file visible pour Sam |
| US07 | Sam classe le premier dossier. Pour le second, simuler une réponse interne perdue après masquage. | Don visible, échange masqué et une seule décision après relance |
| US08 | Un visiteur consulte liste et détail après confirmation | Échange absent et détail à 404, y compris après redémarrage |

## Séparer les décisions

Modération possède le motif et la décision. Annonces vérifie l’autorisation technique et applique la visibilité. Le client interne doit limiter le délai d’attente. En cas de délai dépassé, conserver HIDE_FAILED et permettre la relance explicite. L’accès direct à la base de l’autre service est exclu.

## Validation avant le déploiement

Relancer les tests des deux services et du navigateur sur la même révision. Contrôler les droits de l’identité technique, conserver les résultats de la panne simulée et vérifier la récupération. Un succès isolé du client HTTP ne démontre pas l’unicité de la décision.

> Livrables futurs : traces filtrées de la décision, état public avant et après, résultat des tests de concurrence, preuve de reprise et contrat de l’appel interne. Aucune donnée personnelle dans les jeux d’essai.

# Partie 6 • Audit de la V1 et remédiation

## Méthode après déploiement

1. Identifier la V1 par commit, empreintes des images et configuration déployée. Réunir les résultats JUnit, intégration, acceptation, SonarQube, Trivy et k6 avec la période de collecte Prometheus.

2. Classer chaque écart selon l’impact sur les personnes ou les données, la probabilité et la facilité de reproduction. Distinguer une hypothèse d’une anomalie observée. Affecter un responsable, une échéance et un critère de correction.

3. Rejouer le test initial sur la version corrigée, comparer les résultats, noter le risque résiduel et décider du maintien ou du retour arrière. Vérifier la compatibilité des migrations avant de restaurer une version.

## Exemples de décisions à appliquer si le risque se confirme

| Signal à rechercher | Action motivée | Preuve de clôture |
|---|---|---|
| Une modification par un tiers réussit | Priorité bloquante. Vérifier la propriété côté Annonces avant toute écriture. | 403 et comparaison de la ligne avant et après |
| Une image contient un composant critique | Suspendre sa promotion. Corriger la dépendance et reconstruire. | Nouvelle empreinte, scan daté et suites vertes |
| Le p95 se dégrade sous charge | Corréler erreurs et saturation. Corriger le facteur mesuré, vérifier les limites de ressources. | Même charge et données, avant et après avec débit et erreurs |

## Soutenance technique individuelle

Prévoir 3 min pour le périmètre et les décisions, 4 min pour la qualité, les compétences et la CI, 4 min pour l’expérience et l’architecture, 5 min pour le parcours avec k6 lancé en direct, puis 4 min pour les résultats et la remédiation. Réserver ensuite 15 min aux échanges. Répéter avec des données fictives et prévoir une vidéo de secours.

> Validation finale : produire docs/preuves/06/<commit>/audit.md et remediations.md avec les constats réels, leurs preuves, les actions et les contre-tests. Joindre les mesures de charge et le scénario. Les risques ci-dessus servent d’exemples, aucun défaut de V1 n’est déclaré observé.

# Partie 3 • Initialisation du service Annonces

27 décembre 2026 • Issue #19 • Branche feature/19-init-community-service créée depuis main, commit 23a4336.

## Hypothèse et périmètre

Le service doit compiler et démarrer sans installation globale de Maven, base de données ni fournisseur d’identité. Spring Boot 4.2.1 et Web MVC fournissent le serveur embarqué. Le Wrapper 3.3.4 fixe Maven 3.10.2. Les fichiers package-info.java précisent les responsabilités sans ajouter de règle métier.

## Reproduction dans backend/community-service

~~~powershell
.\mvnw.cmd -v
.\mvnw.cmd -B -ntp verify
java -jar target/community-service-0.0.1-SNAPSHOT.jar --server.address=127.0.0.1 --server.port=0
~~~

| Critère | Observation locale |
|---|---|
| Compilation | JDK 21.0.13.1, cible 21, BUILD SUCCESS, JAR exécutable produit |
| Contexte | CommunityServiceApplicationTests vérifie le port et le nom du service. Surefire rapporte 1 test, 0 échec, 0 erreur, 0 ignoré. |
| Démarrage | Tomcat sur le port attribué 59392. Démarrage du JAR en 10,848 s. GET / renvoie 404 comme prévu sans route. Processus arrêté. |
| Secrets | Configuration limitée au nom du service. Aucun secret détecté par revue et recherche de motifs dans les nouveaux fichiers du service. |
| Documentation | README du service et procédure 3A du plan. Rapports locaux sous target/surefire-reports. |

## Écarts et suite

Le bac à sable a refusé la création du cache Maven. Après autorisation, la même commande a réussi. Mockito signale le chargement dynamique de son agent sous Java 21. À revoir lors d’un changement de JDK.

Le Project n°2 contient 8 User Stories et 50 tâches, toutes associées à un jalon. Les prérequis restent ouverts sur GitHub (#15 en In Progress et #18 en Testing). La validation locale précède la revue, le commit et la Pull Request. Le domaine et les routes métier restent à tester.

# Partie 3 • Recette locale du 27 décembre 2026

## Couverture des parcours

| Besoin | Preuve obtenue | Limite |
|---|---|---|
| US01 • consulter | Liste paginée, tableau vide et détail. Tri vérifié sur deux pages. | Affichage Angular à tester. |
| US02 • identifier | Signature, émetteur, audience, expiration, rôle et refus 401/403. | Connexion humaine, déconnexion et HTTPS en partie 04. |
| US03 • publier | Création 201, refus 400 sans écriture et propriétaire issu du sujet. | Formulaire à réaliser. |
| US04 • gérer | Espace personnel, modification et retrait. Un autre membre obtient 403. | Parcours navigateur à réaliser. |
| US08 • visibilité | Détail masqué en 404 et autre annonce accessible. | État préparé en SQL. La décision et la reprise interservice restent à tester. |

## Vérifications techniques

Depuis backend/community-service, lancer .\mvnw.cmd -B -ntp -itr clean verify. Résultat local de la branche feature/28-validate-community sur la base 23a4336 • 21 tests réussis, aucune erreur, aucun test ignoré. JaCoCo mesure 97,54 % des lignes et 92,86 % des branches sur le service.

Depuis la racine avec Compose actif, node scripts/test-restart.cjs confirme la relecture après redémarrage. Node et Bruno exécutent ensuite 11 requêtes avec 12 assertions réussies. Les rapports filtrés sont dans docs/preuves/03/.

## Contrôles externes à obtenir

Actionlint et GitHub Actions ont vérifié le workflow de la #27. Les références figurent dans docs/preuves/03/git.md. Les fusions de la partie 03 ont été validées le 28 décembre. La mesure par rapport à main dans SonarQube, le scan des images, le p95 et l’audit sont prévus dans la partie 06.

> Les preuves concernent l’API locale du prototype. Rapprocher ces résultats de la grille annexe dès réception et rejouer les contrôles sur chaque version soumise à la revue.

# Partie 4 • Validation du premier écran

28 décembre 2026 • Issue #29 • Initialisation Angular

## Hypothèse

L’interface doit pouvoir être installée à partir du dépôt, compilée en production et affichée dans le navigateur sans lancer l’API. Une page unique permet de vérifier le socle technique avant de traiter la navigation.

| Critère | Méthode et constat local |
|---|---|
| Compilation réussie | npm ci puis builds développement et production réussis. Total initial JS et CSS de production de 195,93 ko. |
| Application accessible | Playwright sur Edge. GET / renvoie 200 et le titre principal est visible sur les trois formats. |
| Non-régression | Deux tests Vitest réussis. Couverture V8 de 13 lignes sur 13 dans six fichiers. Seuil de 80 % configuré. |
| Accessibilité initiale | Document en français, une zone principale, un titre de niveau 1, aucun débordement horizontal et aucune violation signalée par axe. |

## Preuves et limites

Les captures originales et la procédure de reproduction figurent dans docs/preuves/04/29/. La tâche Angular dans ci.yml compile puis exécute Vitest et Playwright sous Chromium. La vérification Java continue en parallèle.

Le premier lancement local dans le bac à sable a échoué sur un refus d’accès. Les tests ont été rejoués sur le poste, puis après réinstallation à partir du verrou npm. Les captures ont conduit à rapprocher le manoir du texte sur téléphone.

> Cette couverture concerne le premier écran uniquement. Les parcours US01 à US04, les contrôles clavier des composants interactifs, la gestion de session et la validation globale d’accessibilité restent à démontrer.

# Partie 4 • Navigation et clavier

28 décembre 2026 • Issue #30 • Interface publique

## Critères d’acceptation

| Critère | Vérification locale |
|---|---|
| Accueil et menus disponibles | Accueil et deux accès directs. Liens visibles sur ordinateur. Bouton de menu sur tablette et téléphone. Page courante indiquée. |
| Navigation fonctionnelle | Liens, onglet, historique, questions dépliables et retour depuis une adresse inconnue. Tab et Entrée permettent de sauter le menu. Échap le ferme et rend le focus au bouton. |
| Interface responsive | Edge en 1440 × 900, 768 × 1024 et 390 × 844. Aucun débordement horizontal détecté sur les pages testées. |

## Résultats et limites

Production compilée. Huit tests Vitest réussis et 102 lignes mesurées sur 103 couvertes. Le seuil de 80 % est atteint. Neuf tests Playwright réussis. Les analyses axe ne signalent aucune violation sur les états testés.

Le menu a été rejoué trois fois sur téléphone après ajout d’une vérification de son ouverture avant la tabulation. Les commandes et les captures figurent dans docs/preuves/04/30/.

> La liste réelle, la connexion et les autorisations restent à vérifier lors des Issues suivantes. Les contrôles automatisés ne couvrent pas toute l’expérience avec un lecteur d’écran.

# Partie 4 • Connexion et autorisations

28 décembre 2026 • Issue #31 • Contribution à US02

## Recette sur le fournisseur d’identité isolé

| Critère | Preuve |
|---|---|
| Connexion et déconnexion | Formulaire Keycloak en français. Identifiants invalides refusés. Deux profils acceptés. Retour au formulaire après déconnexion. |
| Rôles | La page Ma session distingue membre et modérateur. La route privée refuse un visiteur. |
| Envoi du jeton | Les tests de l’intercepteur couvrent les quatre opérations privées. Les lectures publiques, chemins hors contrat et destinations externes ne reçoivent aucun jeton de l’application. |
| Session | Retour sur le guide après rechargement, renouvellement réel et simulation du refus de renouvellement. |
| Décision du serveur | GET /api/listings/mine via le proxy local. Sans jeton 401, rôle modérateur seul 403, rôle membre 200. |

## Mesures et limites

Deux compilations, 35 tests Angular et 15 tests Edge réussis. V8 mesure 215 lignes couvertes sur 221. Le contrôle complémentaire avec Keycloak et Spring utilise des comptes fictifs locaux.

Les captures et les étapes sont dans docs/preuves/04/31/. Le realm existant sur 18081 nécessite un import administrateur. Les essais ont été réalisés sur 18082 sans remplacer les données existantes.

> US02 reste ouverte. HTTPS relève de la #35 et la recette complète de la #36.

# Partie 4 • Contrôles de la #32

Consultation publique • 28 décembre 2026

Un visiteur peut parcourir les publications, ouvrir une fiche et retrouver sa page sans se connecter. Les cartes indiquent le don ou l’échange, la date et un extrait.

## Reproduction

Dans frontend/, lancer npm.cmd ci, npm.cmd run build, npm.cmd run test:ci et npm.cmd run test:e2e -- --workers=2. Avec le Community Service sur 18080, lancer npm.cmd start. Sur /annonces, ouvrir une fiche puis revenir à la liste. Contrôler aussi le chargement, la réponse vide, une indisponibilité, la reprise et le détail 404.

## Résultats

46 tests Angular et 21 scénarios Edge réussis. Couverture de 233 lignes sur 281 (82,91 %). Liste, détail et retour vérifiés contre Spring avec trois réponses 200.

Le serveur ne fournit aucun total. Une page pleine de six éléments propose la suivante, avec retour possible depuis une page vide. Les captures utilisent les données fictives de Playwright. Le contrôle réel a été rejoué après correction de l’encodage du sélecteur PowerShell.

> Voir docs/preuves/04/32/.

# Partie 4 • Contrôles de la #33

Publication d’une annonce • 28 décembre 2026

Depuis Ma session ou Annonces, un membre peut proposer un don ou un échange. Le formulaire contient le type, le titre et une description facultative. Spring déduit le propriétaire du jeton.

## Reproduction

Depuis frontend/, lancer npm.cmd ci, npm.cmd run build, npm.cmd run test:ci et npm.cmd run test:e2e -- --workers=2. Avec Angular en mode recette et Keycloak sur 18082, exécuter node frontend/recette/session.cjs à la racine. Essayer un titre blanc puis publier et suivre le lien vers les annonces.

## Résultats

50 tests Angular et 24 scénarios Edge réussis. Couverture de 289 lignes sur 338 (85,50 %). Échange publié avec 201 après renouvellement, confirmation et visibilité vérifiées dans la liste.

Le premier contrôle du retrait de la donnée de test appelait le statut Fetch comme une méthode. Le script lit désormais la propriété numérique. Ce retrait sert uniquement au nettoyage de la recette.

> Voir docs/preuves/04/33/.

# Partie 4 • Contrôles de la #34

Mes annonces et contrôle de propriété • 28 décembre 2026

Le membre retrouve ses annonces, modifie une publication et peut confirmer son retrait. Les annonces retirées et masquées restent dans son historique, sans commande de modification.

## Reproduction

Dans frontend/, exécuter npm.cmd ci, npm.cmd run build, npm.cmd run test:ci et npm.cmd run test:e2e -- --workers=2. Pour le test réel, démarrer la recette à trois comptes puis exécuter node frontend/recette/session.cjs à la racine. Vérifier la modification publique, annuler le retrait avec Échap, le confirmer puis relire la fiche.

## Résultats

53 tests Angular et 27 scénarios Edge réussis. Couverture de 381 lignes sur 416 (91,58 %). Autre membre refusé sur PUT et DELETE (403). Propriétaire accepté (200 et 204), détail retiré en 404.

Les deux cartes similaires viennent de deux essais. Le test utilise désormais l’identifiant et le titre visible pour distinguer la bonne carte du texte de confirmation. La recette réelle est exécutée séparément pour éviter un délai dépassé à la connexion.

> Voir docs/preuves/04/34/.

# Partie 4 • Contrôles de la #35

Nginx et HTTPS local • 28 décembre 2026

Le navigateur utilise une seule origine HTTPS sur localhost:18443. Seul Nginx est publié. Le realm historique et ses données restent indépendants.

## Reproduction

Depuis la racine, suivre « Démarrer en HTTPS » dans frontend/README.md. Exécuter node scripts/test-https.cjs avec le certificat local puis node frontend/recette/session.cjs --https pour vérifier les droits dans Edge.

## Résultats

21 tests Java, 53 tests Angular et 27 scénarios Edge réussis. Nginx valide. Liste 200, accès privé anonyme 401, origine étrangère 403. Connexion, renouvellement, publication et retrait vérifiés en HTTPS.

Le premier POST Keycloak a reçu 403. La politique strict-origin conserve l’origine du formulaire. Les origines opaques et étrangères restent refusées. Certificat auto-signé de recette.

> Voir docs/preuves/04/35/.

# Partie 4 • Contrôles de la #36

Validation des parcours US01 à US04 • 28 décembre 2026

La recette associe un visiteur, un propriétaire, un second membre et un modérateur. Elle distingue le comportement de l’écran des droits réellement appliqués par Spring.

## Reproduction

Depuis frontend/, exécuter npm.cmd run build, npm.cmd run test:ci et npm.cmd run test:e2e -- --workers=2. Depuis la racine, suivre la recette HTTPS de frontend/README.md et relancer node frontend/recette/session.cjs --https.

## Résultats

53 tests Angular, 30 scénarios Edge et 21 tests Java réussis. Lignes couvertes à 91,58 % et 97,54 % respectivement pour Angular et Java. Titre invalide 400, anonyme 401, autre membre 403. Création 201, modification 200, retrait 204 et fiche retirée 404.

Clavier, focus, formulaires et contrastes contrôlés sur les parcours testés. Un audit RGAA exhaustif et la validation du jury restent distincts de cette recette.

> Voir docs/preuves/04/36/.

# Partie 5 • Contrôles de la #37

Initialisation du Moderation Service • 28/12/2026 • d6103ac

Le second service Spring Boot démarre indépendamment du Community Service. La vérification de cette première version ne demande ni base de données ni connexion à Keycloak.

## Reproduction

Depuis backend/moderation-service/, lancer .\mvnw.cmd -B -ntp -itr clean verify. Démarrer le JAR puis interroger la racine dans un autre terminal comme indiqué dans le README du service.

## Résultats

Compilation réussie et 1 test HTTP réussi. JaCoCo mesure 3 lignes couvertes sur 3 dans la classe de démarrage. Le JAR autonome répond 404 sur la racine du port 18084. Le processus de test a été arrêté.

Le premier verify attendait des tests Failsafe absents. Leur configuration est reportée à la #39. La vérification échoue toujours si aucun test unitaire ne s’exécute. La couverture actuelle concerne uniquement le démarrage.

> Preuves et fichiers dans docs/preuves/05/37/.

# Partie 5 • Contrôles de la #38

Règles de signalement et de décision • 28/12/2026 • a350cbb

Le domaine exige un motif et deux membres distincts. Un classement termine le signalement. Un masquage reste actif tant que le Community Service ne le confirme pas.

## Reproduction

Depuis backend/moderation-service/, lancer .\mvnw.cmd -B -ntp -itr clean verify. Consulter les résultats sous target/ et le rapport JaCoCo dans target/site/jacoco/.

## Résultats

11 tests réussis, dont 10 cas de domaine. JaCoCo couvre 43 lignes sur 44. Auto-signalement, motif blanc et décision contradictoire refusés.

Une nouvelle tentative identique garde la décision initiale. La garantie contre deux créations concurrentes relève de l’index PostgreSQL de la #39.

> Preuves et fichiers dans docs/preuves/05/38/.

# Partie 5 • Contrôles de la #39

Persistance et isolation de Modération • 28/12/2026 • fb0a875

PostgreSQL stocke le signalement et son éventuelle décision dans une ligne. Un index unique partiel protège les créations simultanées pour un même membre et une même annonce.

## Reproduction

Depuis backend/moderation-service/, lancer .\mvnw.cmd -B -ntp -itr clean verify. Consulter les résultats sous target/ et le rapport JaCoCo dans target/site/jacoco/.

## Résultats

14 tests réussis, 75 lignes couvertes sur 76. Deux créations simultanées donnent une seule insertion. Un classement autorise un nouveau signalement. Flyway ne rejoue aucune migration déjà appliquée.

Les deux rôles applicatifs sont privés du droit de connexion à la base de l’autre service. Les essais utilisent deux instances jetables séparées pour les phases Maven.

> Preuves et fichiers dans docs/preuves/05/39/.

# Partie 5 • Contrôles de la #40

Dépôt authentifié des signalements • 28/12/2026 • f11c33a

POST /api/reports identifie le membre par le sujet du JWT vérifié. Le corps contient uniquement listingId et reason. Le serveur consulte le propriétaire avant tout enregistrement.

## Reproduction

Depuis backend/moderation-service/, lancer .\mvnw.cmd -B -ntp -itr clean verify. Consulter les résultats sous target/ et le rapport JaCoCo dans target/site/jacoco/.

## Résultats

17 tests réussis, 125 lignes couvertes sur 128. Création 201 et auteur relu en base. Les refus 400, 401, 403, 404, 409 et 503 sont vérifiés.

La vérification de l’annonce est simulée dans ReportApiIT. En dehors du test, le client refuse toute écriture sans raccordement sécurisé. Celui-ci est prévu en #42.

> Preuves et fichiers dans docs/preuves/05/40/.

# Partie 5 • Contrôles de la #41

File et décisions du modérateur • 29/12/2026 • 9326a87

La consultation de la file paginée, le détail et la décision exigent le rôle moderateur. Les vues HTTP excluent les identités de l’auteur et du modérateur.

## Reproduction

Depuis backend/moderation-service/, lancer .\mvnw.cmd -B -ntp -itr clean verify. Consulter les résultats sous target/ et le rapport JaCoCo dans target/site/jacoco/.

## Résultats

20 tests réussis, 141 lignes couvertes sur 144. Membre refusé sur les trois routes (403). Classement 200, décision contraire 409 et demande de masquage en attente 202.

Seul le classement termine le dossier à cette étape. La visibilité des annonces reste sous la responsabilité du Community Service.

> Preuves et fichiers dans docs/preuves/05/41/.

# Partie 5 • Contrôles de la #42

Identité technique entre les deux services • 29/12/2026 • ac47b02

Modération récupère un jeton de compte de service et consulte le propriétaire auprès d’Annonces. Une annonce invisible ne peut pas être signalée. Le navigateur n’accède jamais à cette route interne.

## Reproduction

Depuis la racine, suivre le démarrage HTTPS de frontend/README.md. Puis exécuter node scripts/test-https.cjs et node frontend/recette/reports.cjs dans le terminal configuré pour le certificat local.

## Résultats

22 tests réussis par service. En HTTPS, route interne 404, anonyme 401, auto-signalement 403, annonce inconnue 404, création 201, doublon 409. Après classement, l’annonce reste visible.

Un test interne laissait une annonce en ligne. Le retrait a été ajouté et les deux tests de lecture concernés repassent. Le nouveau projet Compose conserve les anciens volumes séparés.

> Preuves et fichiers dans docs/preuves/05/42/.

# Partie 5 • Contrôles de la #43

Classement et masquage confirmé • 29/12/2026 • 395465b

Le classement clôt le dossier sans modifier la publication. Le masquage est confirmé après réponse 204 de la route interne protégée. Seul Annonces change la visibilité.

## Reproduction

Depuis la racine, suivre le guide HTTPS. Lancer node scripts/build-https.cjs avec les deux API arrêtées, redémarrer Compose, puis lancer node frontend/recette/reports.cjs dans le terminal configuré.

## Résultats

22 tests réussis par service. Couverture de 140 lignes sur 143 et 178 sur 182. En HTTPS, membre refusé (403), masquage confirmé deux fois sans doublon, détail à 404, autre annonce à 200.

Le test PostgreSQL vérifie une seule modification de version pour deux demandes identiques. Une perte de réponse après écriture exige une reprise contrôlée en #44.

> Preuves et fichiers dans docs/preuves/05/43/.

# Partie 5 • Contrôles de la #44

Reprise après perte de confirmation • 29/12/2026 • 4bcd85c

Une absence de réponse ne vaut pas confirmation. Le dossier garde le statut HIDE_FAILED et la décision initiale. La nouvelle tentative du même modérateur utilise sa référence stable.

## Reproduction

Depuis la racine, dans le terminal HTTPS, lancer node frontend/recette/reports.cjs --incident. Cette commande est réservée au projet local pme-moderation. Vérifier la reprise avec docker ps.

## Résultats

23 tests réussis, 182 lignes couvertes sur 186. Suspension réelle, 503 en 5 067 ms et échec relu. Après reprise, 200 puis détail 404. Les cinq conteneurs fonctionnent à nouveau.

La relance est explicite et réservée au modérateur initial. La simulation d’une réponse perdue confirme une seule décision et un seul effet malgré deux tentatives.

> Preuves et fichiers dans docs/preuves/05/44/.

# Partie 5 • Contrôles de la #45

Signalement et file de modération dans Angular • 29/12/2026 • e5bdbc9

Un membre signale une annonce depuis son détail. Un modérateur accède à une file paginée depuis Ma session, consulte l’annonce, classe le signalement ou confirme le masquage au clavier. Un échec de confirmation permet de relancer la décision.

## Reproduction

Dans frontend/, exécuter npm.cmd run build, npm.cmd run test:ci puis npm.cmd run test:e2e -- --workers=2. Depuis la racine, suivre le démarrage HTTPS du README Angular, puis lancer node frontend/recette/moderation.cjs dans le terminal configuré pour le certificat.

## Résultats

Compilation réussie, 63 tests Angular, 91,90 % des lignes et 30 tests Playwright réussis. En HTTPS, motif vide refusé, dépôt 201, classement suivi de 200, annulation au clavier puis masquage confirmé et lecture 404. Aucune violation axe détectée sur le formulaire mobile, la file et le dialogue sur tablette.

Après un premier échec de lecture de la file, la recette attend explicitement la réponse HTTP et le motif. La suite tablette a été rejouée sans compilation simultanée. Ces contrôles ciblés ne constituent pas un audit complet d’accessibilité.

> Preuves et fichiers dans docs/preuves/05/45/.

# Partie 5 • Contrôles de la #46

Bilan et recette de la modération, US05 à US08 • 29/12/2026 • 2afb623

Deux membres, un modérateur et un visiteur vérifient le parcours de bout en bout. La recette couvre la panne de Community, la relance depuis Angular et la conservation des décisions après redémarrage des deux services.

## Reproduction

Depuis la racine, préparer la recette HTTPS avec frontend/README.md. Vérifier node scripts/test-https.cjs puis lancer successivement node frontend/recette/reports.cjs --incident --restart, node frontend/recette/moderation.cjs --incident et node frontend/recette/session.cjs --https.

## Résultats

141 tests réussis, dont 22 pour Community, 23 pour Modération, 63 pour Angular et 33 avec Playwright. Recettes HTTPS réussies. Après un 503 en 5 064 ms, relance réussie. Après redémarrage, décisions conservées, annonce masquée à 404 et témoin à 200. Aucun échec axe sur les quatre écrans contrôlés.

La recette utilise un certificat local et un réseau Docker interne en HTTP. La panne réelle est provoquée uniquement sur la pile isolée. L’audit complet et le déploiement relèvent de la partie 06.

> Preuves et fichiers dans docs/preuves/05/46/.

# Partie 6 • Contrôles de la #47

Tests automatisés des huit parcours et rapports CI • 29/12/2026 • 989e738

Relier les huit parcours aux tests exécutés et rendre les résultats consultables. Les nouveaux cas vérifient le retrait définitif, la perte du rôle membre et le refus de reprise par un autre modérateur.

## Reproduction

Avec Docker disponible, lancer ./mvnw.cmd -B -ntp -itr clean verify depuis chaque dossier de service. Si le JAR Community est verrouillé sous Windows, utiliser la compilation isolée node scripts/build-https.cjs depuis la racine après arrêt des applications de recette. Depuis frontend/, lancer npm.cmd ci, npm.cmd run build, npm.cmd run test:ci et npm.cmd run test:e2e -- --workers=2. Depuis la racine, suivre le démarrage HTTPS de frontend/README.md, puis exécuter les scripts reports.cjs, moderation.cjs et session.cjs --https dans frontend/recette/ avec Node.

## Résultats

142 tests réussis, dont 23 par API, 63 tests Angular et 33 tests Playwright. Couverture des lignes de 97,90 % pour Community, 97,85 % pour Modération et 91,90 % pour Angular. Les rapports XML comptent 63 et 33 tests. Les trois recettes HTTPS ont réussi.

La CI exécute les tests unitaires, les intégrations PostgreSQL et les parcours navigateur isolés. Les scénarios réels avec Keycloak sont locaux. La panne et le redémarrage restent documentés en #46.

> Preuves et fichiers dans docs/preuves/06/47/.

# Partie 6 • Contrôles de la #48

Mesure de la qualité Java avec SonarQube et JaCoCo • 29/12/2026 • 15a64ed

Mesurer les lignes exécutables couvertes et la maintenabilité du nouveau code Java de chaque API. Séparer la référence Git, la version analysée et les mesures globales.

## Reproduction

À la racine, lancer node --test scripts/quality.test.cjs. Sur une PR touchant les sources Java, leur configuration Maven ou le contrôle qualité, ouvrir Qualité Java dans GitHub Actions. Télécharger les deux artefacts quality et comparer les révisions head et base dans quality.json. Un changement de production est comparé à la base de la PR ou au commit précédent sur main.

## Résultats

Quatre tests de seuils réussis. Comparaison historique de la #42 aux derniers changements métier, Community 14 lignes exécutables sur 14 couvertes et Modération 16 sur 18, soit 100 % et 88,9 %. Maintenabilité A des deux côtés. Aucun changement de production Java propre à la #48.

Le rapport historique illustre la mesure sur des changements réels. Sans nouvelle ligne exécutable, la couverture différentielle reste sans objet. Le serveur temporaire est réservé au runner GitHub, les rapports archivés assurent la traçabilité.

> Preuves et fichiers dans docs/preuves/06/48/.

# Partie 6 • Contrôles de la #49

Construction et démarrage des trois images applicatives • 29/12/2026 • 9825073

Construire les deux services et le site à partir des sources, puis exécuter les mêmes parcours sans monter de JAR ou de répertoire dist. Le navigateur garde le port HTTPS 18443.

## Reproduction

Depuis la racine, démarrer la recette HTTPS de frontend/README.md puis ajouter la surcharge infra/compose.images.yaml. Utiliser Docker Compose récent pour les directives !reset et !override. Contrôler les images avec docker compose config --images sur les deux fichiers puis lancer les tests HTTPS et de modération.

## Résultats

Deux constructions, dont une sans cache de couches, ont produit des JAR et des fichiers web identiques. Les API tournent sous le compte 10001 et Nginx sous le compte 101. TLS, routage, tests API et parcours Angular de modération réussis.

Les empreintes comparées concernent le contenu applicatif. Les métadonnées et attestations peuvent modifier les identifiants des images. PostgreSQL et Keycloak conservent leurs volumes. Aucune publication durant cette étape.

> Preuves et fichiers dans docs/preuves/06/49/.

# Partie 6 • Contrôles de la #50

Contrôles des dépendances, des images et des secrets • 30/12/2026 • b0d20c3

Bloquer les images présentant une alerte critique ou un secret détecté et surveiller les dépendances sur les PR, sur main et chaque lundi. Une absence de rapport empêche aussi la validation.

## Reproduction

À la racine, lancer node --test scripts/check-delivery.test.cjs puis node scripts/check-delivery.cjs sources. Construire les trois images selon la #49 puis lancer le même script avec la cible community, moderation ou web et le nom de l’image comme second argument. Relire les rapports filtrés dans .local/checks/ pour la révision testée.

## Résultats

Quatre tests de politique réussis. Les cinq alertes critiques de l’image web ont disparu après correction. Les scans des trois images et des sources ne remontent plus d’alerte critique ou élevée ni de secret. Recettes HTTPS, API et interface réussies après reconstruction.

La mesure est datée et dépend des bases du scanner. Le contrôle porte sur les trois images applicatives et les sources Git. Il ne couvre ni l’historique Git, ni les services tiers, ni les fichiers locaux exclus. Les paquets Alpine évoluent entre deux constructions.

> Preuves et fichiers dans docs/preuves/06/50/.

# Partie 6 • Contrôles de la #51

Livraison privée en attente des trois paquets GHCR • 30/12/2026 • 94cd31c

La livraison reste suspendue à la demande de la responsable du projet. Les trois paquets GHCR doivent être privés et liés au dépôt avant tout nouvel envoi. La #51 reste ouverte et la partie 06 est partiellement réalisée.

## Reproduction

À la racine, lancer node --test scripts/ghcr.test.cjs scripts/check-delivery.test.cjs scripts/quality.test.cjs puis gh pr checks 91. Consulter la fiche de la #51 avant toute reprise. Ne pas relancer les anciennes versions du workflow.

## Résultats

Treize tests locaux réussis. CI, SonarQube et Trivy réussis sur 94cd31c. Le premier envoi a créé un paquet Community public sans étiquette malgré le refus de GHCR. Retrait ciblé autorisé et vérifié par absence dans la liste, réponse 404 et accès anonyme refusé.

Aucune livraison privée validée. La création automatique des paquets est interdite. La PR #91 doit rester ouverte. Le déploiement, les mesures, l’audit et la soutenance restent à réaliser.

> Preuves et fichiers dans docs/preuves/06/51/.

# Partie 6 • Livraison locale vérifiée dans Minikube

31/12/2026 • #51 • ff184c8

Le 31 décembre, les trois paquets sont inaccessibles (HTTP 404). Sur décision de la responsable, le critère de la #51 devient la livraison locale vérifiée. Le workflow ne dispose plus du droit de publier. Les images restent sur le poste et le nœud de démonstration.

## Reproduction

Depuis la racine propre du dépôt avec Docker et Minikube démarrés, sélectionner le contexte minikube. Exécuter node --test scripts/local-images.test.cjs scripts/check-delivery.test.cjs scripts/quality.test.cjs puis node scripts/local-images.cjs. Lire les rapports filtrés et delivery.json sous .local/checks/<commit>/. Consulter gh pr checks 91 pour le contrôle indépendant de la PR.

## Résultats

13 tests réussis. Trivy ne relève aucun secret ni alerte critique ou élevée sur les sources et les trois images. Les trois empreintes de configuration concordent sur Minikube.

Le chargement est local et explicite. La CI analyse une reconstruction indépendante. Seule la comparaison locale des configurations établit le lien entre le contenu contrôlé et le nœud. Les bases Trivy et les mises à jour Alpine évoluent. Aucun déploiement de pod dans cette étape.

> Voir docs/preuves/06/51/ pour le détail des empreintes.

# Partie 6 • Contrôles de la #52

Déploiement Minikube suspendu après échec des sondes • 31/12/2026 • acb569e

La #51 est intégrée par la PR #91. La #52 doit rendre les huit parcours accessibles en HTTPS dans pme-demo, séparément de la recette Compose. Le profil partagé reste actif. La recette est interrompue sur décision de la responsable en cas d’instabilité persistante.

## Reproduction

Depuis la racine, vérifier le contexte et les ressources avec kubectl --context minikube get nodes et kubectl --context minikube top nodes. La procédure complète de reprise et les critères de validation figurent dans docs/preuves/06/52/.

## Résultats

16 tests Node réussis. Validation serveur des 11 objets réussie. Volume de 2 Gio lié. Keycloak a échoué à la sonde de démarrage et le déploiement a dépassé 480 s. Les cinq réplicas prêts ensemble, HTTPS et la conservation des données après reprise restent à vérifier.

Un événement NodeNotReady, des redémarrages et des interruptions des métriques ont persisté. Aucun arrêt par manque de mémoire observé dans le compteur du nœud. La cause exacte reste ouverte. Seuls les cinq déploiements de pme-demo sont à zéro, avec volume conservé. Le profil partagé reste actif.

> Preuves et fichiers dans docs/preuves/06/52/.

# Partie 6 • Déploiement HTTPS des cinq composants sur Minikube

31/12/2026 • #52 • f65913d

Isoler la démonstration dans pme-demo sur le profil partagé, sans toucher aux données des autres projets. La livraison locale ce4d461 est réutilisée après contrôle des trois empreintes. Le choix du port dépend de PME_MINIKUBE.

## Résultats

16 tests Node réussis. Cinq pods prêts, 14 contrôles HTTPS et US01 à US08 validés. Quatre annonces et quatre signalements identiques sur le même volume après remplacement de PostgreSQL. Sept contrôles espacés de 20 s sans redémarrage ni erreur HTTPS.

Un seul nœud, un réplica par composant, certificat local et Keycloak en mode développement. La reprise du volume ne démontre ni sauvegarde externe ni haute disponibilité.

> Voir docs/preuves/06/52/ pour les mesures, captures et commandes.

# Partie 6 • Contrôles de la #53

Supervision des deux API dans Prometheus et Grafana • 31/12/2026 • c5dfe21

Relier la charge et les refus HTTP aux ressources de chaque processus Java. Utiliser la supervision existante et réserver le port de gestion à Prometheus.

## Reproduction

Depuis la racine, après livraison et déploiement des images instrumentées, appliquer kubectl --context minikube apply -k infra/monitoring. Maintenir ouverts les transferts du site et de Prometheus. Lancer node scripts/test-monitoring.cjs avec le certificat local.

## Résultats

48 tests Java réussis. Les deux cibles sont UP, les dix requêtes du tableau renvoient des valeurs et le fichier de configuration est présent dans Grafana. Les 14 contrôles HTTPS et la recette de signalement passent. Les chemins de gestion externes répondent 404.

Le tableau affiche la disponibilité de la collecte, la mémoire du tas et le CPU de la JVM. Le p95 serveur est estimé sur des classes de latence. La mesure utilisateur est distincte. L’API Grafana refuse l’accès sans session avec 401. Le rendu authentifié reste à contrôler visuellement.

> Preuves et fichiers dans docs/preuves/06/53/.

# Partie 6 • Contrôles de la #54

Charge HTTPS avec k6 et mesure du p95 • 01/01/2027 • af6af40

Comparer les lectures de la liste et des fiches sur six annonces fictives. Les deux phases mesurées excluent les 20 secondes de préchauffage et la préparation. La cible du projet est un p95 inférieur à 500 ms.

## Reproduction

Depuis la racine, garder le transfert HTTPS pour préparer le jeu avec node tests/k6/seed.cjs et NODE_EXTRA_CA_CERTS. Exécuter les commandes de tests/k6/run.ps1. Si le poste bloque les scripts PowerShell, sélectionner les commandes vérifiées dans VS Code et les envoyer au terminal sans changer la politique.

## Résultats

À 10 utilisateurs sur 120 s, 2 360 lectures, 19,67 par seconde, p95 de 15,83 ms et zéro erreur. Les 2 497 vérifications de contenu passent. Sept observations HTTPS et cinq pods stables pendant et après la charge.

Données limitées, sans écriture concurrente. Le client et la cible partagent le nœud. Les temps HTTP excluent le rendu Angular et les négociations initiales. Une seule série ne permet pas de déduire une capacité de production.

> Preuves et fichiers dans docs/preuves/06/54/.

# Partie 6 • Contrôles de la #55

Reprise après remplacement du pod Community • 01/01/2027 • f97aea8

Mesurer l’effet du remplacement d’un réplica sur les visiteurs. Le test porte sur le profil Minikube, la stratégie Recreate et le jeu de six annonces de la #54.

## Reproduction

À la racine, garder ouvert le transfert web sur 19443. Définir NODE_EXTRA_CA_CERTS sur le certificat local puis lancer node scripts/test-recovery.cjs --restart-community uniquement en démonstration isolée. Terminer avec node scripts/test-https.cjs.

## Résultats

Pod remplacé, même image, même volume et six fiches identiques. Coupure observée de 17,906 s. Première réponse rétablie à 18,943 s après déclenchement, suivie de deux succès. Les 14 contrôles HTTPS passent après reprise.

Une seule répétition sur un nœud. Les sondes réduisent l’envoi vers un pod non prêt mais un réplica unique laisse une interruption. Aucune conclusion sur une panne du nœud, la restauration de sauvegarde ou la disponibilité mensuelle.

> Preuves et fichiers dans docs/preuves/06/55/.

# Partie 6 • Contrôles de la #56

Audit de sécurité du prototype V1 • 01/01/2027 • 9d52a69

Évaluer les protections du prototype sur données fictives et identifier les risques résiduels avant toute extension du périmètre. Les tests fonctionnels complètent la revue des configurations et des résultats de la CI.

## Reproduction

À la racine avec le transfert HTTPS de la #52, exécuter node scripts/audit.cjs suivi du SHA de la livraison. Rejouer les tests HTTPS et les recettes des comptes fictifs. Vérifier les permissions effectives avec kubectl auth can-i.

## Résultats

TLS 1.3, origine et droits vérifiés. 251 lignes de journaux examinées, aucun motif sensible relevé. Trois autorisations refusées au compte par défaut. Trivy sans alerte critique et maintenabilité A pour les deux services. Cinq pods prêts.

Contrôle daté sur le nœud local, limité aux configurations et scénarios décrits. Les journaux sont échantillonnés. Ni test d’intrusion, ni validation d’un hébergement de production. Les services tiers et les anciennes images demandent une revue séparée.

> Preuves et fichiers dans docs/preuves/06/56/.

# Partie 6 • Contrôles de la #57

Plan de remédiation et isolation réseau • 01/01/2027 • 968e3af

Réduire les flux entrants autorisés dans le cluster partagé. Prioriser les autres risques selon leur impact et leur exposition. Distinguer les correctifs appliqués des actions proposées avant une ouverture externe.

## Reproduction

Depuis la racine, contrôler le rendu Kustomize puis appliquer uniquement les trois nouvelles politiques dans pme-demo. Rejouer les scripts d’audit, HTTPS, modération, supervision et charge. Les commandes et les responsables figurent dans docs/preuves/06/57/.

## Résultats

16 tests Node réussis. Ancienne configuration refusée, quatre politiques vérifiées après correction. Lecture métier permise depuis Nginx et collecte directe bloquée. Deux API supervisées. Sur 120 s à 10 utilisateurs, 2 370 lectures, p95 de 9,69 ms et zéro erreur.

Le filtrage dépend des labels et du CNI. Le certificat local et le mode de développement restent limités au prototype. Les mesures de disponibilité et les risques résiduels restent à présenter.

> Preuves et fichiers dans docs/preuves/06/57/.

# Partie 6 • Contrôles de la #58

Livraison locale et soutenance CESI • 01/01/2027 • 7615390

Livrer le prototype local avec les preuves des huit parcours et le scénario de 20 minutes. Distinguer les exigences des six pages CESI des points à vérifier dans la grille complémentaire.

## Reproduction

Depuis la racine, suivre docs/soutenance/installation.md pour vérifier la révision, le ZIP, les cinq déploiements, les tests HTTPS et la supervision. Consulter les rapports de la PR pour les suites Java et Angular.

## Résultats

Archive candidate extraite, 16 tests Node réussis et cinq déploiements rendus. Cinq composants prêts, 14 contrôles HTTPS et dix requêtes de supervision réussis. Huit US clôturées. Vidéo locale relue.

La grille séparée reste introuvable. Deux types de tests sont exigés page 5. Aucune obligation de deux plateformes dans les six pages. Rendu Grafana connecté et répétition chronométrée à confirmer.

> Preuves et fichiers dans docs/preuves/06/58/.
