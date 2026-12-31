# #51 • Livraison locale vérifiée dans Minikube

[Issue #51](https://github.com/mtbbuserr12/petite_maison_project/issues/51) · [PR #91 et contrôles](https://github.com/mtbbuserr12/petite_maison_project/pull/91) · [Code ff184c8](https://github.com/mtbbuserr12/petite_maison_project/commit/ff184c8) · [Partie 06](../../../parties/06-deploiement.md)

Le 31 décembre, les trois paquets sont inaccessibles (HTTP 404). Sur décision de la responsable, le critère de la #51 devient la livraison locale vérifiée. Le workflow ne dispose plus du droit de publier. Les images restent sur le poste et le nœud de démonstration.

## Reproduire sur le profil minikube à un nœud Linux amd64

Depuis la racine propre du dépôt avec Docker et Minikube démarrés, sélectionner le contexte minikube. Exécuter `node --test scripts/local-images.test.cjs scripts/check-delivery.test.cjs scripts/quality.test.cjs` puis `node scripts/local-images.cjs`. Lire les rapports filtrés et delivery.json sous `.local/checks/<commit>/`. Consulter `gh pr checks 91` pour le contrôle indépendant de la PR.

1. `.github/workflows/images.yml` regroupe tests, qualité et sécurité à la demande. Sur les PR, `security.yml` reconstruit les images et teste les règles de refus de `scripts/local-images.test.cjs`.
2. `scripts/local-images.cjs` exige une copie propre, construit avec le SHA Git complet et appelle `scripts/check-delivery.cjs` sur les sources et chaque image. Un secret, une alerte critique ou un résultat incohérent bloque le chargement.
3. Les archives Docker locales sont temporaires. Le script compare le nom versionné et l’empreinte de configuration de chaque archive à l’inventaire containerd par crictl. Après une interruption, relancer et exiger les trois correspondances.

## Résultats

13 tests réussis. Trivy ne relève aucun secret ni alerte critique ou élevée sur les sources et les trois images. Les trois empreintes de configuration concordent sur Minikube.

Révision `ff184c83625cf10d67058a950e664c3e5d2e3319`. Les deux empreintes SHA-256 répondent à deux questions différentes. Docker identifie ici le manifeste et containerd la configuration.

| Image | Docker | Configuration sur Minikube |
|---|---|---|
| community | `4b457d489db975b3a6b1027767be7638c0e7caa7b065e3a58c82659a9ea3929d` | `bfb27119214ce0c20d5f0e02a3e84265aed29880449ccf1e64c622a0284f40f2` |
| moderation | `cb4381338ac8a616a462a0df530c7fa8e90c5b1db963637c64f296f8484a40bf` | `6a5d117d8b9190fae0aa912d70360b3c39184ad9e9809b93a24750cf9bf7ac41` |
| web | `8af571c2df4987afcff76d5217376da2f78e7b024283166cfe2946615c5be6e3` | `eaf138e74eb7b1bf802677e467d80519243578b119991e1163bbdfb304c127ad` |

La première exécution en 5325914 a trouvé deux alertes élevées par API sur sqlite-libs 3.54.1-r1. Docker réutilisait la couche de mise à jour Alpine. Les trois Dockerfile nomment désormais la dernière étape runtime. L’option `--no-cache-filter=runtime` actualise les paquets sans invalider la compilation. Utiliser uniquement la révision corrigée ci-dessus pour la démonstration.

Le chargement est local et explicite. La CI analyse une reconstruction indépendante. Seule la comparaison locale des configurations établit le lien entre le contenu contrôlé et le nœud. Les bases Trivy et les mises à jour Alpine évoluent. Aucun déploiement de pod dans cette étape.

## Bilan au 31 décembre de la partie 06

```mermaid
flowchart TD
  A["#47 · 142 tests du produit"] --> B["#48 · SonarQube et JaCoCo"]
  B --> C["#49 · Deux API et un site conteneurisés"]
  C --> D["#50 · Correctifs et contrôles Trivy"]
  D --> E["#51 · Scan et import local"]
  E --> F["#52 · Déploiement Minikube"]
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


La décision du 30 décembre de patienter est conservée dans [la fiche historique](https://github.com/mtbbuserr12/petite_maison_project/blob/afb1ce8/docs/preuves/06/51/README.md). La livraison locale du 31 décembre la remplace. Ne jamais relancer les anciens workflows de publication.
