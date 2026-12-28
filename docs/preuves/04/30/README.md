# #30 • Navigation et interface responsive

28 décembre 2026 · [Issue #30](https://github.com/mtbbuserr12/petite_maison_project/issues/30) · [Fiche technique](../../../parties/04-interface.md) · [Recette manuelle](../../../../frontend/README.md)

La [PR #69](https://github.com/mtbbuserr12/petite_maison_project/pull/69) a clôturé la #29. La branche `feature/30-ui-navigation` part de [a32fefc](https://github.com/mtbbuserr12/petite_maison_project/commit/a32fefc), avec [CI de main réussie](https://github.com/mtbbuserr12/petite_maison_project/actions/runs/52277664260).

[Commit 0f60101](https://github.com/mtbbuserr12/petite_maison_project/commit/0f60101cb489049174fc9a3d646e0af9fb231cd5) · [PR #70](https://github.com/mtbbuserr12/petite_maison_project/pull/70) · [CI de la PR](https://github.com/mtbbuserr12/petite_maison_project/actions/runs/52279635145)

GitHub Actions a validé Angular sous Chromium et le Community Service avec PostgreSQL sur le [push initial](https://github.com/mtbbuserr12/petite_maison_project/actions/runs/52279623296) et la PR au commit 0f60101. Les deux exécutions ont produit les artefacts `community-reports` et `frontend-reports`.

## Captures Edge

| Fenêtre de test | Accueil | Autres vues |
|---|---|---|
| 1440 × 900 | [Navigation visible](desktop.png) | [Annonces](listings.png) |
| 768 × 1024 | [Menu replié](tablet.png) | [Menu ouvert](menu-tablet.png) |
| 390 × 844 | [Accueil](mobile.png) | [Menu et focus](menu.png) · [Guide déplié](guide.png) · [Adresse inconnue](not-found.png) |

Sur l’aperçu local, un contrôle complémentaire avec Edge a chargé les quatre routes sans débordement horizontal en 320 × 568, 844 × 390 et 1024 × 768. À 320 pixels, un clic sur « Annonces » dans le menu a affiché la bonne page et refermé le menu.

Les captures pleine page peuvent dépasser la hauteur de la fenêtre. Playwright les enregistre dans `frontend/test-results/` à chaque recette. Les fichiers ci-dessus sont une sélection des PNG originaux.

## Reproduire sous PowerShell

Depuis `frontend/`, arrêter le serveur de développement avant `npm.cmd ci`. L’exécutable esbuild était verrouillé lors de la première tentative de réinstallation. Vérifier la disponibilité du port 4329 pour Playwright.

| Commande | Résultat observé |
|---|---|
| `npm.cmd run build` | Production compilée, 250,55 ko de JS et CSS initiaux |
| `npm.cmd run test:ci` | 8/8 tests Vitest réussis. V8 mesure 102 lignes couvertes sur 103, soit 99,02 % pour un seuil de 80 %. 79 branches sur 80, 16 fonctions sur 20 |
| `npm.cmd run test:e2e -- --project=mobile --grep clavier --repeat-each=3 --workers=1` | 3/3 après correction de la synchronisation du test |
| `npm.cmd run test:e2e -- --workers=1` | 9/9 dans Edge. Trois scénarios sur trois formats. Aucun débordement horizontal ni violation signalée par axe sur les états contrôlés |

Le premier test de focus sous JSDOM masquait le bouton mobile. Le test unitaire le rend visible et Edge vérifie la vraie règle CSS. Lors du premier parcours Edge sur téléphone, Tab a quitté le menu après Espace. Le test attend désormais la visibilité du menu puis vérifie le focus sur Accueil avant de poursuivre.

L’écran Annonces décrit les dons et échanges. Il ne consulte pas encore l’API. « Page introuvable » est un affichage Angular pour une route inconnue. Les contrôles ne prouvent ni le statut HTTP du futur serveur Nginx ni une conformité intégrale aux règles d’accessibilité.

## Export du journal

À la racine, `node scripts/rapport.cjs --apercu` génère le PDF et vérifie la pagination. Les captures intégrées ont fait dépasser la limite de sortie de processus de Node (ENOBUFS). Le tampon est désormais dimensionné selon la taille du HTML. Le journal de 45 pages a été généré sans débordement.
