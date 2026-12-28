# Recette locale du 27 décembre 2026 • #19 à #28

Recette initiale de la partie 03, base main 23a4336. Les relevés ci-dessous précèdent la [reconstitution des versions et leur validation Git](git.md). [Procédure reproductible](../../../backend/community-service/README.md) · [Détail des Issues](../../parties/03-community.md).

## Environnement et résultats

Windows, Java 21.0.13.1, Maven 3.10.2, Spring Boot 4.2.1, PostgreSQL 17 Alpine, Keycloak 26.8.3, Docker 29.10.2, Bruno CLI 4.4.0 et JaCoCo 0.8.16. Données fictives. Les [résultats Surefire et Failsafe](tests.txt) et le [CSV JaCoCo](jacoco.csv) proviennent du dernier clean verify.

| Contrôle | Attendu | Observé |
|---|---|---|
| #19, #20, #24, #25 • Surefire | Contexte, rôles, invariants et validation avant stockage | 13 réussites, dont 10 tests du domaine |
| #22, #23, #26 • Failsafe | PostgreSQL temporaire, migrations, JPA et HTTP | 8 réussites, dont 5 scénarios API, 2 de migration et 1 de persistance |
| #21 et #23 • PostgreSQL | Ligne conservée après redémarrage | Même UUID et statut WITHDRAWN avant et après |
| #24 • Keycloak | Comptes conservés après redémarrage | Deux identifiants de comptes techniques inchangés |
| #25 • Redémarrage du JAR | Relecture puis retrait | 200, 401, 201 avant relance. 200, 204, 404 ensuite |
| #26 • Bruno | Parcours croisé de deux membres | 11/11 requêtes, 12/12 assertions, code 0 |
| #27 • Maven | Échec sans test sélectionné, succès sur suite complète | Sélection volontairement absente, code 1. Reconstruction complète, code 0 et aucun test ignoré |
| #27 • Qualité | Au moins 80 % des lignes du service | 119/122 lignes (97,54 %), 39/42 branches (92,86 %), 751/760 instructions (98,82 %) |
| #27 et #28 • Fichiers | Workflow et contrat valides | actionlint 1.7.9 obtenu avec code 0 et Swagger Parser 12 a validé OpenAPI 3.0.3 |

## Trace Bruno simplifiée

| Requête | Résultat |
|---|---|
| Liste publique, publication anonyme, titre blanc | 200, 401, 400 |
| Publication par Alice, détail public, annonces personnelles | 201, 200, 200 |
| Modification puis retrait par Bob | 403, 403 |
| Modification par Alice, retrait et dernière consultation | 200 avec ECHANGE, 204, 404 |

## Écarts et limites

- #20 • Première exécution de ListingTest avec six échecs sur neuf. La règle du titre corrige les six cas. Le test de propriété ajouté ensuite porte la suite à dix.
- #22 et #25 • Import Testcontainers puis configuration Jackson corrigés et rejoués. Maven avec -itr ignore les dépôts transitifs qui renvoyaient 401. Avertissement Mockito sur l’agent dynamique sous Java 21.
- #24 • Deux clients techniques en HTTP local. L’authentification humaine HTTPS avec PKCE reste à démontrer. Les tests de signature utilisent une paire éphémère, la recette Bruno utilise Keycloak.
- US08 • Une ligne HIDDEN préparée en base disparaît de la consultation publique sans masquer les autres. Le traitement par Modération et sa reprise restent à réaliser.
- #27 • Après la première recette locale, les exécutions distantes ont été vérifiées dans la [série de PR](git.md). Le seuil local ne remplace pas l’analyse différentielle SonarQube.
- La grille annexe n’est pas présente dans le dépôt. Ces résultats étayent la matrice CESI disponible. Les mesures de charge, l’audit de sécurité et la soutenance restent ouverts.
