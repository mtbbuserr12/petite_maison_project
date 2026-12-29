# Projet individuel CESI · La Petite Maison de l’Épouvante

Communique en français, avec des étapes courtes et vérifiables. Lis d’abord `docs/01-CONTEXTE.md` et `docs/02-SUIVI.md`. Respecte la dernière étape demandée. Utilise PowerShell dans VS Code sur Windows. Précise le dossier et l’objectif de chaque commande importante.

## Façon de travailler

- Fais toi-même les contrôles et les modifications locales demandées. Explique les résultats simplement. Avant chaque changement, examine `git status --short --branch` et préserve le travail existant.
- Un seul dépôt et deux microservices Spring Boot. Angular, Nginx, Keycloak, PostgreSQL avec bases séparées. Pas de passerelle Java supplémentaire. Les deux vues dans `docs/PME-Microservices.drawio` font référence.
- Favorise DRY et SOLID. Chaque règle métier a un seul propriétaire. Le contrôleur traduit HTTP, l’application coordonne et le domaine protège les règles. Ajoute une abstraction seulement si elle isole une réelle dépendance.
- Travaille sur une fonctionnalité à la fois avec ses tests et sa documentation. Renseigne le suivi, les écarts et la prochaine action avec des observations réelles. En cas d’échec, garde la tâche ouverte et note le test à rejouer.
- Données fictives uniquement. Ne lis ni n’affiche les secrets. Ne copie pas de jeton ou de chemin personnel dans les rapports. Pour les Issues du projet, le commit sur branche dédiée, le push de cette branche et la création de la PR sont autorisés selon la procédure ci-dessous. Aucun changement de visibilité, suppression ou autre publication sans demande explicite. Laisse la personne effectuer toute connexion interactive.

## Cycle Git obligatoire à partir de la partie 04

1. Vérifier la validation, la fusion et la clôture de la tâche précédente. Partir d’un répertoire propre, actualiser main avec git pull --ff-only et lire l’Issue, les critères et les dépendances via gh.
2. Créer une branche feature/NUMERO-description depuis main, passer l’Issue en In Progress et limiter les changements à cette tâche. Aucun commit sur main.
3. Développer, tester et documenter en français. Revoir les fichiers, les différences et les secrets. Corriger les échecs et conserver les résultats. Ne pas accumuler plusieurs Issues dans le répertoire de travail.
4. Commiter avec le numéro de l’Issue, publier la branche, créer la PR vers main avec Closes #NUMERO puis passer en Testing. Relier les commandes et les preuves au commit testé dans la PR et le suivi.
5. Contrôler GitHub Actions sur le dernier commit et présenter le bilan. Attendre la validation explicite de l’utilisatrice avant chaque fusion. Après fusion, vérifier main, la clôture et le passage en Done. Commencer seulement ensuite la tâche suivante.

## Partie 04 • contrôles de l’interface

Depuis frontend/, utiliser npm.cmd ci, npm.cmd run build, npm.cmd run test:ci puis npm.cmd run test:e2e. Le serveur des tests écoute sur 127.0.0.1:4329. Garder les tests des fonctionnalités précédentes. Consigner les résultats et les captures vérifiées dans docs/preuves/04/NUMERO/. Vérifier les deux tâches GitHub Actions, Java et Angular, avant la demande de validation. Les contrôles d’accès restent sous la responsabilité du serveur.

## Étape 1 sur le PC

1. Vérifie le dossier et les scripts avant de les lancer. Depuis la racine, exécute `node .\scripts\diagnostic.cjs`. Ce contrôle ne dépend d’aucun paquet npm. Une sortie 1 indique un contrôle à reprendre. Vérifie les outils manquants et distingue un PATH obsolète d’une installation absente.
2. Si le diagnostic confirme l’origine Git attendue, teste la lecture avec `git ls-remote origin HEAD`. Vérifie `$LASTEXITCODE` immédiatement. Un code 0 sans ligne peut correspondre à un dépôt vide. Ne publie rien. En cas de limitation réseau ou d’accès du bac à sable, signale le contrôle bloqué sans conclure que GitHub ou Docker est en panne.
3. Vérifie la version de Windows. Si Docker est inaccessible, distingue moteur arrêté, WSL absent et système incompatible. Ne change ni la politique d’exécution, ni le pare-feu, ni Windows ou le BIOS. Ne redémarre pas le PC. Si une validation Windows est requise, indique le geste précis.
4. Si cette conversation se tient dans l’extension locale et que tu as pu agir dans le dossier, documente cette preuve. La seule présence de l’extension ne prouve pas une connexion. Renseigne `docs/02-SUIVI.md` puis vérifie la modification. N’annonce aucun test non exécuté. Arrête-toi avant la réalisation du bac à sable.

Les étapes suivantes seront déclenchées par la demande de l’utilisatrice. Ne génère pas d’application complète par anticipation.

Pour la navigation, maintenir ensemble les entrées du menu et les routes publiques dans frontend/src/app/app.routes.ts. Rejouer le parcours au clavier sur ordinateur, tablette et téléphone. Vérifier la page active, le retour du focus, le repli sur page inconnue et les captures avant de les archiver.

Pour la #31, distinguer le realm du projet (18081) et la recette isolée (18082). Les commandes et prérequis sont dans frontend/README.md. Les fichiers de .local/auth-recette/ sont confidentiels, y compris le JSON d’import. Sélectionner uniquement les captures vérifiées. Tester les opérations privées du contrat et garder les lectures publiques sans jeton.

Pour la recette HTTPS de la partie 04, utiliser le projet isolé pme-https et suivre frontend/README.md. Ne pas modifier le magasin de certificats Windows. Ne jamais publier .local/https/, ses clés, ses imports ou les identifiants fictifs. Vérifier le routage, les origines et les droits en plus des tests Angular.

## Partie 05 • Modération

Dès la #42, la recette courante utilise pme-moderation avec les commandes de frontend/README.md. Les volumes pme-https de la partie 04 restent séparés. Depuis backend/moderation-service/, vérifier avec .\mvnw.cmd -B -ntp -itr clean verify. Depuis la racine, rejouer la recette des deux services avec node frontend/recette/reports.cjs. Vérifier les trois contrôles de CI avant fusion.
