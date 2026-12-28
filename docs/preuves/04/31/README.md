# #31 • Connexion Keycloak et session

28 décembre 2026 · [Issue #31](https://github.com/mtbbuserr12/petite_maison_project/issues/31) · [US02](https://github.com/mtbbuserr12/petite_maison_project/issues/2) · [Guide de lancement](../../../../frontend/README.md) · [Architecture](../../../05-ARCHITECTURE.md)

La branche `feature/31-keycloak-authentication` part de `3d3b64f` après fusion de la [PR #70](https://github.com/mtbbuserr12/petite_maison_project/pull/70). Les prérequis #24 et #29 sont clôturés.

[Commit 812e1b1](https://github.com/mtbbuserr12/petite_maison_project/commit/812e1b1e55c942708c5246076d820cec2d12d7ca) · [PR #71](https://github.com/mtbbuserr12/petite_maison_project/pull/71) · [CI de la PR](https://github.com/mtbbuserr12/petite_maison_project/actions/runs/52331692738)

GitHub Actions a validé le commit 812e1b1 sur le [push](https://github.com/mtbbuserr12/petite_maison_project/actions/runs/52331682433) et la PR. Les tâches Angular et Java ont produit les artefacts `frontend-reports` et `community-reports`. La recette avec le fournisseur d’identité isolé a été exécutée localement.

## Contrôles reproductibles

Depuis `frontend/`, arrêter le serveur de développement avant la réinstallation. Les commandes de test standard n’exigent aucune connexion Keycloak.

| Commande PowerShell | Observation |
|---|---|
| `npm.cmd ci` | Dépendances réinstallées depuis le verrou, dont keycloak-js 26.2.5 |
| `npm.cmd audit --omit=dev --audit-level=high` | Aucune vulnérabilité signalée pour les dépendances de production lors de cet essai |
| `npm.cmd run build -- --configuration development,recette` | Configuration de recette compilée pour l’émetteur sur 18082 |
| `npm.cmd run build` | Configuration de production compilée, 309,45 ko initiaux |
| `npm.cmd run test:ci` | 35 tests réussis, 215 lignes sur 221 (97,28 %), 146 branches sur 158, 39 fonctions sur 46 |
| `npm.cmd run test:e2e -- --workers=1` | 15 scénarios réussis sur Edge, ordinateur, tablette et téléphone. Contrôles axe sans violation sur les états testés |

Les tests Vitest vérifient la garde, les rôles, la perte de session, les erreurs, le renouvellement et les requêtes. Le jeton est réservé à GET mine, POST sur la collection, PUT et DELETE avec identifiant UUID. L’intercepteur refuse de suivre les redirections des requêtes enrichies. Les lectures publiques et les URL externes sont exclues.

Playwright intercepte le départ OIDC en CI. Il contrôle le client, le type code, le challenge S256, la présence de state et nonce et le rejet d’un retour non sollicité. Cette étape ne simule pas de connexion réussie.

## Recette réelle complémentaire

À la racine, `node scripts/auth-recipe.cjs` lance Keycloak 26.8.3 sur la boucle locale. Dans `frontend/`, `npm.cmd start -- --configuration recette --host 127.0.0.1` sert Angular sur 4200. À la racine, dans un autre terminal, `node frontend/recette/session.cjs` démarre temporairement le JAR Spring sur 18083 avec l’émetteur de recette. PostgreSQL doit déjà être accessible. Le test utilise le proxy Angular pour GET /api/listings/mine.

| Profil | Attendu et observé |
|---|---|
| Visiteur | 401 sans jeton. L’accès direct à /session ramène à l’accueil |
| Identifiants fictifs invalides | Refus sur le formulaire Keycloak |
| Modérateur seul | Rôle affiché. Requête privée refusée avec 403 |
| Membre | Rôle affiché. Requête acceptée avec 200. Rechargement sur le guide et renouvellement après une minute réussis |
| Les deux comptes | Analyse axe de la page de session réussie. Après déconnexion, une nouvelle connexion affiche le formulaire |

Le test local réutilise en mémoire le jeton émis pour le compte fictif et vérifie la décision Spring. Le comportement propre à l’intercepteur est contrôlé séparément sous Vitest. Aucun contenu d’annonce ou jeton n’est joint.

[Formulaire français sans saisie](login.png) · [Membre sur ordinateur](membre.png) · [Modérateur sur téléphone](moderateur.png)

## Écarts et suite

- L’ancienne installation utilise un complément de paramètres d’administration. Le serveur a refusé la connexion d’administration et le départ OIDC standard sur 18081 a répondu 400. Aucun compte existant ni volume n’a été remplacé. L’[import au démarrage ignore un realm existant](https://www.keycloak.org/server/importExport). Le script `node scripts/setup-auth.cjs` prépare le client public à importer dans le realm pme. Rejouer le départ en mode standard après intervention de l’administrateur.
- Le premier formulaire était en anglais. Le français est maintenant activé dans le realm importé. Le premier sélecteur d’erreur était trop spécifique. Le test vérifie l’état invalide ou l’alerte et le maintien du formulaire Keycloak.
- Cette recette est locale. La vérification de session s’effectue au rechargement et au renouvellement. La fermeture distante d’une session n’est pas détectée instantanément. Le passage à HTTPS (#35) et la validation globale (#36) restent nécessaires pour US02.
