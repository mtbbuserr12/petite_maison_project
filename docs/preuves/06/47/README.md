# #47 • Tests automatisés des huit parcours et rapports CI

[Issue #47](https://github.com/mtbbuserr12/petite_maison_project/issues/47) · [Commit 989e738](https://github.com/mtbbuserr12/petite_maison_project/commit/989e738) · [Partie 06](../../../parties/06-deploiement.md) · [Plan](../../../07-PLAN.md)

29/12/2026 • Branche `feature/47-automated-test-strategy` depuis `5fb3d0b`.

Relier les huit parcours aux tests exécutés et rendre les résultats consultables. Les nouveaux cas vérifient le retrait définitif, la perte du rôle membre et le refus de reprise par un autre modérateur.

## Fichiers et responsabilités

`ListingApiIT.java` et `ReportApiIT.java` dans les suites d’intégration des deux services testent les droits et l’état persistant. `frontend/e2e/listings.spec.ts` vérifie l’absence d’actions privées sur une fiche publique. `frontend/angular.json` et `frontend/playwright.config.ts` produisent deux rapports JUnit distincts. `frontend/.gitignore` exclut les sorties locales. `.github/workflows/ci.yml` vérifie et archive les rapports.

## Reproduire

Avec Docker disponible, lancer `./mvnw.cmd -B -ntp -itr clean verify` depuis chaque dossier de service. Si le JAR Community est verrouillé sous Windows, utiliser la compilation isolée `node scripts/build-https.cjs` depuis la racine après arrêt des applications de recette. Depuis frontend/, lancer `npm.cmd ci`, `npm.cmd run build`, `npm.cmd run test:ci` et `npm.cmd run test:e2e -- --workers=2`. Depuis la racine, suivre le démarrage HTTPS de frontend/README.md, puis exécuter les scripts reports.cjs, moderation.cjs et session.cjs --https dans frontend/recette/ avec Node.

## Correspondance entre critères métier et contrôles

| US | Contrôle en CI | Contrôle sur la recette HTTPS |
|---|---|---|
| US01 • Consultation | ListingApiIT.paginatesPublicResults et listings.spec.ts | Catalogue et détail comme visiteur |
| US02 • Session | ListingApiIT.rejectsUntrustedCredentials et session.spec.ts | Connexion Keycloak, renouvellement et déconnexion |
| US03 • Publication | ListingApiIT.rejectsInvalidInputsWithoutWriting et ownerCanEditAndWithdraw | Titre blanc refusé puis publication et lecture |
| US04 • Propriété | ownerCanEditAndWithdraw et onlyMembersCanWriteAndWithdrawalIsFinal | Autre membre refusé, modification du propriétaire, retrait et détail à 404 |
| US05 • Signalement | ReportApiIT.storesReporterFromTokenAndRejectsDuplicate et refusesInvalidReportsWithoutWriting | Motif, accusé de réception et conflit de doublon |
| US06 • File | ReportApiIT.restrictsModerationToModerator et garde Angular | Accès du modérateur et refus du membre |
| US07 • Décision | listsAndDismissesWithoutDisclosingUsers et retriesAfterLostResponseWithOnePersistedDecision | Classement, panne contrôlée et relance du masquage |
| US08 • Visibilité | ListingApiIT.hiddenListingCannotBeReadOrRepublished | Détail masqué à 404, annonce témoin à 200, relecture après redémarrage |

## Lire les preuves

Sur la PR, ouvrir le contrôle « Validation du projet » associé à la révision testée. Les rapports de la branche et de la PR sont distincts. Dans la rubrique des artefacts, télécharger les trois archives du même lancement.

- `community-reports` et `moderation-reports` contiennent les bilans Surefire pour les tests unitaires, Failsafe pour les intégrations et JaCoCo pour les lignes couvertes. Le XML brut Maven contient des propriétés du poste et reste local.
- `frontend-reports` contient les résultats JUnit de Vitest et Playwright, la couverture V8 et les captures de navigateur. Les deux fichiers XML sont exigés par le workflow. Les trois tailles d’écran font partie du total Playwright.
- Les tests Java utilisent PostgreSQL jetable. Les tests navigateur en CI simulent certaines réponses. Le parcours à trois profils sur Keycloak, Nginx et les deux API se rejoue séparément avec les [commandes de la #46](../../05/46/README.md). La variante avec incident est réservée à la recette Docker isolée.

Les rapports de couverture indiquent la proportion de lignes exécutées sur l’ensemble de chaque composant. La mesure du nouveau code Java relève de la #48. Si un test échoue, reproduire sa suite sur la même révision, corriger la cause et relancer tous les contrôles avant fusion.

[PR #87 et contrôles](https://github.com/mtbbuserr12/petite_maison_project/pull/87) · [Issue précédente intégrée en 5fb3d0b](https://github.com/mtbbuserr12/petite_maison_project/commit/5fb3d0b)

## Résultats

142 tests réussis, dont 23 par API, 63 tests Angular et 33 tests Playwright. Couverture des lignes de 97,90 % pour Community, 97,85 % pour Modération et 91,90 % pour Angular. Les rapports XML comptent 63 et 33 tests. Les trois recettes HTTPS ont réussi.

La CI exécute les tests unitaires, les intégrations PostgreSQL et les parcours navigateur isolés. Les scénarios réels avec Keycloak sont locaux. La panne et le redémarrage restent documentés en #46.

## Suite

Après validation de la #47, évaluer la couverture et la maintenabilité du nouveau code Java en #48.
