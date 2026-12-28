# Partie 03 • Traçabilité de la reprise du 27 décembre 2026

[Sommaire](../../SOMMAIRE.md) · [Détail des fichiers par Issue](../../parties/03-community.md) · [Résultats de la recette initiale](bilan.md)

## Historique reconstitué

La branche main est restée sur [23a4336](https://github.com/mtbbuserr12/petite_maison_project/commit/23a4336823d7aa71c2d86257908cc62b6ebcd7a6). Avant toute modification de référence, les neuf états intermédiaires et les 71 fichiers de la version finale ont été sauvegardés dans un répertoire ignoré, puis comparés par SHA-256. La reconstruction dans un second répertoire de travail Git a préservé les fichiers ouverts dans le dossier principal.

| Issue | Branche | Commit | PR | Tests Java locaux | CI |
|---|---|---|---|---:|---|
| [#19](https://github.com/mtbbuserr12/petite_maison_project/issues/19) | `feature/19-init-community-service` | [7676d38](https://github.com/mtbbuserr12/petite_maison_project/commit/7676d38f32550829c4002ed37b79e6970124080c) | [#59](https://github.com/mtbbuserr12/petite_maison_project/pull/59) | 1 | [Réussi](https://github.com/mtbbuserr12/petite_maison_project/actions/runs/52177835927/job/161348027827) |
| [#20](https://github.com/mtbbuserr12/petite_maison_project/issues/20) | `feature/20-listing-domain` | [7356234](https://github.com/mtbbuserr12/petite_maison_project/commit/7356234328c06c9b6495e5e6b4af285260214c6c) | [#60](https://github.com/mtbbuserr12/petite_maison_project/pull/60) | 10 | [Réussi](https://github.com/mtbbuserr12/petite_maison_project/actions/runs/52177835927/job/161348027895) |
| [#21](https://github.com/mtbbuserr12/petite_maison_project/issues/21) | `feature/21-postgres-compose` | [a85afa3](https://github.com/mtbbuserr12/petite_maison_project/commit/a85afa30d713c0885fb4c20f59b2fbc6c88d3632) | [#61](https://github.com/mtbbuserr12/petite_maison_project/pull/61) | 10 | [Réussi](https://github.com/mtbbuserr12/petite_maison_project/actions/runs/52177835927/job/161348028196) |
| [#22](https://github.com/mtbbuserr12/petite_maison_project/issues/22) | `feature/22-flyway-migrations` | [670b0f6](https://github.com/mtbbuserr12/petite_maison_project/commit/670b0f68ef5593e3811fbe53efba0f32a1af6379) | [#62](https://github.com/mtbbuserr12/petite_maison_project/pull/62) | 12 | [Réussi](https://github.com/mtbbuserr12/petite_maison_project/actions/runs/52177835927/job/161348027837) |
| [#23](https://github.com/mtbbuserr12/petite_maison_project/issues/23) | `feature/23-listing-persistence` | [09d971b](https://github.com/mtbbuserr12/petite_maison_project/commit/09d971b4bfc1ca9fced02aab96b1475e3254b193) | [#63](https://github.com/mtbbuserr12/petite_maison_project/pull/63) | 13 | [Réussi](https://github.com/mtbbuserr12/petite_maison_project/actions/runs/52177835927/job/161348028053) |
| [#24](https://github.com/mtbbuserr12/petite_maison_project/issues/24) | `feature/24-keycloak-security` | [29461bb](https://github.com/mtbbuserr12/petite_maison_project/commit/29461bbe22687ff35c99a5d319875155466434cb) | [#64](https://github.com/mtbbuserr12/petite_maison_project/pull/64) | 15 | [Réussi](https://github.com/mtbbuserr12/petite_maison_project/actions/runs/52177835927/job/161348027877) |
| [#25](https://github.com/mtbbuserr12/petite_maison_project/issues/25) | `feature/25-listing-rest-api` | [d64dc54](https://github.com/mtbbuserr12/petite_maison_project/commit/d64dc54cc5dd3b507ae2a155b6c950adf4714961) | [#65](https://github.com/mtbbuserr12/petite_maison_project/pull/65) | 16 | [Réussi](https://github.com/mtbbuserr12/petite_maison_project/actions/runs/52177835927/job/161348027738) |
| [#26](https://github.com/mtbbuserr12/petite_maison_project/issues/26) | `feature/26-integration-api-tests` | [df39a5c](https://github.com/mtbbuserr12/petite_maison_project/commit/df39a5c65cbad864b0073f20a533248171d1dd28) | [#66](https://github.com/mtbbuserr12/petite_maison_project/pull/66) | 21 | [Réussi](https://github.com/mtbbuserr12/petite_maison_project/actions/runs/52177835927/job/161348027521) |
| [#27](https://github.com/mtbbuserr12/petite_maison_project/issues/27) | `feature/27-community-ci` | [11b5119](https://github.com/mtbbuserr12/petite_maison_project/commit/11b5119aa03f6dee4010479e6e3bb1131b4e631b) | [#67](https://github.com/mtbbuserr12/petite_maison_project/pull/67) | 21 | [Réussi](https://github.com/mtbbuserr12/petite_maison_project/actions/runs/52177835927/job/161348027951) |
| [#28](https://github.com/mtbbuserr12/petite_maison_project/issues/28) | `feature/28-validate-community` | [060be0b](https://github.com/mtbbuserr12/petite_maison_project/commit/060be0b) | [#68](https://github.com/mtbbuserr12/petite_maison_project/pull/68) | 21 | [Actions](https://github.com/mtbbuserr12/petite_maison_project/actions?query=branch%3Afeature%2F28-validate-community) |

Ne pas additionner les tests des lignes successives, car chaque suite inclut les acquis précédents.

## Choix de répartition et contrôles

- #19 • Le Wrapper Unix est exécutable. Le projet reste compilable sous Windows avec mvnw.cmd.
- #20 et #26 • La validation du caractère nul appartient au domaine. Les tests de rejet, de pagination et de visibilité appartiennent à la suite HTTP. Ces dernières corrections ont été réparties avant la création des commits.
- #24 • Les références aux deux paramètres d’administration présentes dans le Compose final ont été rattachées à Keycloak. Le modèle d’environnement est complété sans aucune valeur réelle.
- #27 • Le workflow n’existait pas aux étapes #19 à #26. Sur la branche de reprise, huit tâches vérifient leurs SHA exacts, chacune avec son artefact. Ces contrôles se trouvent dans [l’exécution de reprise](https://github.com/mtbbuserr12/petite_maison_project/actions/runs/52177835927). La [vérification distincte de la PR #67](https://github.com/mtbbuserr12/petite_maison_project/actions/runs/52177835933) a également réussi.
- #28 • Déjà utilisé par un processus Java, le JAR local a bloqué le nettoyage Maven. Le code a été copié et vérifié par empreintes dans un dossier isolé. Le lancement temporaire a utilisé ce nouveau JAR et les services existants. Les 21 tests Java, les 11 requêtes et les 12 assertions Bruno ont réussi. L’API a retrouvé l’annonce après relance. Aucun service existant n’a été arrêté.

## Reproduire les vérifications

Depuis la racine dans PowerShell, lire l’historique, comparer deux tâches consécutives et contrôler les rapports distants. La première commande montre les versions disponibles localement. Les deux commandes gh nécessitent une session autorisée.

~~~powershell
git log --oneline 23a4336..feature/28-validate-community
git diff --stat feature/25-listing-rest-api..feature/26-integration-api-tests
gh run view 52177835927
gh pr checks 67
~~~

Pour chaque version, vérifier la branche et le périmètre avec `git status --short --branch`, `git diff --cached --stat` et `git diff --cached --check`. Dans `backend/community-service/`, lancer `.\mvnw.cmd -B -ntp -itr clean verify` après arrêt du JAR concerné ou dans un répertoire de travail distinct. Les [instructions de recette](../../../backend/community-service/README.md) détaillent Compose et Bruno.

## Ordre de revue et de fusion prévu le 27 décembre

Chaque PR contient un seul commit de la tâche et cible la branche précédente, sauf la première qui cible main. Cette exception de reprise isole les différences et ne vaut pas autorisation de fusion.

1. Revoir la #59 et les preuves de la #19. Vérifier la validation des dépendances encore ouvertes, notamment #15 et #18.
2. Après autorisation explicite, intégrer la PR vers main avec un commit de fusion qui conserve les SHA. Éviter le squash et le rebase sur cette série.
3. Vérifier la clôture de la bonne Issue et le statut Done après intégration. Recibler la PR suivante vers main si nécessaire pour rendre le mot-clé Closes effectif. Recontrôler le contenu, le SHA et les résultats applicables avant chaque fusion. Une modification du code impose de retester la révision.
4. Après la validation de la série, actualiser main localement en avance rapide. La #29 démarre alors selon [la procédure par Issue](../../../AGENTS.md).

## Clôture vérifiée avant la #29 le 28 décembre 2026

Après validation de l’utilisatrice, chaque PR a été intégrée vers main dans l’ordre prévu. Pour chaque fusion, l’arbre de départ correspondait au parent du commit testé et l’arbre final à son contenu. Les dix Issues ont été vérifiées en CLOSED et Done.

| PR | #59 | #60 | #61 | #62 | #63 | #64 | #65 | #66 | #67 | #68 |
|---|---|---|---|---|---|---|---|---|---|---|
| Fusion | def0f2b | c8fe922 | 11a7efd | 7630e69 | 36376d9 | 76dad5d | 7f3144a | d318ca1 | 17e02a2 | b4e235d |

La [CI de main](https://github.com/mtbbuserr12/petite_maison_project/actions/runs/52273783543) a réussi. Le poste a été synchronisé en avance rapide. Les branches ont été conservées.
