# Suivi du projet individuel

Le 17 décembre 2026, les 11 contrôles du poste passent et la lecture GitHub réussit. Voir les [commandes et résultats](03-INSTALLATION.md).

**[Journal technique illustré en PDF](suivi/Journal.pdf)** · [Historique](suivi/Journal.md) · [Plan des six étapes](07-PLAN.md). Le tableau ci-dessous alimente la page 15 du PDF. Mise à jour du 18 décembre 2026.

| Étape | Périmètre | Statut | Preuve ou prochaine action |
|---|---|---|---|
| 1 | Poste et GitHub | Terminé | 11 contrôles réussis, travail local et push vérifiés |
| 2 | Keycloak et Minikube | Terminé | HTTPS sur deux pods, refus OAuth et retour HTTP vérifiés |
| 3 | Annonces et PostgreSQL | En cours | Conception seule. Préparer le Wrapper et le test US03 du titre vide |
| 4 | Angular et Nginx | À faire | Après validation de l’API, connecter deux membres et tester le refus 403 |
| 5 | Modération | À faire | Vérifier les signalements, la décision et la reprise sans doublon |
| 6 | Livraison et soutenance | À faire | Scanner les images, déployer, mesurer et présenter les preuves |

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
