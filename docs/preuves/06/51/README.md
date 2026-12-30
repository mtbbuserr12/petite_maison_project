# #51 • Livraison privée en attente des trois paquets GHCR

[Issue #51](https://github.com/mtbbuserr12/petite_maison_project/issues/51) · [Commit 94cd31c](https://github.com/mtbbuserr12/petite_maison_project/commit/94cd31c) · [Partie 06](../../../parties/06-deploiement.md) · [Plan](../../../07-PLAN.md)

30/12/2026 • Branche `feature/51-delivery-ghcr` depuis `3e21385`.

La livraison reste suspendue à la demande de la responsable du projet. Les trois paquets GHCR doivent être privés et liés au dépôt avant tout nouvel envoi. La #51 reste ouverte et la partie 06 est partiellement réalisée.

## Fichiers et responsabilités

`.github/workflows/images.yml` coordonne les workflows de tests, de qualité et de sécurité déclarés réutilisables dans `ci.yml`, `quality.yml` et `security.yml`. `scripts/ghcr.cjs` vérifie la destination, les identifiants, les mesures et la révision. `scripts/ghcr.test.cjs` couvre les refus. La version corrigée est limitée au lancement manuel depuis main.

## Reproduire

À la racine, lancer `node --test scripts/ghcr.test.cjs scripts/check-delivery.test.cjs scripts/quality.test.cjs` puis `gh pr checks 91`. Consulter la fiche de la #51 avant toute reprise. Ne pas relancer les anciennes versions du workflow.

## Bilan intermédiaire de la partie 06

```mermaid
flowchart TD
  A["#47 · 142 tests du produit"] --> B["#48 · SonarQube et JaCoCo"]
  B --> C["#49 · Deux API et un site conteneurisés"]
  C --> D["#50 · Correctifs et contrôles Trivy"]
  D --> E{"#51 · Trois destinations privées vérifiées ?"}
  E -->|Non| F["Arrêt avant publication"]
  E -.->|Après validation| G["#52 à #58 · Travaux en attente"]
```

| Étape | Preuve | Résultat intégré à main |
|---|---|---|
| [#47](../47/README.md) | [PR #87](https://github.com/mtbbuserr12/petite_maison_project/pull/87) | 4718e99 · 46 tests Java, 63 Angular, 33 Playwright et recettes HTTPS |
| [#48](../48/README.md) | [PR #88](https://github.com/mtbbuserr12/petite_maison_project/pull/88) | c22f9e9 · Comparaison historique, 100 % et 88,9 % de lignes nouvelles couvertes, maintenabilité A |
| [#49](../49/README.md) | [PR #89](https://github.com/mtbbuserr12/petite_maison_project/pull/89) | e188eab · Trois images locales, reconstruction du contenu vérifiée |
| [#50](../50/README.md) | [PR #90](https://github.com/mtbbuserr12/petite_maison_project/pull/90) | 3e21385 · Cinq alertes critiques web corrigées, contrôle des sources et des trois images |

## Incident de confidentialité et correction

Le 30 décembre 2026 à 11 h 11 (Paris), le premier essai depuis le dépôt public a reçu un refus du registre après la création d’une version Community sans étiquette. L’API a confirmé la visibilité publique de ce paquet. La vérification du manifeste a montré la présence de couches applicatives. Les deux autres paquets n’ont pas été créés.

Le pipeline avait considéré une réponse 404 comme une autorisation de création. Le réglage privé par défaut décrit par GitHub ne constituait pas une preuve préalable de la visibilité effective. La cause exacte du comportement du registre reste indéterminée. Un contrôle après envoi intervient trop tard pour empêcher l’exposition initiale.

1. Suspension de la livraison et de la fusion. Les contrôles de tests, qualité et scans avaient réussi. Aucune alerte de secret détectée sur les trois images contrôlées. Une copie antérieure au retrait ne peut pas être exclue.
2. Vérification du nom, du dépôt, de l’identifiant du paquet et de son unique version. Après autorisation, retrait ciblé. L’API du compte renvoie 404, le paquet ne figure plus dans la liste et la lecture anonyme du manifeste est refusée.
3. Correction dans `94cd31c`. Suppression du déclenchement sur push. Le workflow manuel exige trois paquets préexistants, privés et liés au bon dépôt. Il refuse un état inconnu, une réponse 404, un changement d’identifiant ou un rapport ne correspondant pas à l’image.
4. Le test de non-régression couvre aussi le refus d’une cible publique, interne, anonyme ou liée à un autre dépôt. Les versions antérieures du workflow ne doivent pas être relancées.

[Exécution arrêtée](https://github.com/mtbbuserr12/petite_maison_project/actions/runs/52727411103) · [Correction](https://github.com/mtbbuserr12/petite_maison_project/commit/94cd31c) · [Documentation GitHub sur la visibilité](https://docs.github.com/en/packages/learn-github-packages/configuring-a-packages-access-control-and-visibility)

## Conditions de reprise décidées

Le registre du compte mtbbuserr12 doit contenir trois paquets conteneurs distincts, `pme-cesi-community`, `pme-cesi-moderation` et `pme-cesi-web`. Chaque paquet doit être privé, associé à `mtbbuserr12/petite_maison_project` et accessible en écriture au workflow. Vérifier les droits effectifs et les paramètres d’héritage. Ne pas créer de paquet par un envoi d’essai.

Avant de fusionner la PR, prévoir un essai contrôlé sur la branche après nouvelle validation, avec les mêmes contrôles et les trois destinations déjà vérifiées. La version courante bloque volontairement une livraison depuis une branche. Une CI verte ne suffit pas pour clôturer l’Issue. Il faut trois versions privées étiquetées avec la révision contrôlée et trois empreintes confirmées. La release finale de la #58 restera locale.

[Tests et compilation](https://github.com/mtbbuserr12/petite_maison_project/actions/runs/52730551889) · [Qualité](https://github.com/mtbbuserr12/petite_maison_project/actions/runs/52730551786) · [Scans](https://github.com/mtbbuserr12/petite_maison_project/actions/runs/52730551902)

[PR #91 et contrôles](https://github.com/mtbbuserr12/petite_maison_project/pull/91) · [Issue précédente intégrée en 3e21385](https://github.com/mtbbuserr12/petite_maison_project/commit/3e21385)

## Résultats

Treize tests locaux réussis. CI, SonarQube et Trivy réussis sur 94cd31c. Le premier envoi a créé un paquet Community public sans étiquette malgré le refus de GHCR. Retrait ciblé autorisé et vérifié par absence dans la liste, réponse 404 et accès anonyme refusé.

Aucune livraison privée validée. La création automatique des paquets est interdite. La PR #91 doit rester ouverte. Le déploiement, les mesures, l’audit et la soutenance restent à réaliser.

## Suite

Attendre trois paquets privés liés au dépôt et vérifier les droits avant de reprendre la #51. Conserver les #52 à #58 dans le backlog.
