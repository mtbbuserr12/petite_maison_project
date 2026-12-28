# Partie 04 — Interface et sécurité

[Sommaire des six parties](../SOMMAIRE.md) · [Plan complet](../07-PLAN.md) · [Matrice CESI](../08-VALIDATION-CESI.md)

**Travaux prévus.** Les chemins et les contrôles ci-dessous restent à réaliser.

| Issue | Étape | Objectif | Fichiers et vérification attendue |
|---|---|---|---|
| [#29](https://github.com/mtbbuserr12/petite_maison_project/issues/29) | Initialiser Angular | Après #28, choisir des versions compatibles de Node, Angular et TypeScript. Générer le projet avec routage et verrouiller les dépendances. | frontend/package.json, angular.json et src/main.ts. Compiler puis charger la page d’accueil. |
| [#30](https://github.com/mtbbuserr12/petite_maison_project/issues/30) | Organiser les pages | Après #29, définir navigation, en-têtes et routes accessibles. | frontend/src/app/app.routes.ts et composants de navigation. Tester mobile, clavier et page inconnue. |
| [#31](https://github.com/mtbbuserr12/petite_maison_project/issues/31) | Intégrer Keycloak | Après #29 et #24, créer le client navigateur public avec Authorization Code et PKCE. | src/app/auth/ et public/config.json sous frontend. Tester connexion, déconnexion, expiration, rôles et absence de jeton hors API autorisée. |
| [#32](https://github.com/mtbbuserr12/petite_maison_project/issues/32) | Consulter les annonces | Après #30 et #25, afficher liste paginée et détail via le contrat OpenAPI. | frontend/src/app/listings/. Vérifier 200, liste vide, chargement, erreur réseau et détail 404. |
| [#33](https://github.com/mtbbuserr12/petite_maison_project/issues/33) | Publier un don ou échange | Après #31 et #32, relier le formulaire accessible au POST. | Composant de création dans listings/. Vérifier 201, 400, annonce visible et 401 après perte de session. |
| [#34](https://github.com/mtbbuserr12/petite_maison_project/issues/34) | Gérer ses annonces | Après #31, #32 et #25, utiliser mine, PUT et DELETE. | Espace membre dans listings/. Confirmer le retrait, vérifier la disparition publique et le 403 entre deux comptes. |
| [#35](https://github.com/mtbbuserr12/petite_maison_project/issues/35) | Configurer Nginx et HTTPS | Après #29 et #25, servir Angular et router les API sur une origine HTTPS. | infra/nginx/default.conf, frontend/Dockerfile et infra/compose.yaml. Tester certificat, repli Angular, CORS limité et blocage des routes internes. |
| [#36](https://github.com/mtbbuserr12/petite_maison_project/issues/36) | Valider US01 à US04 | Après #31 à #35, confronter le navigateur aux critères et consigner les écarts. | Tests Angular et E2E à créer. Capturer les parcours anonymes et authentifiés, clavier, focus, contrastes et refus 401/403. |

## Critère de passage

Attendre la validation de la #28. Aucun fichier Angular ou Nginx créé. Les chemins sont prévisionnels. Les commandes de création et les contrôles sont dans le [plan, étapes 4A et 4B](../07-PLAN.md). Depuis le futur dossier frontend, `npm.cmd ci` reproduira les dépendances verrouillées, `npm.cmd run build` compilera le site et `npm.cmd test -- --watch=false` exécutera les tests. Aucun de ces résultats n’est encore acquis.

Prévoir des captures sans jeton et un relevé des erreurs. Pour la soutenance, montrer la même annonce avec un visiteur, son propriétaire et un autre membre. Les décisions d’accès restent contrôlées par le serveur.
