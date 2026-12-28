# Issue #29 • Recette de l’initialisation Angular

Le 28 décembre 2026, sur la branche `feature/29-init-angular` issue de [b4e235d](https://github.com/mtbbuserr12/petite_maison_project/commit/b4e235d). [Fiche de réalisation](../../../parties/04-interface.md) · [Commandes reproductibles](../../../../frontend/README.md).

[Commit 2403010](https://github.com/mtbbuserr12/petite_maison_project/commit/2403010) · [PR #69](https://github.com/mtbbuserr12/petite_maison_project/pull/69) · [CI de la PR](https://github.com/mtbbuserr12/petite_maison_project/actions/runs/52275928671)

Les tâches Interface Angular et verify ont réussi sur le [push](https://github.com/mtbbuserr12/petite_maison_project/actions/runs/52275917971) et la PR du commit applicatif. Les artefacts frontend-reports et community-reports contiennent respectivement les résultats Angular et Java. La tâche de reprise historique est réservée à la #27.

Le serveur de développement a également répondu 200 sur 127.0.0.1:4200. Edge a confirmé le titre « La Petite Maison de l’Épouvante · Local ». Les captures ci-dessous concernent la configuration de production.

## Critères d’acceptation vérifiés localement

| Vérification | Résultat observé |
|---|---|
| Installation propre | npm ci a installé les dépendances verrouillées. Node 24.22.3 et npm 11.19.1. |
| Compilation | Développement et production réussis. Total initial JS et CSS de production de 195,93 ko avant transfert, hors images et polices. |
| Composants et routage | Vitest 5.1.2, deux tests réussis. Le routeur affiche un seul h1 dans main, le titre de l’onglet correspond à la configuration. |
| Couverture V8 | 13 lignes sur 13 dans six fichiers mesurés, seuil de 80 % respecté. Il s’agit du petit périmètre initial. |
| Accès navigateur | Edge piloté par Playwright 1.66.1, trois formats, trois tests réussis. GET / renvoie 200, page en français, titre et texte visibles. |
| Contrôles d’accessibilité | Aucun débordement horizontal et aucune violation signalée par axe sur les trois formats. Ces contrôles ne constituent pas une certification RGAA. |
| Configuration de CI | Workflow contrôlé localement avec actionlint. La CI construit Angular et rejoue les contrôles avec Chromium. |

## Captures réelles de la configuration de production

[Ordinateur, 1440 × 900](desktop.png) · [Tablette, 768 × 1024](tablet.png) · [Téléphone, 390 × 844](mobile.png)

![Écran d’accueil sur ordinateur](desktop.png)

## Écarts et limites

L’accès aux sources était refusé lors du premier lancement de Vitest dans le bac à sable. Le même test a réussi dans PowerShell sur le poste. Après examen des premières captures, la position de l’illustration a été ajustée sur petit écran. Installation propre, compilations et tests ont été rejoués.

Les avertissements npm concernant les scripts de dépendances et dts-resolver n’ont pas empêché les builds. Les tests de la #29 n’exercent encore aucun formulaire, contrôle de propriété, jeton ou appel HTTP métier. Les captures n’affichent aucune donnée personnelle.
