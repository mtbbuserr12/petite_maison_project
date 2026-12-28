# Partie 03 — Community Service

[Sommaire](../SOMMAIRE.md) · [Reproduction sous PowerShell](../../backend/community-service/README.md) · [Preuves](../preuves/03/bilan.md)

Le service possède les annonces. Une requête passe par Spring Security et le contrôleur, puis le service applicatif coordonne le domaine et l’adaptateur PostgreSQL. L’API ne renvoie pas le sujet du propriétaire. La base conserve l’identité pour les contrôles d’écriture.

Dans ce guide, les chemins Java partent de `backend/community-service/src/main/java/fr/cesi/pme/community/`. Les classes de test suivent la même convention sous `src/test/java/`. Les commandes Maven partent de `backend/community-service/`. Les commandes Node et Docker partent de la racine.

<a id="issue-19"></a>

## [#19](https://github.com/mtbbuserr12/petite_maison_project/issues/19) — Initialiser le service

La branche de départ contenait déjà le projet Spring Initializr. `pom.xml` fixe Java 21 et Spring Boot 4.2.1. `mvnw`, `mvnw.cmd` et `.mvn/wrapper/maven-wrapper.properties` fournissent Maven 3.10.2. `CommunityServiceApplication.java` lance le serveur et les cinq fichiers `package-info.java` décrivent les couches.

`.\mvnw.cmd -v` contrôle les versions. `CommunityServiceApplicationTests` vérifie le nom et le port attribué. Le premier test a réussi avant l’ajout de la base. Pour rejouer la version actuelle, Docker est nécessaire.

<a id="issue-20"></a>

## [#20](https://github.com/mtbbuserr12/petite_maison_project/issues/20) — Définir les règles de Listing

Dans `domain/Listing.java`, le modèle immuable impose un propriétaire, un titre non blanc et un type DON ou ECHANGE. Le statut initial est PUBLISHED. Les états WITHDRAWN et HIDDEN ne sont pas publics. La description est facultative.

`.\mvnw.cmd "-Dtest=ListingTest" test` a d’abord révélé six échecs d’assertion sur neuf tests. Après correction, les neuf passent. Le contrôle couvre les espaces insécables. Le dixième test ajouté en #24 protège les modifications. La recette finale rejette aussi le caractère nul incompatible avec les colonnes texte PostgreSQL.

<a id="issue-21"></a>

## [#21](https://github.com/mtbbuserr12/petite_maison_project/issues/21) — Isoler les données locales

Exécuter `node scripts/init-dev.cjs` pour générer les paramètres à partir de `infra/.env.example`. `infra/compose.yaml` démarre PostgreSQL 17 sur la boucle locale. `infra/postgres/init.sql` crée trois bases et des comptes distincts. Le volume pgdata conserve les données.

La commande Compose `config --quiet` valide les paramètres sans les afficher. Après `restart postgres`, le compte community retrouve annonces. PostgreSQL confirme que community n’a pas le droit CONNECT sur keycloak. La base moderation reste réservée à la partie 05.

<a id="issue-22"></a>

## [#22](https://github.com/mtbbuserr12/petite_maison_project/issues/22) — Versionner le schéma

Au démarrage, Flyway applique `src/main/resources/db/migration/V1__init.sql`. Les contrôles SQL rejettent notamment les titres blancs ordinaires, types et états invalides. Deux index servent la consultation publique et personnelle. Hibernate vérifie le schéma avec validate.

`MigrationIT` relance Flyway, constate zéro migration supplémentaire et vérifie trois insertions invalides. Le premier import Java de ServiceConnection a été corrigé avec le package Spring Boot Testcontainers. Toute évolution future du schéma devra avoir une nouvelle migration.

<a id="issue-23"></a>

## [#23](https://github.com/mtbbuserr12/petite_maison_project/issues/23) — Enregistrer les annonces

`application/ListingRepository.java` définit le contrat du stockage. `infrastructure/ListingEntity.java` adapte les données JPA avec une version optimiste. `JpaListingRepository.java` applique les filtres et un tri décroissant par date puis UUID. Un retrait change le statut sans effacer la ligne.

`ListingIT` vérifie création, relecture, modification et retrait dans des transactions distinctes. Un contrôle Compose a retrouvé la même ligne fictive après redémarrage de PostgreSQL. `node scripts/test-restart.cjs` complète cette preuve en relançant uniquement le JAR.

<a id="issue-24"></a>

## [#24](https://github.com/mtbbuserr12/petite_maison_project/issues/24) — Vérifier identité et propriété

`infra/keycloak/realm-pme.json` déclare les rôles et deux clients techniques du domaine pme. `src/main/resources/application.yml` configure émetteur, clés publiques et audience. `security/SecurityConfig.java` autorise les lectures publiques et exige membre pour les opérations privées. `domain/Listing.java` compare le sujet authentifié au propriétaire.

Le démarrage du premier import a dépassé une minute. Attendre la découverte OIDC a permis de contrôler les deux comptes en base avant et après redémarrage. `SecurityConfigTest` distingue le modérateur du membre. Les jetons expirés et les mauvaises audiences sont testés en #26.

<a id="issue-25"></a>

## [#25](https://github.com/mtbbuserr12/petite_maison_project/issues/25) — Exposer les routes REST

`application/ListingService.java` délimite les transactions et contrôle la pagination. `web/ListingController.java` traduit les DTO, `web/ApiErrors.java` gère les erreurs et `web/JsonConfig.java` refuse les conversions numériques indésirables. Jackson 3 requiert EnumFeature pour ce dernier contrôle. Le mauvais paramètre initial empêchait le démarrage.

| Route sous /api/listings | Résultat |
|---|---|
| GET ?page=0&size=20 | 200, tableau de 0 à 100 annonces publiées par page |
| GET /{id} | 200 ou 404 si inconnue, retirée ou masquée |
| GET /mine | 200, toutes les annonces du sujet avec leur statut |
| POST | 201 et Location pour un membre |
| PUT /{id} | 200 pour le propriétaire d’une annonce publiée |
| DELETE /{id} | 204 puis 404 en lecture publique |

Voir le [contrat](../contrats/annonces.yaml). Une demande invalide renvoie 400, une identité manquante sur une route privée 401, un rôle ou propriétaire incorrect 403. Un conflit d’écriture concurrente est prévu en 409 et reste à reproduire.

<a id="issue-26"></a>

## [#26](https://github.com/mtbbuserr12/petite_maison_project/issues/26) — Tester avec deux niveaux d’intégration

`TestDatabase.java` démarre un PostgreSQL temporaire. `ListingApiIT` émet des requêtes HTTP sur un port libre avec des jetons signés de test et un serveur local de clés publiques. Ces tests vérifient le véritable décodeur sans dépendre de Keycloak. Une ligne HIDDEN simule le résultat futur d’une modération.

`node scripts/test-bruno.cjs` utilise le vrai Keycloak et la collection `tests/bruno/annonces/`. Une variable conserve l’identifiant créé pour la suite du parcours. Les 11 requêtes et 12 assertions passent. La collection vérifie notamment deux refus pour Bob, puis la réussite pour Alice.

<a id="issue-27"></a>

## [#27](https://github.com/mtbbuserr12/petite_maison_project/issues/27) — Contrôler la compilation et la couverture

`.github/workflows/ci.yml` utilise Java 21 et Docker sur Ubuntu. Les déclencheurs couvrent main, les branches feature et les PR vers main ou une branche feature. Maven Surefire lance les tests unitaires et de contexte. Failsafe exécute les IT. JaCoCo agrège les deux suites, publie HTML et XML et impose 80 % des lignes.

Lancer `.\mvnw.cmd -B -ntp -itr clean verify` pour reconstruire les rapports. L’option -itr ignore les dépôts transitifs qui avaient provoqué des avertissements 401. Une sélection sans test a renvoyé le code 1. Le workflow passe actionlint. La [CI de la PR #67](https://github.com/mtbbuserr12/petite_maison_project/actions/runs/52177835933) a réussi. Le [contrôle de reprise](https://github.com/mtbbuserr12/petite_maison_project/actions/runs/52177835927) a également vérifié chaque commit antérieur au workflow.

<a id="issue-28"></a>

## [#28](https://github.com/mtbbuserr12/petite_maison_project/issues/28) — Consolider la preuve

Comparer les [mesures](../preuves/03/bilan.md) au [suivi](../02-SUIVI.md), puis lancer `node scripts/rapport.cjs --apercu` à la racine pour éditer le journal PDF. `git status --short --branch` inclut les nouveautés et `git diff --check` vérifie les changements suivis.

La [table de traçabilité](../preuves/03/git.md) relie les changements aux commits et aux PR. Chaque branche reprend la précédente pour isoler le différentiel de la tâche. Fusionner seulement après accord, dans l’ordre des dépendances et en conservant les commits. La [procédure des prochaines parties](../../AGENTS.md) impose une seule tâche ouverte en développement.
