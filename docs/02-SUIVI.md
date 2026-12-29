# Suivi du projet individuel

[Sommaire des six parties et des Issues](SOMMAIRE.md) · [Rejouer les tests](../backend/community-service/README.md) · [Preuves de la partie 03](preuves/03/bilan.md)

Le 17 décembre 2026, les 11 contrôles du poste passent et la lecture GitHub réussit. Voir les [commandes et résultats](03-INSTALLATION.md).

**[Journal technique illustré en PDF](suivi/Journal.pdf)** · [Historique](suivi/Journal.md) · [Plan détaillé](07-PLAN.md) · [Critères et preuves par partie](08-VALIDATION-CESI.md). Mise à jour du 29 décembre 2026.

| Étape | Périmètre | Statut | Preuve ou prochaine action |
|---|---|---|---|
| 1 | Conception, qualité et poste | Terminé | #15 ouverte. Backlog, architecture, processus, formation proposée et 11 contrôles réussis |
| 2 | Expérimentation | Terminé | Keycloak et Minikube, HTTPS sur deux pods, refus OAuth et retour HTTP vérifiés |
| 3 | Community Service | Terminé | PR #59 à #68 fusionnées. Issues #19 à #28 clôturées, CI de main réussie. |
| 4 | Interface et sécurité | Terminé | US01 à US04 vérifiées en HTTPS. Branche et CI dans la PR #76. |
| 5 | Modération | Terminé | US05 à US08 vérifiées, panne et redémarrage inclus. [Bilan #46](preuves/05/46/README.md) |
| 6 | Déploiement et audit | En cours | #47 · Tests automatisés des huit parcours et rapports CI |

**Point de contrôle.** Les statuts décrivent les livrables techniques. Les consignes individuelles (p. 2 à 6) et le contexte V1 ont été relus. La grille séparée citée en annexe reste à confronter à la matrice. Aucune pondération ni validation du jury n’est présumée. Ne démarrer aucune partie suivante avant preuve des critères de la précédente.

La validation technique du poste repose sur les actions locales et la synchronisation GitHub. Le mode précis de connexion à ChatGPT reste non confirmé. Voir [le protocole de laboratoire](06-HTTPS-MINIKUBE.md). Les objectifs initiaux de chaque étape sont détaillés dans le plan.

## Étape 1 · Résultats du PC Windows

Contrôles du 17/12/2026. La session Codex a lu le dépôt, exécuté le diagnostic et rédigé les deux fiches locales. Le mode de connexion à ChatGPT reste à confirmer dans VS Code.

| Contrôle | Attendu | Observé et date | État |
|---|---|---|---|
| Windows | Ressources du poste | 11 Famille 26H2 x64, 15 Gio, 12 processeurs logiques | Validé |
| Git et dépôt | Origine et lecture | 2.56.1, main publiée et synchronisée, origine conforme, lecture 0 sans HEAD | Écriture GitHub vérifiée |
| VS Code et Codex | Action locale | 1.151.0 et openai.chatgpt 26.1212.42035, fichiers modifiés | Action validée |
| Java et javac | JDK 21 | 21.0.13.1 pour les deux | Validé |
| Maven | Construction des API | Commande et Wrapper non détectés | Prévoir le Wrapper à l’étape 3 |
| Node et npm | Node 24.15+ et npm | 24.22.3 et 11.19.1 | Validé |
| Docker et Compose | Serveur accessible | Desktop 4.103.0.249122, client et serveur 29.10.2, Compose 5.8.1 | Validé |
| WSL | Mode 2 | 3.0.5.0, docker-desktop actif en version 2 | Validé |

Pour un dépôt vide, une interrogation distante réussie sans référence prouve seulement que la lecture fonctionne. Les droits d’écriture ne sont pas déduits d’un clonage.

## Étape 2 · Essai du 17/12/2026

Minikube 1.39.0, Kubernetes 1.37.0 et kubectl 1.36.1 déjà présents. Cluster local existant, pilote Docker. Espace dédié `pme-essai`, déploiement et service interne `identite`, image `quay.io/keycloak/keycloak:26.8.3` en mode développement, stockage éphémère. Aucun compte créé.

| Hypothèse | Observation |
|---|---|
| Le certificat couvre l’adresse locale de l’API Kubernetes | OpenSSL 4.1.0, TLS 1.3, autorité Minikube et IP 127.0.0.1 vérifiées. Schannel ne connaît pas le statut de révocation. Avec curl et `--ssl-revoke-best-effort`, lecture anonyme des pods refusée (403). |
| Les droits limitent les lectures | Nœud Ready avec le contexte local. Liste des pods interdite au compte de service par défaut de pme-essai (Forbidden). |
| Keycloak distingue accès public et administration | Découverte OpenID Connect accessible, administration anonyme refusée avant et après remplacement. Le proxy Kubernetes utilise HTTP vers Keycloak. |
| Un nouveau pod peut reprendre le service | Premier démarrage déclaré prêt trop tôt, connexion refusée. Ajout d’une sonde HTTP sur la découverte. Délai de 240 s dépassé, puis déploiement réussi au contrôle suivant. Un nouveau pod prêt, zéro redémarrage. |

Rejouer depuis la racine dans PowerShell sur le cluster actif. Le dernier appel doit refuser l’accès.

~~~powershell
kubectl --context minikube -n pme-essai rollout status deployment/identite --timeout=600s
kubectl --context minikube -n pme-essai get pods
$base='/api/v1/namespaces/pme-essai/services/http:identite:8080/proxy'
(kubectl --context minikube get --raw="$base/realms/master/.well-known/openid-configuration" | ConvertFrom-Json).issuer
kubectl --context minikube get --raw="$base/admin/realms"
~~~

Contrôle suivant · La mémoire du cluster passe de 7,545 à 7,585 Gio sur 8. Un avertissement Vert.x de 3,788 s avait été relevé. Le [protocole HTTPS direct](04-ESSAIS-KEYCLOAK.md) décrit le choix d’un conteneur Docker séparé. Le second essai valide les rôles et le refus OAuth en HTTPS sur Docker. Aucun test de persistance effectué.

## Points CESI à documenter au fil des séances

- **Préparation.** Relier chaque besoin à un test. Prévoir pour l’équipe fictive une compétence architecture et sécurité, une interface et accessibilité, une API et SQL. Proposer un atelier où chaque junior prouve un accès réussi et deux refus 401/403.
- **Expérimentation.** Conserver hypothèse, versions, commandes, attendu, observé, limites et décision pour chaque essai. Un appel REST isolé ou un test unitaire local ne suffit pas.
- **Réalisation.** Revue du changement et des secrets avant intégration. JUnit pour les règles, Testcontainers pour PostgreSQL, Bruno pour les appels, Trivy pour les images. Conserver les rapports associés à la version testée.
- **Démonstration.** Suivre les métriques avec Prometheus, exécuter k6 en direct, expliquer les écarts, prioriser les risques et retester les corrections. Préparer 20 minutes de présentation puis 15 minutes d’échanges.

| Indicateur proposé | Mesure | Action si écart |
|---|---|---|
| Couverture du nouveau code Java ≥ 80 % | JaCoCo et SonarQube | Ajouter les cas métier manquants. |
| Maintenabilité du nouveau code A | SonarQube | Simplifier les méthodes et supprimer les doublons. |
| Aucune vulnérabilité critique détectée sur les images | Trivy | Corriger la dépendance puis rescanner avant publication. |
| 95 % des lectures en 500 ms ou moins | k6, 10 utilisateurs virtuels, 2 minutes après échauffement | Comparer les erreurs et les ressources, puis retester à données identiques. |

## Journal de séance

| Date | Étape | Changement | Vérification et résultat | Preuve | Suite |
|---|---|---|---|---|---|
| 17/12/2026 | 1 | Préparation du kit et de la documentation | Poste Windows à contrôler | À produire sur le poste | Exécuter le diagnostic depuis VS Code |
| 17/12/2026 | 1 | Inventaire et documentation | Accès restreints puis diagnostic 0 sur le poste, lecture GitHub réussie | [Installation](03-INSTALLATION.md) | Confirmer la session dans VS Code et contrôler les deux clés Git après configuration. Attendre la demande pour l’étape 2. |
| 17/12/2026 | 2 | Déploiement isolé et sonde HTTP | Remplacement confirmé après dépassement du délai initial | Essai ci-dessus | Suivre la mémoire, tester HTTPS Keycloak et les connexions fictives |
| 17/12/2026 | 2 | Préparation HTTPS et rôles fictifs | Image téléchargée, syntaxe et IP du certificat vérifiées, exécution Docker refusée avant lancement | [Protocole](04-ESSAIS-KEYCLOAK.md) | Rejouer le script et compléter les cinq résultats |
| 17/12/2026 | Git | Identité noreply configurée dans ce dépôt uniquement | Lecture distante réussie sans référence. Premier commit refusé avant exécution, aucun push | git status et git ls-remote origin | Créer les commits après autorisation, publier main et comparer les références |
| 17/12/2026 | 2 | Exécution HTTPS dans Docker | Premier essai en échec sur 401. Après correction, découverte et deux comptes 200, mauvais mot de passe 400 invalid_grant sans jeton, sortie 0 | [Résultats et justification](04-ESSAIS-KEYCLOAK.md) | Reproduire HTTPS dans Minikube après contrôle de la mémoire |
| 17/12/2026 | Git | Premiers commits locaux | Cadrage 1c7e24e et diagnostic 33a871e | git log --oneline | Vérifier la concordance de main avec GitHub |
| 17/12/2026 | Git | Publication sur le dépôt existant après authentification dans le navigateur | Les quatre commits de 1c7e24e à 25b32c0 sont publiés. HEAD local et référence GitHub identiques au contrôle, dossier propre | [Historique de main](https://github.com/mtbbuserr12/petite_maison_project/commits/main/) | Continuer les essais HTTPS dans Minikube |
| 17/12/2026 | 2 | Test HTTPS sur deux pods successifs | Deux rôles conformes, refus 400 sans jeton, restauration HTTP contrôlée, sortie 0 | [Résultats](06-HTTPS-MINIKUBE.md) et [architecture](05-ARCHITECTURE.md) | Étape 3 sur demande, commencer par le titre obligatoire de US03 avec un test JUnit |
| 17/12/2026 | Documentation | Création du [rapport PDF](suivi/Journal.pdf) et de sa [source](suivi/Journal.md) | Diagnostic 11/11, pod HTTP prêt, sept commits et trois push avant rapport. Premier export de 15 pages corrigé après détection d’un commentaire pris pour un titre. Export final de 14 pages A4, sept liens de commits et 32 liens locaux contrôlés | Depuis la racine, lancer `node scripts/rapport.cjs --apercu` puis vérifier la planche dans `.local/rapport/apercu.png` | Actualiser le journal à la prochaine séance avec branche, commandes, attendu, observé, correction, commit et preuve du push |
| 18/12/2026 | Documentation | [Guide pédagogique des microservices et outils](suivi/Guide.pdf) et [source](suivi/Guide.md) | 12 pages A4 sans débordement. Exemple HTTP corrigé et vérifié, trois liens vers les commits. Versions issues du diagnostic du 17 décembre | Depuis la racine, `node scripts/rapport.cjs --guide --apercu` | Actualiser après la première fonctionnalité Annonces |
| 18/12/2026 | Bilan et étape 3 | Comparaison du suivi avec les fichiers et les neuf commits présents avant le bilan. Clôture technique de 1 et conception de 3. | PDF de 28 pages sans débordement, 14 titres historiques retrouvés. Contrôle syntaxique des 13 blocs PowerShell du plan, sans exécution des étapes futures. 41 liens locaux valides. | git ls-files, git log, node --check sur les trois scripts et node scripts/rapport.cjs --apercu | Créer uniquement le projet Annonces et vérifier le test du titre vide avant la base de données |
| 18/12/2026 | 1 à 6 · revue CESI | Lecture des consignes originales et du contexte. Matrice de preuves, quatre indicateurs, DevSecOps, atelier, recettes US01 à US08, audit et remédiation. | 37 pages dont les 28 fiches précédentes. Aperçu vérifié, 43 liens locaux, 14 blocs PowerShell analysés sans exécuter les commandes futures. | docs/08-VALIDATION-CESI.md, node scripts/rapport.cjs --apercu et git diff --check | Confronter la grille annexe aux preuves dès réception. Partie 3 limitée à la conception US03. |
| 27/12/2026 | 3 · #19 | Initialisation du Community Service sur feature/19-init-community-service depuis main (23a4336) | Compilation Java 21, 1 test de contexte réussi, JAR démarré, GET / → 404 attendu | [Fiche CESI](08-VALIDATION-CESI.md) et [démarrage](../backend/community-service/README.md) | Revue locale avant commit. #15 et #18 ouvertes. |
| 27/12/2026 | 3 · #20 à #23 | Domaine, bases isolées, Flyway et JPA | Six échecs initiaux sur le titre corrigés. Donnée fictive retrouvée après redémarrage de PostgreSQL | [Étapes](parties/03-community.md) | Conserver les rapports avec la version intégrée |
| 27/12/2026 | 3 · #24 à #26 | Droits Keycloak, propriété et six opérations REST | Deux comptes persistants, contrôles HTTP, redémarrage du JAR et 12 assertions Bruno réussies | [Contrat](contrats/annonces.yaml) | Connexion humaine prévue en partie 04 |
| 27/12/2026 | 3 · #27 et #28 | CI, couverture, recette et documentation | 21 tests Java réussis, 97,54 % des lignes, workflow et contrat validés localement | [Bilan](preuves/03/bilan.md) | Attente initiale de validation pour publier les branches. Voir la reprise ci-dessous. |
| 27/12/2026 | 3 · Reprise Git | Sauvegarde vérifiée, versions isolées, commits et PR par Issue | Test de chaque version. Actions réussies pour les versions #19 à #26 et la PR de #27. | [Commits, PR et preuves CI](preuves/03/git.md) | Vérifier les contrôles de la PR #28 et obtenir les validations de fusion. Maintenir #29 dans le backlog jusque-là. |
| 28/12/2026 | 3 · Clôture | Fusions approuvées, PR #59 à #68 intégrées vers main avec conservation des SHA | Arbres comparés, dix Issues CLOSED et Done, main synchronisée sur b4e235d | [Actions main](https://github.com/mtbbuserr12/petite_maison_project/actions/runs/52273783543) et [historique](preuves/03/git.md) | Prérequis #28 satisfait |
| 28/12/2026 | 4 · #29 | Angular 22, page d’accueil et configurations, CI de l’interface | Deux compilations, 2 tests Vitest et 3 tests Edge réussis, 13 lignes mesurées sur 13 couvertes | [Captures et résultats](preuves/04/29/README.md) · [Commit 2403010](https://github.com/mtbbuserr12/petite_maison_project/commit/2403010) · [PR #69](https://github.com/mtbbuserr12/petite_maison_project/pull/69) · [CI de la PR](https://github.com/mtbbuserr12/petite_maison_project/actions/runs/52275928671) | PR #69 fusionnée en a32fefc, #29 clôturée. [CI de main réussie](https://github.com/mtbbuserr12/petite_maison_project/actions/runs/52277664260) |
| 28/12/2026 | 4 · #30 | Navigation, menu responsive et guide | Production compilée, 8 tests Vitest, 9 tests Edge réussis, 102 lignes couvertes sur 103 | [Recette et captures](preuves/04/30/README.md) · [Commit 0f60101](https://github.com/mtbbuserr12/petite_maison_project/commit/0f60101cb489049174fc9a3d646e0af9fb231cd5) · [PR #70](https://github.com/mtbbuserr12/petite_maison_project/pull/70) · [CI de la PR](https://github.com/mtbbuserr12/petite_maison_project/actions/runs/52279635145) | PR #70 fusionnée dans 3d3b64f, #30 clôturée. [CI de main](https://github.com/mtbbuserr12/petite_maison_project/actions/runs/52281378934) |
| 28/12/2026 | 4 · #31 | Connexion OIDC, PKCE, rôles, session et garde | 35 tests Angular et 15 tests Edge réussis. Sur le realm de recette, GET mine renvoie 401, 403 ou 200 selon le profil | [Résultats et images](preuves/04/31/README.md) · [Commit 812e1b1](https://github.com/mtbbuserr12/petite_maison_project/commit/812e1b1e55c942708c5246076d820cec2d12d7ca) · [PR #71](https://github.com/mtbbuserr12/petite_maison_project/pull/71) · [CI de la PR](https://github.com/mtbbuserr12/petite_maison_project/actions/runs/52331692738) | PR #71 fusionnée en a5f7c90, #31 clôturée |
| 28/12/2026 | 4 · #32 | Consultation publique | 46 tests Angular et 21 scénarios Edge réussis. Couverture de 233 lignes sur 281 (82,91 %). Liste, détail et retour vérifiés contre Spring avec trois réponses 200. | [Recette #32](preuves/04/32/README.md) · [Commit 6f88551](https://github.com/mtbbuserr12/petite_maison_project/commit/6f88551) · [PR #72](https://github.com/mtbbuserr12/petite_maison_project/pull/72) · [CI](https://github.com/mtbbuserr12/petite_maison_project/actions/runs/52337844303) | PR #72 fusionnée en 6433d0f, #32 clôturée |
| 28/12/2026 | 4 · #33 | Publication d’une annonce | 50 tests Angular et 24 scénarios Edge réussis. Couverture de 289 lignes sur 338 (85,50 %). Échange publié avec 201 après renouvellement, confirmation et visibilité vérifiées dans la liste. | [Recette #33](preuves/04/33/README.md) · [Commit 44ff4b5](https://github.com/mtbbuserr12/petite_maison_project/commit/44ff4b5) · [PR #73](https://github.com/mtbbuserr12/petite_maison_project/pull/73) · [CI](https://github.com/mtbbuserr12/petite_maison_project/actions/runs/52339729141) | PR #73 fusionnée en c41bcac, #33 clôturée |
| 28/12/2026 | 4 · #34 | Mes annonces et contrôle de propriété | 53 tests Angular et 27 scénarios Edge réussis. Couverture de 381 lignes sur 416 (91,58 %). Autre membre refusé sur PUT et DELETE (403). Propriétaire accepté (200 et 204), détail retiré en 404. | [Recette #34](preuves/04/34/README.md) · [Commit b72066c](https://github.com/mtbbuserr12/petite_maison_project/commit/b72066c) · [PR #74](https://github.com/mtbbuserr12/petite_maison_project/pull/74) · [CI](https://github.com/mtbbuserr12/petite_maison_project/actions/runs/52344360732) | PR #74 fusionnée en 07b815d, #34 clôturée |
| 28/12/2026 | 4 · #35 | Nginx et HTTPS local | 21 tests Java, 53 tests Angular et 27 scénarios Edge réussis. Nginx valide. Liste 200, accès privé anonyme 401, origine étrangère 403. Connexion, renouvellement, publication et retrait vérifiés en HTTPS. | [Recette #35](preuves/04/35/README.md) · [Commit 2109111](https://github.com/mtbbuserr12/petite_maison_project/commit/2109111) · [PR #75](https://github.com/mtbbuserr12/petite_maison_project/pull/75) · [CI](https://github.com/mtbbuserr12/petite_maison_project/actions/runs/52386233648) | PR #75 fusionnée en 814becb, #35 clôturée |
| 28/12/2026 | 4 · #36 | Validation des parcours US01 à US04 | 53 tests Angular, 30 scénarios Edge et 21 tests Java réussis. Lignes couvertes à 91,58 % et 97,54 % respectivement pour Angular et Java. Titre invalide 400, anonyme 401, autre membre 403. Création 201, modification 200, retrait 204 et fiche retirée 404. | [Recette #36](preuves/04/36/README.md) · [Tests 2495400](https://github.com/mtbbuserr12/petite_maison_project/commit/2495400) · [PR #76 et CI](https://github.com/mtbbuserr12/petite_maison_project/pull/76) | Après validation, préparer la partie 05 à partir de la #37. |
| 28/12/2026 | 5 · #37 | Initialisation du Moderation Service | Compilation réussie et 1 test HTTP réussi. JaCoCo mesure 3 lignes couvertes sur 3 dans la classe de démarrage. Le JAR autonome répond 404 sur la racine du port 18084. Le processus de test a été arrêté. | [Recette #37](preuves/05/37/README.md) · [Commit d6103ac](https://github.com/mtbbuserr12/petite_maison_project/commit/d6103ac) | Après fusion de la #37, développer les règles de signalement et de décision en #38. |
| 28/12/2026 | 5 · #38 | Règles de signalement et de décision | 11 tests réussis, dont 10 cas de domaine. JaCoCo couvre 43 lignes sur 44. Auto-signalement, motif blanc et décision contradictoire refusés. | [Recette #38](preuves/05/38/README.md) · [Commit a350cbb](https://github.com/mtbbuserr12/petite_maison_project/commit/a350cbb) | Après fusion, persister les signalements et tester leur isolation en #39. |
| 28/12/2026 | 5 · #39 | Persistance et isolation de Modération | 14 tests réussis, 75 lignes couvertes sur 76. Deux créations simultanées donnent une seule insertion. Un classement autorise un nouveau signalement. Flyway ne rejoue aucune migration déjà appliquée. | [Recette #39](preuves/05/39/README.md) · [Commit fb0a875](https://github.com/mtbbuserr12/petite_maison_project/commit/fb0a875) | Après fusion, exposer le dépôt de signalement authentifié en #40. |
| 28/12/2026 | 5 · #40 | Dépôt authentifié des signalements | 17 tests réussis, 125 lignes couvertes sur 128. Création 201 et auteur relu en base. Les refus 400, 401, 403, 404, 409 et 503 sont vérifiés. | [Recette #40](preuves/05/40/README.md) · [Commit f11c33a](https://github.com/mtbbuserr12/petite_maison_project/commit/f11c33a) | Après fusion, réserver la file et le traitement aux modérateurs en #41. |
| 29/12/2026 | 5 · #41 | File et décisions du modérateur | 20 tests réussis, 141 lignes couvertes sur 144. Membre refusé sur les trois routes (403). Classement 200, décision contraire 409 et demande de masquage en attente 202. | [Recette #41](preuves/05/41/README.md) · [Commit 9326a87](https://github.com/mtbbuserr12/petite_maison_project/commit/9326a87) | Après fusion, établir la communication interservices authentifiée en #42. |
| 29/12/2026 | 5 · #42 | Identité technique entre les deux services | 22 tests réussis par service. En HTTPS, route interne 404, anonyme 401, auto-signalement 403, annonce inconnue 404, création 201, doublon 409. Après classement, l’annonce reste visible. | [Recette #42](preuves/05/42/README.md) · [Commit ac47b02](https://github.com/mtbbuserr12/petite_maison_project/commit/ac47b02) | Après fusion, appliquer la décision de masquage en #43. |
| 29/12/2026 | 5 · #43 | Classement et masquage confirmé | 22 tests réussis par service. Couverture de 140 lignes sur 143 et 178 sur 182. En HTTPS, membre refusé (403), masquage confirmé deux fois sans doublon, détail à 404, autre annonce à 200. | [Recette #43](preuves/05/43/README.md) · [Commit 395465b](https://github.com/mtbbuserr12/petite_maison_project/commit/395465b) | Après fusion, simuler les défaillances et vérifier les relances en #44. |
| 29/12/2026 | 5 · #44 | Reprise après perte de confirmation | 23 tests réussis, 182 lignes couvertes sur 186. Suspension réelle, 503 en 5 067 ms et échec relu. Après reprise, 200 puis détail 404. Les cinq conteneurs fonctionnent à nouveau. | [Recette #44](preuves/05/44/README.md) · [Commit 4bcd85c](https://github.com/mtbbuserr12/petite_maison_project/commit/4bcd85c) | Après fusion, rendre le signalement et la modération accessibles dans Angular en #45. |
| 29/12/2026 | 5 · #45 | Signalement et file de modération dans Angular | Compilation réussie, 63 tests Angular, 91,90 % des lignes et 30 tests Playwright réussis. En HTTPS, motif vide refusé, dépôt 201, classement suivi de 200, annulation au clavier puis masquage confirmé et lecture 404. Aucune violation axe détectée sur le formulaire mobile, la file et le dialogue sur tablette. | [Recette #45](preuves/05/45/README.md) · [Commit e5bdbc9](https://github.com/mtbbuserr12/petite_maison_project/commit/e5bdbc9) | Après intégration, vérifier les quatre parcours et la persistance après redémarrage en #46. |
| 29/12/2026 | 5 · #46 | Bilan et recette de la modération, US05 à US08 | 141 tests réussis, dont 22 pour Community, 23 pour Modération, 63 pour Angular et 33 avec Playwright. Recettes HTTPS réussies. Après un 503 en 5 064 ms, relance réussie. Après redémarrage, décisions conservées, annonce masquée à 404 et témoin à 200. Aucun échec axe sur les quatre écrans contrôlés. | [Recette #46](preuves/05/46/README.md) · [Commit 2afb623](https://github.com/mtbbuserr12/petite_maison_project/commit/2afb623) | Après validation GitHub du jalon M05, la prochaine étape prévue est la #47, consolidation des tests des huit parcours en partie 06. |
| 29/12/2026 | 6 · #47 | Tests automatisés des huit parcours et rapports CI | 142 tests réussis, dont 23 par API, 63 tests Angular et 33 tests Playwright. Couverture des lignes de 97,90 % pour Community, 97,85 % pour Modération et 91,90 % pour Angular. Les rapports XML comptent 63 et 33 tests. Les trois recettes HTTPS ont réussi. | [Recette #47](preuves/06/47/README.md) · [Commit 989e738](https://github.com/mtbbuserr12/petite_maison_project/commit/989e738) | Après validation de la #47, évaluer la couverture et la maintenabilité du nouveau code Java en #48. |
