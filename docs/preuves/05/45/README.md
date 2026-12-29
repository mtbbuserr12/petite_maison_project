# #45 • Signalement et file de modération dans Angular

[Issue #45](https://github.com/mtbbuserr12/petite_maison_project/issues/45) · [Commit e5bdbc9](https://github.com/mtbbuserr12/petite_maison_project/commit/e5bdbc9) · [Partie 05](../../../parties/05-moderation.md) · [Démarrage](../../../../backend/moderation-service/README.md)

29/12/2026 • Branche `feature/45-moderation-ui` depuis `635bb94`.

Un membre signale une annonce depuis son détail. Un modérateur accède à une file paginée depuis Ma session, consulte l’annonce, classe le signalement ou confirme le masquage au clavier. Un échec de confirmation permet de relancer la décision.

## Fichiers et responsabilités

Sous `frontend/src/app/`, `reports/` contient le formulaire, la file, les styles et le client HTTP. `pages/listings/` et `pages/session-page/` exposent les accès par profil. `app.routes.ts` protège la route. `auth/` limite les destinations du jeton, restaure le détail après retour SSO et teste les rôles et les erreurs. `frontend/proxy.conf.json` relaie les appels. `frontend/recette/moderation.cjs` réutilise les profils isolés de `reports.cjs`.

## Reproduire

Dans frontend/, exécuter `npm.cmd run build`, `npm.cmd run test:ci` puis `npm.cmd run test:e2e -- --workers=2`. Depuis la racine, suivre le démarrage HTTPS du README Angular, puis lancer `node frontend/recette/moderation.cjs` dans le terminal configuré pour le certificat.

[Formulaire mobile](report.png) · [File](queue.png) · [Confirmation](hide.png)

[PR #85 et contrôles](https://github.com/mtbbuserr12/petite_maison_project/pull/85) · [Issue précédente intégrée en 635bb94](https://github.com/mtbbuserr12/petite_maison_project/commit/635bb94)

## Résultats

Compilation réussie, 63 tests Angular, 91,90 % des lignes et 30 tests Playwright réussis. En HTTPS, motif vide refusé, dépôt 201, classement suivi de 200, annulation au clavier puis masquage confirmé et lecture 404. Aucune violation axe détectée sur le formulaire mobile, la file et le dialogue sur tablette.

Après un premier échec de lecture de la file, la recette attend explicitement la réponse HTTP et le motif. La suite tablette a été rejouée sans compilation simultanée. Ces contrôles ciblés ne constituent pas un audit complet d’accessibilité.

## Suite

Après intégration, vérifier les quatre parcours et la persistance après redémarrage en #46.
