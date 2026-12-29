# #44 • Reprise après perte de confirmation

[Issue #44](https://github.com/mtbbuserr12/petite_maison_project/issues/44) · [Commit 4bcd85c](https://github.com/mtbbuserr12/petite_maison_project/commit/4bcd85c) · [Partie 05](../../../parties/05-moderation.md) · [Démarrage](../../../../backend/moderation-service/README.md)

29/12/2026 • Branche `feature/44-decision-retry` depuis `124406f`.

Une absence de réponse ne vaut pas confirmation. Le dossier garde le statut HIDE_FAILED et la décision initiale. La nouvelle tentative du même modérateur utilise sa référence stable.

## Fichiers et responsabilités

`application/ReportService.java` enregistre le résultat sans rouvrir un dossier confirmé. `web/ReportController.java` transmet l’échec 503. `ReportApiIT.java` simule une réponse perdue après écriture. `frontend/recette/reports.cjs` suspend et réactive le seul conteneur de recette Annonces.

## Reproduire

Depuis la racine, dans le terminal HTTPS, lancer `node frontend/recette/reports.cjs --incident`. Cette commande est réservée au projet local pme-moderation. Vérifier la reprise avec `docker ps`.



[PR #84 et contrôles](https://github.com/mtbbuserr12/petite_maison_project/pull/84) · [Issue précédente intégrée en 124406f](https://github.com/mtbbuserr12/petite_maison_project/commit/124406f)

## Résultats

23 tests réussis, 182 lignes couvertes sur 186. Suspension réelle, 503 en 5 067 ms et échec relu. Après reprise, 200 puis détail 404. Les cinq conteneurs fonctionnent à nouveau.

La relance est explicite et réservée au modérateur initial. La simulation d’une réponse perdue confirme une seule décision et un seul effet malgré deux tentatives.

## Suite

Après fusion, rendre le signalement et la modération accessibles dans Angular en #45.
