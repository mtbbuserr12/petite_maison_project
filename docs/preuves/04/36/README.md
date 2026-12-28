# #36 • Validation des parcours US01 à US04

[Issue #36](https://github.com/mtbbuserr12/petite_maison_project/issues/36) · [Fiche de développement](../../../parties/04-interface.md) · [Démarrage](../../../../frontend/README.md)

Branche `feature/36-validate-frontend` depuis `814becb` après la [PR #75](https://github.com/mtbbuserr12/petite_maison_project/pull/75).

La recette associe un visiteur, un propriétaire, un second membre et un modérateur. Elle distingue le comportement de l’écran des droits réellement appliqués par Spring.

## Réalisation

`frontend/e2e/listings.spec.ts` teste la reprise au clavier et le contraste sur trois tailles. `frontend/recette/session.cjs` utilise les comptes fictifs en HTTPS. Les tests de la #36 sont versionnés en `2495400`.

## Reproduire et vérifier

Depuis frontend/, exécuter `npm.cmd run build`, `npm.cmd run test:ci` et `npm.cmd run test:e2e -- --workers=2`. Depuis la racine, suivre la recette HTTPS de frontend/README.md et relancer `node frontend/recette/session.cjs --https`.

53 tests Angular, 30 scénarios Edge et 21 tests Java réussis. Lignes couvertes à 91,58 % et 97,54 % respectivement pour Angular et Java. Titre invalide 400, anonyme 401, autre membre 403. Création 201, modification 200, retrait 204 et fiche retirée 404.

Clavier, focus, formulaires et contrastes contrôlés sur les parcours testés. Un audit RGAA exhaustif et la validation du jury restent distincts de cette recette.

[Erreur de titre annoncée et focus visible](invalid.png) · [Fiche mobile vue par un visiteur](visitor.png)

## Démonstration CESI

[Suivi des six parties](../../../02-SUIVI.md) · [Démarrage à partir d’un clone](../../../../frontend/README.md#démarrer-en-https) · [Schémas de la cible, de PKCE et du réseau HTTPS](../../../05-ARCHITECTURE.md) · [Journal PDF](../../../suivi/Journal.pdf)

```mermaid
flowchart LR
 A["29 · Angular"] --> B["30 · Navigation"]
 B --> C["31 · Session PKCE"]
 B --> D["32 · Catalogue"]
 C --> E["33 · Publication"]
 D --> E
 E --> F["34 · Mes annonces"]
 F --> G["35 · HTTPS"]
 G --> H["36 · Recette"]
```

### Parcours à montrer

1. **Visiteur** — Ouvrir la [page d’accueil](../30/desktop.png) avec le lanceur Edge puis aller dans « Annonces ». Sans offre visible, un message explique que la liste est vide. Garder la fenêtre ouverte pour l’étape 4.
2. **Membre** — Depuis un autre terminal, lancer une seconde fenêtre avec `node frontend/recette/browser.cjs`. Choisir « Connexion » puis utiliser le [formulaire Keycloak](../31/login.png). Une erreur de saisie laisse le formulaire accessible. Avec le compte fictif membre, « Ma session » affiche le rôle. Recharger le guide conserve la session.
3. **Publication** — Choisir « Publier une annonce ». Tester un [titre composé d’espaces](invalid.png), vérifier le message puis corriger le titre. Choisir Échange à la flèche droite, parcourir les champs avec Tab et valider. Vérifier la [confirmation](../33/published.png).
4. **Lecture publique** — Recharger la première fenêtre. Ouvrir la [fiche mobile](visitor.png) depuis la liste. Vérifier le titre, la description et le type. Revenir au catalogue. Les commandes de modification sont absentes.
5. **Autre membre** — Dans la première fenêtre, se connecter avec le second membre. L’annonce ne figure pas dans son espace. Le scénario automatisé adresse aussi PUT et DELETE directement à Spring avec cette identité. Les deux appels doivent échouer avec 403.
6. **Propriétaire** — Dans la seconde fenêtre, choisir [Mes annonces](../34/mine.png). Modifier le titre et sélectionner Don. Vérifier la mise à jour dans la première fenêtre. Ouvrir [Retirer](../34/withdraw.png). Échap rend le focus au bouton sans retrait. Confirmer ensuite, contrôler l’état « Retirée » et la disparition publique. L’ancienne adresse affiche une fiche introuvable.
7. **Modérateur** — Se déconnecter puis utiliser le compte modérateur. La session affiche [le rôle attendu](../35/moderateur.png). Le contrôle automatisé vérifie que l’API personnelle répond 403. Terminer par la déconnexion.

### Responsabilités et commandes

```text
frontend/
  src/app/app.routes.ts        routes
  src/app/shared/              en-tête et présentation commune
  src/app/pages/               accueil, guide, session, listes et formulaires
  src/app/auth/                session, garde de rôle et intercepteur
  src/app/listings/            carte, types, client HTTP et erreurs
  e2e/                         contrôles reproductibles avec réponses simulées
  recette/                     parcours avec le vrai serveur et lanceur Edge
infra/
  compose.https.yaml           quatre conteneurs et volume de recette
  nginx/default.conf           HTTPS, routes et restrictions d’origine
  keycloak/realm-pme.json      modèle du realm, adapté pour la recette
backend/community-service/     domaine, autorisations, API et migrations
scripts/                       préparation locale, contrôles et génération du PDF
docs/preuves/04/               résultats par Issue et captures sélectionnées
```

| Depuis | Commande PowerShell | Vérification |
|---|---|---|
| frontend/ | `npm.cmd ci` puis `npm.cmd run build` | Dépendances verrouillées et compilation optimisée |
| frontend/ | `npm.cmd run test:ci` | Vitest et couverture des lignes |
| frontend/ | `npm.cmd run test:e2e -- --workers=2` | Playwright sur 1440 × 900, 768 × 1024 et 390 × 844 |
| racine | `node scripts/build-https.cjs` | Maven verify sur une copie de travail, avant de démarrer Compose |
| racine | `node scripts/test-https.cjs` | Après préparation du certificat, vérification des routes et de CORS |
| racine | `node frontend/recette/session.cjs --https` | Droits, formulaire, publication et retrait avec les profils isolés |
| racine | `node scripts/rapport.cjs --apercu` | Journal illustré et contrôle du débordement des pages |

Pour ouvrir la fenêtre manuelle et effectuer les contrôles Node, suivre le [guide HTTPS](../../../../frontend/README.md#démarrer-en-https), y compris la variable de certificat du terminal. La recette crée une offre fictive, puis la retire. Elle reste dans l’historique personnel. Une liste publique vide après les tests est donc normale.

### Résultats et preuves CESI

| Critère | Observation | Preuve |
|---|---|---|
| US01 · Consultation | GET public 200. Liste paginée, état vide, fiche et retour. Type, titre et description vérifiés en visite anonyme. | [Catalogue et fiche](../32/README.md), [visite mobile](visitor.png) |
| US02 · Identité | HTTPS, code avec PKCE S256, refus de saisie erronée, restauration et renouvellement, déconnexion. GET mine renvoie 401, 403 ou 200 selon le profil. | [Connexion](../31/README.md), [Nginx](../35/README.md) |
| US03 · Création | Titre blanc refusé, 401 sans jeton puis 400 avec jeton. Échange créé avec 201. Le serveur fixe le propriétaire et persiste en base. | [Formulaire](../33/README.md), [API et persistance](../../03/bilan.md) |
| US04 · Propriété | PUT et DELETE à 403 pour l’autre membre. Changement en Don à 200, annulation au clavier puis retrait 204. Le détail devient introuvable et la liste est actualisée. | [Espace personnel](../34/README.md), [recette automatisée](../../../../frontend/recette/session.cjs) |
| Accessibilité | Navigation, reprise après 503, contrôles axe sur les écrans testés. Règle de contraste réussie sur la fiche et le formulaire. L’erreur de titre est associée au champ. Échap rend le focus. | [Navigation](../30/README.md), [erreur et focus](invalid.png) |
| Qualité | Vitest couvre 381 lignes sur 416 et 257 branches sur 289. JaCoCo couvre 119 lignes sur 122 après 13 tests unitaires et 8 tests d’intégration. Les deux mesures de lignes dépassent 80 %. | [Suivi](../../../02-SUIVI.md) et artefacts frontend-reports et community-reports des exécutions GitHub Actions |

Les tests de navigation avec réponses simulées couvrent les erreurs et la pagination de manière reproductible. La recette complémentaire utilise le vrai serveur sans dépendre du compte administrateur historique. Les contrôles automatisés ne constituent pas une certification d’accessibilité. La grille séparée mentionnée en annexe reste à confronter à la [matrice CESI](../../../08-VALIDATION-CESI.md).

### Historique Git

Les branches portent le préfixe `feature/`. Le numéro de PR donne accès aux contrôles et au commit de fusion. Les références du dernier contrôle figurent aussi dans la PR de validation.

| Issue et preuve | Branche après le préfixe | Commits de réalisation | PR |
|---|---|---|---|
| [#29](../29/README.md) | 29-init-angular | [2403010](https://github.com/mtbbuserr12/petite_maison_project/commit/2403010), [bf93aed](https://github.com/mtbbuserr12/petite_maison_project/commit/bf93aed) | [#69](https://github.com/mtbbuserr12/petite_maison_project/pull/69) |
| [#30](../30/README.md) | 30-ui-navigation | [0f60101](https://github.com/mtbbuserr12/petite_maison_project/commit/0f60101), [5b482e3](https://github.com/mtbbuserr12/petite_maison_project/commit/5b482e3) | [#70](https://github.com/mtbbuserr12/petite_maison_project/pull/70) |
| [#31](../31/README.md) | 31-keycloak-authentication | [812e1b1](https://github.com/mtbbuserr12/petite_maison_project/commit/812e1b1), [f23fa20](https://github.com/mtbbuserr12/petite_maison_project/commit/f23fa20) | [#71](https://github.com/mtbbuserr12/petite_maison_project/pull/71) |
| [#32](../32/README.md) | 32-public-listings | [6f88551](https://github.com/mtbbuserr12/petite_maison_project/commit/6f88551) | [#72](https://github.com/mtbbuserr12/petite_maison_project/pull/72) |
| [#33](../33/README.md) | 33-create-listing | [44ff4b5](https://github.com/mtbbuserr12/petite_maison_project/commit/44ff4b5) | [#73](https://github.com/mtbbuserr12/petite_maison_project/pull/73) |
| [#34](../34/README.md) | 34-personal-listings | [b72066c](https://github.com/mtbbuserr12/petite_maison_project/commit/b72066c) | [#74](https://github.com/mtbbuserr12/petite_maison_project/pull/74) |
| [#35](../35/README.md) | 35-nginx-https | [2109111](https://github.com/mtbbuserr12/petite_maison_project/commit/2109111) | [#75](https://github.com/mtbbuserr12/petite_maison_project/pull/75) |
| [#36](../36/README.md) | 36-validate-frontend | [2495400](https://github.com/mtbbuserr12/petite_maison_project/commit/2495400) | [#76](https://github.com/mtbbuserr12/petite_maison_project/pull/76) |

### Suite planifiée

La [partie 05](../../../parties/05-moderation.md) prévoit dix Issues. Les #37 à #39 isolent le service, ses règles et ses données. Les #40 et #41 ajoutent le dépôt et le traitement des signalements. Les #42 à #44 sécurisent les échanges, le masquage et les reprises. Les #45 et #46 couvrent les vues Angular et la recette des US05 à US08. Aucun code de cette partie n’est engagé ici.

La [partie 06](../../../parties/06-deploiement.md) porte sur les images, le déploiement, la supervision, les mesures, l’audit et la soutenance.
