# Partie 04 — Interface et sécurité

[Sommaire des six parties](../SOMMAIRE.md) · [Plan complet](../07-PLAN.md) · [Matrice CESI](../08-VALIDATION-CESI.md)

**#29 en revue.** Les #30 à #36 restent à réaliser. [Démarrage](../../frontend/README.md) · [Preuves en images](../preuves/04/29/README.md)

| Issue | Étape | Objectif | Fichiers et vérification attendue |
|---|---|---|---|
| [#29](https://github.com/mtbbuserr12/petite_maison_project/issues/29) | Initialiser Angular | Angular 22 et TypeScript strict. Premier écran compilé et affiché dans Edge. | frontend/package.json, angular.json et src/main.ts. Compiler puis charger la page d’accueil. |
| [#30](https://github.com/mtbbuserr12/petite_maison_project/issues/30) | Organiser les pages | Après #29, définir navigation, en-têtes et routes accessibles. | frontend/src/app/app.routes.ts et composants de navigation. Tester mobile, clavier et page inconnue. |
| [#31](https://github.com/mtbbuserr12/petite_maison_project/issues/31) | Intégrer Keycloak | Après #29 et #24, créer le client navigateur public avec Authorization Code et PKCE. | src/app/auth/ et public/config.json sous frontend. Tester connexion, déconnexion, expiration, rôles et absence de jeton hors API autorisée. |
| [#32](https://github.com/mtbbuserr12/petite_maison_project/issues/32) | Consulter les annonces | Après #30 et #25, afficher liste paginée et détail via le contrat OpenAPI. | frontend/src/app/listings/. Vérifier 200, liste vide, chargement, erreur réseau et détail 404. |
| [#33](https://github.com/mtbbuserr12/petite_maison_project/issues/33) | Publier un don ou échange | Après #31 et #32, relier le formulaire accessible au POST. | Composant de création dans listings/. Vérifier 201, 400, annonce visible et 401 après perte de session. |
| [#34](https://github.com/mtbbuserr12/petite_maison_project/issues/34) | Gérer ses annonces | Après #31, #32 et #25, utiliser mine, PUT et DELETE. | Espace membre dans listings/. Confirmer le retrait, vérifier la disparition publique et le 403 entre deux comptes. |
| [#35](https://github.com/mtbbuserr12/petite_maison_project/issues/35) | Configurer Nginx et HTTPS | Après #29 et #25, servir Angular et router les API sur une origine HTTPS. | infra/nginx/default.conf, frontend/Dockerfile et infra/compose.yaml. Tester certificat, repli Angular, CORS limité et blocage des routes internes. |
| [#36](https://github.com/mtbbuserr12/petite_maison_project/issues/36) | Valider US01 à US04 | Après #31 à #35, confronter le navigateur aux critères et consigner les écarts. | Tests Angular et E2E à créer. Capturer les parcours anonymes et authentifiés, clavier, focus, contrastes et refus 401/403. |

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

La prochaine validation porte sur cette seule page. La barre de navigation et les composants communs relèvent de la #30.
