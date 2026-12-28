# Interface Angular • La Petite Maison de l’Épouvante

La [fiche des Issues #29 et #30](../docs/parties/04-interface.md) explique l’organisation. Le site se visite sans connexion. La page Annonces présente les deux types de partage. La liste alimentée par l’API arrivera en #32.

## Démarrer depuis un clone

Installer Node.js 24.22.3 avec npm. Depuis la racine dans PowerShell, utiliser le verrou du dépôt puis démarrer le serveur de développement.

~~~powershell
Set-Location frontend
npm.cmd ci
npm.cmd start
~~~

Ouvrir [localhost:4200](http://localhost:4200/). Le titre de l’onglet se termine par « · Local » en développement. Vérifier la présence du titre principal et de l’illustration. Arrêter le serveur avec Ctrl+C dans le terminal qui l’a lancé.

## Vérifier la navigation de la #30

1. Sur `/`, utiliser Tab puis Entrée sur « Aller au contenu ». Le focus passe à la zone principale.
2. Sur un écran étroit, ouvrir « Menu », parcourir les liens avec Tab et fermer avec Échap. Le bouton récupère le focus.
3. Choisir « Annonces », puis « Lire le guide des échanges ». Déplier une question avec Entrée. Revenir avec le bouton précédent du navigateur et vérifier le lien actif.
4. Saisir `/adresse/inconnue` après le port et suivre « Retour à l’accueil ».

Avant de réinstaller avec `npm.cmd ci` sous Windows, arrêter le serveur de développement pour libérer le fichier exécutable d’esbuild.

## Compiler et tester

Depuis `frontend/`, avec les dépendances installées, exécuter chaque commande après réussite de la précédente.

| Commande PowerShell | Objectif |
|---|---|
| `npm.cmd run build -- --configuration development` | Compiler avec les paramètres locaux et les cartes de sources |
| `npm.cmd run build` | Produire la version optimisée sous `dist/frontend/browser/` |
| `npm.cmd run test:ci` | Exécuter Vitest sans surveillance et contrôler le seuil de 80 % des lignes |
| `npm.cmd run test:e2e -- --workers=1` | Contrôler les routes, le clavier et l’accessibilité sur trois formats et enregistrer les captures |

Sous Windows, Playwright utilise Microsoft Edge installé. Sous Linux, installer Chromium depuis le dossier frontend avec `npx playwright install --with-deps chromium --only-shell`. Les tests lancent leur propre serveur Angular en configuration de production sur 127.0.0.1:4329 puis l’arrêtent. Ce port doit être libre.

Les résultats locaux sont dans `coverage/` et `test-results/`. Les captures sélectionnées et le relevé de recette figurent dans [les preuves CESI](../docs/preuves/04/30/README.md). La CI conserve les fichiers générés dans l’artefact frontend-reports.

Les illustrations SVG sont propres au projet. La police Fraunces est distribuée localement via @fontsource/fraunces sous licence SIL Open Font License. Aucun appel à un service de polices externe n’est requis.
