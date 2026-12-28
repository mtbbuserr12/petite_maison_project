# Partie 04 — Interface et sécurité

[Sommaire des six parties](../SOMMAIRE.md) · [Plan complet](../07-PLAN.md) · [Matrice CESI](../08-VALIDATION-CESI.md)

**#29 à #36 · Recette technique terminée.** [Bilan, scénarios, captures et PR](../preuves/04/36/README.md) · [Démarrage](../../frontend/README.md) · [Première page](../preuves/04/29/README.md) · [Navigation](../preuves/04/30/README.md)

| Issue | Étape | Objectif | Fichiers et vérification attendue |
|---|---|---|---|
| [#29](https://github.com/mtbbuserr12/petite_maison_project/issues/29) | Initialiser Angular | Angular 22 et TypeScript strict. Premier écran compilé et affiché dans Edge. | frontend/package.json, angular.json et src/main.ts. Compiler puis charger la page d’accueil. |
| [#30](https://github.com/mtbbuserr12/petite_maison_project/issues/30) | Organiser les pages | Navigation responsive, en-tête partagé et routes accessibles au clavier. | frontend/src/app/app.routes.ts et composants de navigation. Tester mobile, clavier et page inconnue. |
| [#31](https://github.com/mtbbuserr12/petite_maison_project/issues/31) | Intégrer Keycloak | Client public, Authorization Code et PKCE S256, session et rôles. | src/app/auth/ et public/config.json sous frontend. Tester connexion, déconnexion, expiration, rôles et absence de jeton hors API autorisée. |
| [#32](https://github.com/mtbbuserr12/petite_maison_project/issues/32) | Consulter les annonces | Après #30 et #25, afficher liste paginée et détail via le contrat OpenAPI. | frontend/src/app/listings/. Vérifier 200, liste vide, chargement, erreur réseau et détail 404. |
| [#33](https://github.com/mtbbuserr12/petite_maison_project/issues/33) | Publier un don ou échange | Après #31 et #32, relier le formulaire accessible au POST. | Composant de création dans listings/. Vérifier 201, 400, annonce visible et 401 après perte de session. |
| [#34](https://github.com/mtbbuserr12/petite_maison_project/issues/34) | Gérer ses annonces | Après #31, #32 et #25, utiliser mine, PUT et DELETE. | Espace membre dans listings/. Confirmer le retrait, vérifier la disparition publique et le 403 entre deux comptes. |
| [#35](https://github.com/mtbbuserr12/petite_maison_project/issues/35) | Configurer Nginx et HTTPS | Après #29 et #25, servir Angular et router les API sur une origine HTTPS. | infra/nginx/default.conf et infra/compose.https.yaml. Tester certificat, repli Angular, CORS limité et blocage des routes internes. |
| [#36](https://github.com/mtbbuserr12/petite_maison_project/issues/36) | Valider US01 à US04 | Après #31 à #35, confronter le navigateur aux critères et consigner les écarts. | Tests Angular et E2E, recette HTTPS. Capturer les parcours anonymes et authentifiés, clavier, focus, contrastes et refus 401/403. |

## #29 • Initialisation et architecture

[Commit 2403010](https://github.com/mtbbuserr12/petite_maison_project/commit/2403010) · [PR #69](https://github.com/mtbbuserr12/petite_maison_project/pull/69) · [CI de la PR](https://github.com/mtbbuserr12/petite_maison_project/actions/runs/52275928671)

Le 28 décembre 2026, la clôture des dix Issues de la partie 03 et la [CI de main](https://github.com/mtbbuserr12/petite_maison_project/actions/runs/52273783543) ont permis de créer `feature/29-init-angular` depuis `b4e235d`. L’objectif est de rendre une page Angular accessible sans dépendre de la disponibilité de PostgreSQL, de Keycloak ou du Community Service.

### Étapes et fichiers

1. Depuis la racine, Angular CLI 22.3.2 a généré le client dans le dépôt existant avec routage et CSS sans serveur de rendu ni deuxième dépôt Git. Node 24.22.3 et npm 11.19.1 ont produit `frontend/package-lock.json`. La procédure reproductible utilise ensuite npm ci.
2. Sous `frontend/`, Angular 22.3.4 et TypeScript 6.0.3 compilent les composants en mode strict. Les fichiers tsconfig contrôlent les types et les gabarits. `angular.json` règle les budgets, le seuil de couverture et la substitution des fichiers de `src/environments/`. Le suffixe « · Local » distingue le développement.
3. `src/main.ts`, `src/app/app.config.ts` et `src/app/app.routes.ts` configurent le démarrage et le routage. `app.html` porte la zone principale. Le composant autonome `pages/home/` contient le premier écran. Aucune opération backend supplémentaire.
4. `src/styles.css` définit les couleurs et la typographie. `public/manor.svg` et `public/moon.svg` illustrent la maison. Le texte reste dans le HTML. La police Fraunces est chargée localement.
5. `src/app/app.spec.ts` teste le rendu et le titre. `playwright.config.ts` et `e2e/home.spec.ts` vérifient la page dans trois fenêtres et exécutent axe. Le workflow `.github/workflows/ci.yml` ajoute une tâche Angular à la vérification Java existante.

### Recette

Suivre les [commandes PowerShell](../../frontend/README.md). Ouvrir la racine du site, vérifier le titre et redimensionner la fenêtre. La page affiche le nom du projet et le principe des dons et échanges. Le recadrage rapproche l’illustration du texte sur téléphone.

[Ordinateur](../preuves/04/29/desktop.png) · [Tablette](../preuves/04/29/tablet.png) · [Téléphone](../preuves/04/29/mobile.png) · [Relevé de tests](../preuves/04/29/README.md)

La validation a permis la fusion de la PR #69 dans `main` au commit `a32fefc`. La #29 est clôturée.

## #30 • Navigation et composants communs

[Commit 0f60101](https://github.com/mtbbuserr12/petite_maison_project/commit/0f60101cb489049174fc9a3d646e0af9fb231cd5) · [PR #70](https://github.com/mtbbuserr12/petite_maison_project/pull/70) · [CI de la PR](https://github.com/mtbbuserr12/petite_maison_project/actions/runs/52279635145)

Le visiteur peut distinguer un don d’un échange, lire le guide et retrouver l’accueil. La page Annonces indique que la liste n’est pas encore disponible. Elle ne contient aucune donnée fictive présentée comme une annonce réelle.

1. Dans `frontend/src/app/`, `app.routes.ts` définit les liens, les titres et la route de secours. `app.config.ts` rétablit le haut de page. `app.ts`, `app.html` et `app.css` proposent un lien d’évitement et déplacent le focus vers le contenu après navigation.
2. `shared/site-header/` construit les liens à partir des routes publiques. Le lien actif est signalé par un trait et par aria-current. À 52 rem ou moins, le bouton indique l’état du menu. Échap le ferme et rend le focus au bouton. `shared/page-layout/` fournit le titre et l’introduction des pages intérieures.
3. `pages/home/` propose deux accès directs. `pages/listings/` présente les dons et échanges. Les questions du guide dans `pages/guide/` utilisent les éléments natifs details et summary. `pages/not-found/` fournit un retour depuis une adresse inconnue. Les couleurs, les liens d’action et le focus sont partagés dans `frontend/src/styles.css`.
4. `app.spec.ts` vérifie les titres, le menu et le focus. `frontend/e2e/navigation.spec.ts` complète le test de l’accueil avec les parcours clavier, les liens, le retour arrière, le guide et la page inconnue.

[Schéma Angular](../05-ARCHITECTURE.md) · [Commandes et recette manuelle](../../frontend/README.md) · [Résultats, corrections et captures](../preuves/04/30/README.md)

La PR #70 a intégré la #30 en `3d3b64f`. La [CI de main](https://github.com/mtbbuserr12/petite_maison_project/actions/runs/52281378934) a réussi.

## #31 • Authentifier un membre et reconnaître ses droits

[Commit 812e1b1](https://github.com/mtbbuserr12/petite_maison_project/commit/812e1b1e55c942708c5246076d820cec2d12d7ca) · [PR #71](https://github.com/mtbbuserr12/petite_maison_project/pull/71) · [CI de la PR](https://github.com/mtbbuserr12/petite_maison_project/actions/runs/52331692738)

La #31 traite la connexion de l’US02 après la #24 (contrôles serveur) et la #29 (Angular). Depuis la branche `feature/31-keycloak-authentication`, on peut se connecter, lire ses rôles sur « Ma session », recharger la page et se déconnecter. Le formulaire de mot de passe est servi par Keycloak.

| Étape | Fichiers et responsabilité |
|---|---|
| Déclarer le client | `infra/keycloak/realm-pme.json` ajoute pme-angular, les retours explicites, le français, PKCE S256 et l’audience community-service. `scripts/setup-auth.cjs` extrait le client pour un import manuel sur une installation existante. |
| Isoler la recette | `scripts/auth-recipe.cjs` réutilise la définition du client et les rôles, avec deux identités de démonstration distinctes des comptes techniques. `frontend/angular.json` sélectionne la configuration publique et le proxy de développement ou de recette. |
| Démarrer Angular | Dans `frontend/`, `package.json` et le verrou fixent keycloak-js 26.2.5. `public/config.json` et `src/recette/config.json` indiquent le serveur, le realm et le client. `src/app/app.config.ts` initialise l’adaptateur avant la première navigation et installe l’intercepteur HTTP. |
| Gérer la session | Dans `frontend/src/app/auth/`, `session.ts` gère les retours OIDC, les rôles, le renouvellement et la fin de session. `role-guard.ts` filtre l’accès à /session. `api-token.ts` limite le jeton aux opérations privées du contrat. |
| Adapter l’interface | Dans `frontend/src/app/`, `app.routes.ts`, `pages/session-page/`, `shared/site-header/` et `app.css` ajoutent la page de session et les commandes de compte au clavier et sur téléphone. |
| Prouver les droits | `frontend/src/app/auth/session.spec.ts` contrôle les états et les requêtes. Les tests de `frontend/e2e/` contrôlent le navigateur sans serveur externe. `frontend/recette/session.cjs` confronte les comptes fictifs au véritable Keycloak et au Community Service. |

Le jeton d’accès reste en mémoire. L’application mémorise dans l’onglet un indicateur de session et, pendant une restauration, un chemin local. La bibliothèque gère son propre état transitoire de connexion. Lors d’un rechargement, Keycloak vérifie à nouveau la session. En cas de refus du renouvellement, l’interface efface les droits et quitte la page privée.

[Schéma et ports](../05-ARCHITECTURE.md) · [Reproduire](../../frontend/README.md) · [Résultats et limites](../preuves/04/31/README.md) · [Guide officiel de l’adaptateur](https://www.keycloak.org/securing-apps/javascript-adapter)

## #32 • Consultation publique

Un visiteur peut parcourir les publications, ouvrir une fiche et retrouver sa page sans se connecter. Les cartes indiquent le don ou l’échange, la date et un extrait.

Dans `frontend/src/app/`, `listings/listing-api.ts` traduit le contrat HTTP. `listing-card.*` affiche la carte ou la fiche. `pages/listings/` suit les paramètres de route et annule une requête dépassée avec switchMap. `app.routes.ts` déclare le détail. `auth/api-token.ts` partage le contrôle de l’UUID. Les tests de `frontend/e2e/listings.spec.ts` simulent les cas reproductibles.

[Procédure et résultats](../preuves/04/32/README.md)

## #33 • Publication d’une annonce

Depuis Ma session ou Annonces, un membre peut proposer un don ou un échange. Le formulaire contient le type, le titre et une description facultative. Spring déduit le propriétaire du jeton.

Dans `frontend/src/app/`, `pages/listing-form/` utilise Reactive Forms et des libellés accessibles. `listings/listing-api.ts` envoie le POST. `app.routes.ts` réserve /publier au rôle membre et `auth/session.ts` quitte les pages privées à l’expiration. Les tests de `auth/session.spec.ts` contrôlent les deux types, le double clic et la conservation des champs après un refus.

[Procédure et résultats](../preuves/04/33/README.md)

## #34 • Mes annonces et contrôle de propriété

Le membre retrouve ses annonces, modifie une publication et peut confirmer son retrait. Les annonces retirées et masquées restent dans son historique, sans commande de modification.

Sous `frontend/src/app/`, `app.routes.ts` protège /mes-annonces. `listings/listing-api.ts` appelle mine, PUT et DELETE. Les pages `pages/listings/` et `pages/listing-form/` réutilisent la pagination et la validation de la création. `pages/session-page/` donne accès à la liste privée. `scripts/auth-recipe.cjs` fournit le second compte membre, distinct du modérateur.

[Procédure et résultats](../preuves/04/34/README.md)

## #35 • Nginx et HTTPS local

Le navigateur utilise une seule origine HTTPS sur localhost:18443. Seul Nginx est publié. Le realm historique et ses données restent indépendants.

`infra/compose.https.yaml` isole PostgreSQL, Keycloak, le JAR et Nginx. `infra/nginx/default.conf` dessert Angular, `/api/listings`, les ressources et le realm pme. `scripts/build-https.cjs` évite le verrou du JAR déjà utilisé sur Windows. `scripts/auth-recipe.cjs --https` limite les retours du client et prépare le certificat. `frontend/recette/browser.cjs` limite l’exception de confiance à la clé locale. Voir les [flux réseau](../05-ARCHITECTURE.md).

[Procédure et résultats](../preuves/04/35/README.md)

## #36 • Validation des parcours US01 à US04

La recette associe un visiteur, un propriétaire, un second membre et un modérateur. Elle distingue le comportement de l’écran des droits réellement appliqués par Spring.

`frontend/e2e/listings.spec.ts` teste la reprise au clavier et le contraste sur trois tailles. `frontend/recette/session.cjs` utilise les comptes fictifs en HTTPS. Les tests de la #36 sont versionnés en `2495400`.

[Procédure et résultats](../preuves/04/36/README.md)
