# #46 • Bilan et recette de la modération, US05 à US08

[Issue #46](https://github.com/mtbbuserr12/petite_maison_project/issues/46) · [Commit 2afb623](https://github.com/mtbbuserr12/petite_maison_project/commit/2afb623) · [Partie 05](../../../parties/05-moderation.md) · [Démarrage](../../../../backend/moderation-service/README.md)

29/12/2026 • Branche `feature/46-validate-moderation` depuis `ad9cbf1`.

Deux membres, un modérateur et un visiteur vérifient le parcours de bout en bout. La recette couvre la panne de Community, la relance depuis Angular et la conservation des décisions après redémarrage des deux services.

## Fichiers et responsabilités

`frontend/e2e/session.spec.ts` vérifie la redirection anonyme sans appel à la file. `frontend/recette/reports.cjs` contrôle les réponses des API et la relecture des deux dossiers. `frontend/recette/moderation.cjs` teste le message d’échec et le bouton de reprise dans Edge.

## Reproduire

Depuis la racine, préparer la recette HTTPS avec frontend/README.md. Vérifier `node scripts/test-https.cjs` puis lancer successivement `node frontend/recette/reports.cjs --incident --restart`, `node frontend/recette/moderation.cjs --incident` et `node frontend/recette/session.cjs --https`.

## Bilan de la partie 05

Le propriétaire publie une annonce. Un autre membre la signale. Le modérateur consulte le motif et ouvre l’annonce. Classer clôt le dossier et laisse l’annonce visible. Masquer demande une confirmation du service Annonces. Un visiteur ne voit que les annonces encore publiques.

| Issue et fiche | Branche | Commit de code | PR | Résultat |
|---|---|---|---|---|
| [#37](../37/README.md) | `feature/37-init-moderation-service` | [d6103ac](https://github.com/mtbbuserr12/petite_maison_project/commit/d6103ac) | [#77](https://github.com/mtbbuserr12/petite_maison_project/pull/77) | Démarrage indépendant, Java 21, Spring Boot, Maven Wrapper et CI |
| [#38](../38/README.md) | `feature/38-report-domain` | [a350cbb](https://github.com/mtbbuserr12/petite_maison_project/commit/a350cbb) | [#78](https://github.com/mtbbuserr12/petite_maison_project/pull/78) | Règles du motif, de l’auteur et des transitions dans le domaine |
| [#39](../39/README.md) | `feature/39-moderation-database` | [fb0a875](https://github.com/mtbbuserr12/petite_maison_project/commit/fb0a875) | [#79](https://github.com/mtbbuserr12/petite_maison_project/pull/79) | Base dédiée, migrations et contrainte contre deux dépôts concurrents |
| [#40](../40/README.md) | `feature/40-report-api` | [f11c33a](https://github.com/mtbbuserr12/petite_maison_project/commit/f11c33a) | [#80](https://github.com/mtbbuserr12/petite_maison_project/pull/80) | Dépôt avec identité JWT, contrôle du propriétaire et reçu 201 |
| [#41](../41/README.md) | `feature/41-moderator-api` | [9326a87](https://github.com/mtbbuserr12/petite_maison_project/commit/9326a87) | [#81](https://github.com/mtbbuserr12/petite_maison_project/pull/81) | File paginée, lecture du détail et décision réservées au modérateur |
| [#42](../42/README.md) | `feature/42-secure-service-communication` | [ac47b02](https://github.com/mtbbuserr12/petite_maison_project/commit/ac47b02) | [#82](https://github.com/mtbbuserr12/petite_maison_project/pull/82) | Identité technique Keycloak et vérification d’une annonce par REST interne |
| [#43](../43/README.md) | `feature/43-report-decisions` | [395465b](https://github.com/mtbbuserr12/petite_maison_project/commit/395465b) | [#83](https://github.com/mtbbuserr12/petite_maison_project/pull/83) | Classement sans effet sur la publication et masquage confirmé par Annonces |
| [#44](../44/README.md) | `feature/44-decision-retry` | [4bcd85c](https://github.com/mtbbuserr12/petite_maison_project/commit/4bcd85c) | [#84](https://github.com/mtbbuserr12/petite_maison_project/pull/84) | Conservation de la décision en cas de réponse perdue et reprise explicite |
| [#45](../45/README.md) | `feature/45-moderation-ui` | [e5bdbc9](https://github.com/mtbbuserr12/petite_maison_project/commit/e5bdbc9) | [#85](https://github.com/mtbbuserr12/petite_maison_project/pull/85) | Formulaire, consultation, clavier, confirmation et messages d’erreur |
| #46 | `feature/46-validate-moderation` | [2afb623](https://github.com/mtbbuserr12/petite_maison_project/commit/2afb623) | [#86](https://github.com/mtbbuserr12/petite_maison_project/pull/86) | Parcours croisés, panne, relance et relecture après redémarrage |

Les fiches de chaque ligne indiquent les fichiers, les commandes, les résultats et les limites observées à cette étape. Les PR donnent accès aux commits de documentation, à la CI et aux fusions.

### Architecture à expliquer au jury

~~~text
frontend/src/app/reports/     Formulaire, file, client HTTP et styles
frontend/recette/             Profils et scénarios sur la pile réelle
backend/moderation-service/   Report, Decision, ReportService et API
backend/community-service/    Annonces, propriété et visibilité
infra/                        Nginx, Keycloak, Compose et PostgreSQL
docs/contrats/                Contrats HTTP
docs/preuves/05/              Une fiche par Issue, de 37 à 46
~~~

1. Nginx sert Angular et relaie les routes publiques. Keycloak délivre les jetons. Spring Security contrôle les droits sur chaque API. Le navigateur n’accède pas aux routes internes.
2. Modération lit le propriétaire via `GET /internal/listings/{id}` avec son compte de service. Un index PostgreSQL protège l’unicité du signalement actif pour cet auteur et cette annonce.
3. Le modérateur envoie `PUT /api/reports/{id}/decision`. Pour HIDE, Modération enregistre la décision avant d’appeler `PUT /internal/listings/{id}/hidden`. Seul Community écrit la visibilité. Les bases métier sont séparées dans une instance PostgreSQL.
4. Si la réponse manque, Modération conserve la décision en échec. Le même modérateur peut la relancer. Community accepte une seconde demande sans répéter la modification. Le test de la [#44](../44/README.md) simule une réponse perdue après écriture. La #46 suspend réellement le service avant la confirmation.

[Schémas de séquence](../../../05-ARCHITECTURE.md) · [Contrat HTTP](../../../contrats/moderation.yaml) · [Démarrage depuis un clone](../../../../frontend/README.md#démarrer-en-https)

### Commandes de contrôle

Depuis la racine, avec Java 21, Node.js, les dépendances Angular, Edge et Docker disponibles, vérifier chaque étape avant de poursuivre. Les commandes suivantes supposent la recette HTTPS installée et démarrée. Pour reconstruire les JAR avant démarrage, suivre le guide Angular qui utilise `node scripts/build-https.cjs`. Ce script exécute Maven verify sur les deux services avec Testcontainers.

~~~powershell
npm.cmd --prefix frontend run build
npm.cmd --prefix frontend run test:ci
npm.cmd --prefix frontend run test:e2e -- --workers=2
$env:NODE_EXTRA_CA_CERTS = (Resolve-Path .local/https/localhost.crt).Path
node scripts/test-https.cjs
node frontend/recette/reports.cjs --incident --restart
node frontend/recette/moderation.cjs --incident
node frontend/recette/session.cjs --https
~~~

Les trois premières commandes compilent Angular, mesurent la couverture puis testent trois formats d’écran. Le contrôle HTTPS vérifie le certificat, l’origine, les routes et les refus. Les trois recettes vérifient ensuite les API, le navigateur et les parcours de connexion et de gestion des annonces.

Réserver les options de panne au projet local pme-moderation. Elles suspendent brièvement Community. La première recette redémarre aussi les deux applications Java. PostgreSQL conserve les décisions et les annonces masquées. Après un arrêt forcé, vérifier `docker ps` et, seulement si le conteneur est suspendu, utiliser `docker unpause pme-moderation-community-1`. Rejouer le contrôle HTTPS. Ne jamais publier les données de connexion.

### Démonstration manuelle et preuves

Depuis la racine, lancer `node frontend/recette/browser.cjs`. Changer de profil par déconnexion entre les étapes. Utiliser uniquement les comptes fictifs décrits dans le guide Angular.

| Parcours | Manipulation | Observations de la recette |
|---|---|---|
| US05 | Publier comme membre puis signaler avec l’autre membre. | Motif blanc 400, anonyme 401, auto-signalement 403, annonce inconnue ou masquée 404, création 201 et PENDING, doublon 409. [Formulaire](../45/report.png) |
| US06 | Ouvrir Ma session puis la file avec le profil modérateur. | Membre refusé à 403. Motif, statut et annonce consultables par le modérateur. [File](../45/queue.png) |
| US07 | Classer, puis essayer le masquage sur un nouveau signalement. | Membre refusé à 403. Classement sans retrait. Annulation au clavier, incident 503 en 5 064 ms, HIDE_FAILED relu, relance 200 puis répétition 200. [Confirmation](../45/hide.png) et [échec visible](retry.png) |
| US08 | Ouvrir la liste et les deux détails sans connexion. | Annonce masquée absente, accès direct 404, annonce témoin 200. Même résultat après redémarrage des deux services. Une nouvelle session relit les deux dossiers avec leurs états HIDDEN et DISMISSED. |

### Preuves techniques CESI

| Vérification locale | Résultat | Source de la mesure |
|---|---|---|
| Community Service | 22 tests, 140/143 lignes, 97,90 % | Maven et JaCoCo dans le répertoire temporaire de compilation |
| Moderation Service | 23 tests, 182/186 lignes, 97,85 % | Maven et JaCoCo dans target/site/jacoco/ |
| Angular | 63 tests, 511/556 lignes, 91,90 % | Vitest et couverture V8 |
| Playwright | 33 tests sur trois formats | Suite frontend/e2e/ |
| Accessibilité ciblée | Aucune violation axe détectée sur le formulaire, la file, la confirmation et la relance | Recette Edge en HTTPS |

Les résultats locaux portent sur 141 tests automatisés, auxquels s’ajoutent les recettes HTTPS. La CI vérifie les trois composants. Les contrôles avec suspension de conteneur et redémarrage sont réalisés localement. Les preuves couvrent la séparation des responsabilités, les autorisations, la persistance, la gestion d’erreur et la traçabilité Git. L’annexe de notation reste à confronter à la [matrice CESI](../../../08-VALIDATION-CESI.md).

[PR #86 et contrôles](https://github.com/mtbbuserr12/petite_maison_project/pull/86) · [Issue précédente intégrée en ad9cbf1](https://github.com/mtbbuserr12/petite_maison_project/commit/ad9cbf1)

## Résultats

141 tests réussis, dont 22 pour Community, 23 pour Modération, 63 pour Angular et 33 avec Playwright. Recettes HTTPS réussies. Après un 503 en 5 064 ms, relance réussie. Après redémarrage, décisions conservées, annonce masquée à 404 et témoin à 200. Aucun échec axe sur les quatre écrans contrôlés.

La recette utilise un certificat local et un réseau Docker interne en HTTP. La panne réelle est provoquée uniquement sur la pile isolée. L’audit complet et le déploiement relèvent de la partie 06.

## Suite

Après validation GitHub du jalon M05, la prochaine étape prévue est la #47, consolidation des tests des huit parcours en partie 06.
