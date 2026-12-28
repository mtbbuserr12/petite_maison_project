# Interface Angular • La Petite Maison de l’Épouvante

La [fiche #29](../docs/parties/04-interface.md) explique l’organisation. Le premier écran fonctionne seul, sans connexion ni accès aux annonces.

## Démarrer depuis un clone

Installer Node.js 24.22.3 avec npm. Depuis la racine dans PowerShell, utiliser le verrou du dépôt puis démarrer le serveur de développement.

~~~powershell
Set-Location frontend
npm.cmd ci
npm.cmd start
~~~

Ouvrir [localhost:4200](http://localhost:4200/). Le titre de l’onglet se termine par « · Local » en développement. Vérifier la présence du titre principal et de l’illustration. Arrêter le serveur avec Ctrl+C dans le terminal qui l’a lancé.

## Compiler et tester

Depuis `frontend/`, avec les dépendances installées, exécuter chaque commande après réussite de la précédente.

| Commande PowerShell | Objectif |
|---|---|
| `npm.cmd run build -- --configuration development` | Compiler avec les paramètres locaux et les cartes de sources |
| `npm.cmd run build` | Produire la version optimisée sous `dist/frontend/browser/` |
| `npm.cmd run test:ci` | Exécuter Vitest sans surveillance et contrôler le seuil de 80 % des lignes |
| `npm.cmd run test:e2e -- --workers=1` | Contrôler l’accueil dans un navigateur et enregistrer les captures |

Sous Windows, Playwright utilise Microsoft Edge installé. Sous Linux, installer Chromium depuis le dossier frontend avec `npx playwright install --with-deps chromium --only-shell`. Les tests lancent leur propre serveur Angular en configuration de production sur 127.0.0.1:4329 puis l’arrêtent. Ce port doit être libre.

Les résultats locaux sont dans `coverage/` et `test-results/`. Les captures sélectionnées et le relevé de recette figurent dans [les preuves CESI](../docs/preuves/04/29/README.md). La CI conserve les fichiers générés dans l’artefact frontend-reports.

Les illustrations SVG sont propres au projet. La police Fraunces est distribuée localement via @fontsource/fraunces sous licence SIL Open Font License. Aucun appel à un service de polices externe n’est requis.
