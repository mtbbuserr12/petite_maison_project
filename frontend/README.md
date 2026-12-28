# Interface Angular • La Petite Maison de l’Épouvante

La [fiche des Issues #29 à #31](../docs/parties/04-interface.md) explique l’organisation. Le site se visite sans connexion. La page Annonces affiche les publications du Community Service. La [recette #32](../docs/preuves/04/32/README.md) explique la pagination et le détail.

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

## Connexion et rôles de la #31

Le serveur de développement standard attend le realm `pme` sur 18081. Le client public est inclus dans `infra/keycloak/realm-pme.json` pour une installation neuve. Pour un realm existant, le redémarrage ne réimporte pas le fichier. Depuis la racine, `node scripts/setup-auth.cjs` extrait uniquement le client public vers `.local/pme-angular.json`. Un administrateur peut l’importer dans le realm pme, vérifier les origines, activer le français et attribuer les rôles aux comptes de démonstration. Ne pas supprimer le volume.

### Recette isolée, sans modifier le realm existant

Avec Docker démarré, Node 24 et les dépendances installées, arrêter d’abord le serveur Angular sur 4200. Depuis la racine, dans PowerShell, lancer le fournisseur d’identité de recette puis l’interface.

~~~powershell
node scripts/auth-recipe.cjs
Set-Location frontend
npm.cmd start -- --configuration recette --host 127.0.0.1
~~~

1. Ouvrir [l’accueil local](http://127.0.0.1:4200/) puis **Connexion**. Sur téléphone, ouvrir le menu.
2. Sur le formulaire Keycloak local du port 18082, utiliser le compte fictif `pme-demo-membre` ou `pme-demo-moderateur`. Le script génère les mots de passe dans `.local/auth-recette/`, un fichier par identifiant avec extension `.txt`. Les consulter uniquement en privé. Le dossier contient aussi le fichier d’import confidentiel.
3. Vérifier le rôle sur **Ma session**. Recharger la page, puis choisir **Se déconnecter**. En accès direct, `/session` doit alors ramener à l’accueil.
4. Dans un second terminal à la racine, `node frontend/recette/session.cjs` rejoue les parcours avec Edge et teste le Community Service en lecture sur 18083. Ce contrôle exige la base annonces démarrée et le JAR de la [partie 03](../backend/community-service/README.md). Le processus Spring de recette s’arrête en fin de test.
5. Pour arrêter la démonstration, utiliser Ctrl+C dans le terminal Angular puis `docker stop pme-auth-recette`. Ce conteneur temporaire est supprimé à son arrêt. Les fichiers de recette locaux sont conservés.

Le mode recette utilise HTTP exclusivement en boucle locale. Le proxy attend l’API sur 18083 dans ce mode. HTTPS est prévu en #35. [Résultats et captures](../docs/preuves/04/31/README.md).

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

## Publier avec un compte membre (#33)

Dans « Ma session » ou « Annonces », choisir « Publier une annonce ». Sélectionner Don ou Échange, indiquer un titre non vide et, si nécessaire, une description. Un message confirme la création et donne accès à la fiche. Le profil modérateur seul ne peut pas publier. Pour tester avec le proxy de recette, démarrer Spring depuis la racine dans un terminal dédié.

~~~powershell
$env:COMMUNITY_ISSUER = 'http://127.0.0.1:18082/realms/pme'
node -e "require('./scripts/community.cjs').start(18083).stdout.pipe(process.stdout)"
~~~

Arrêter ce processus avant le scénario automatisé, qui utilise lui-même 18083. Le script de test crée une annonce fictive et la retire à la fin de la vérification.

## Mes annonces (#34)

Choisir « Mes annonces » depuis la liste ou la session. Le serveur identifie le membre à partir du jeton. L’historique conserve les annonces retirées et masquées. Sur une publication active, choisir « Modifier » puis « Enregistrer ». « Retirer » ouvre une boîte de confirmation. Échap ou Annuler laisse la publication en ligne.

La recette automatisée ajoute `pme-demo-autre`, un deuxième membre fictif. Si l’instance temporaire de la #31 tourne encore avec deux comptes, arrêter uniquement `pme-auth-recette` puis relancer `node scripts/auth-recipe.cjs` depuis la racine. Le scénario vérifie les refus du serveur pour l’autre membre et les succès du propriétaire sur la seule annonce du test.
