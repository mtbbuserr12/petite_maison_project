# Sommaire du projet CESI

[Suivi daté](02-SUIVI.md) · [Journal PDF](suivi/Journal.pdf) · [Architecture](05-ARCHITECTURE.md) · [Matrice de validation](08-VALIDATION-CESI.md)

| Partie et accès aux étapes | Issues | État technique |
|---|---|---|
| [01 — Cadrage, architecture et environnement](parties/01-cadrage.md) | #9 à #15 | Réalisée, revue #9 à #15 ouverte |
| [02 — Expérimentations Keycloak et Kubernetes](parties/02-experimentations.md) | #16 à #18 | Essais réalisés, revue ouverte |
| [03 — Community Service](parties/03-community.md) | #19 à #28 | Intégrée à main, #19 à #28 clôturées |
| [04 — Interface et sécurité](parties/04-interface.md) | #29 à #36 | [Bilan et recette US01 à US04](preuves/04/36/README.md) |
| [05 — Moderation Service](parties/05-moderation.md) | #37 à #46 | US05 à US08 vérifiées, [bilan et démonstration #46](preuves/05/46/README.md) |
| [06 — Déploiement et audit](parties/06-deploiement.md) | #47 à #58 | Terminée, [Recette #58](preuves/06/58/README.md) |

**[Installation et arrêt](soutenance/installation.md)** · [Scénario de soutenance](soutenance/scenario.md) · [Exigences et écarts CESI](soutenance/matrice.md) · [Formation proposée](soutenance/competences.md)

## Partie 03 • Accès direct

- [#19 — Initialisation](parties/03-community.md#issue-19)
- [#20 — Domaine](parties/03-community.md#issue-20)
- [#21 — PostgreSQL](parties/03-community.md#issue-21)
- [#22 — Flyway](parties/03-community.md#issue-22)
- [#23 — Persistance](parties/03-community.md#issue-23)
- [#24 — Keycloak et droits](parties/03-community.md#issue-24)
- [#25 — API REST](parties/03-community.md#issue-25)
- [#26 — Tests et Bruno](parties/03-community.md#issue-26)
- [#27 — CI et couverture](parties/03-community.md#issue-27)
- [#28 — Recette et documentation](parties/03-community.md#issue-28)

[Démarrage](../backend/community-service/README.md) · [OpenAPI](contrats/annonces.yaml) · [Preuves](preuves/03/bilan.md) · [Commits et PR](preuves/03/git.md) · [Plan suivant](parties/04-interface.md)

## Partie 04 • Accès direct

[Initialisation Angular](parties/04-interface.md) · [Démarrage](../frontend/README.md) · [Première page #29](preuves/04/29/README.md) · [Navigation et clavier #30](preuves/04/30/README.md) · [Connexion, rôles et session #31](preuves/04/31/README.md)

[Catalogue #32](preuves/04/32/README.md) · [Publication #33](preuves/04/33/README.md) · [Mes annonces #34](preuves/04/34/README.md) · [HTTPS #35](preuves/04/35/README.md) · [Bilan et tests #36](preuves/04/36/README.md)

## Partie 05 • Accès direct

[Initialisation du Moderation Service #37](preuves/05/37/README.md)

[Règles de signalement et de décision #38](preuves/05/38/README.md)

[Persistance et isolation de Modération #39](preuves/05/39/README.md)

[Dépôt authentifié des signalements #40](preuves/05/40/README.md)

[File et décisions du modérateur #41](preuves/05/41/README.md)

[Identité technique entre les deux services #42](preuves/05/42/README.md)

[Classement et masquage confirmé #43](preuves/05/43/README.md)

[Reprise après perte de confirmation #44](preuves/05/44/README.md)

[Signalement et file de modération dans Angular #45](preuves/05/45/README.md)

[Bilan et recette de la modération, US05 à US08 #46](preuves/05/46/README.md)

## Partie 06 • Accès direct

[Tests automatisés des huit parcours et rapports CI #47](preuves/06/47/README.md)

[Mesure de la qualité Java avec SonarQube et JaCoCo #48](preuves/06/48/README.md)

[Construction et démarrage des trois images applicatives #49](preuves/06/49/README.md)

[Contrôles des dépendances, des images et des secrets #50](preuves/06/50/README.md)

[Livraison locale vérifiée dans Minikube #51](preuves/06/51/README.md)

[Déploiement HTTPS des cinq composants sur Minikube #52](preuves/06/52/README.md)

[Supervision des deux API dans Prometheus et Grafana #53](preuves/06/53/README.md)

[Charge HTTPS avec k6 et mesure du p95 #54](preuves/06/54/README.md)

[Reprise après remplacement du pod Community #55](preuves/06/55/README.md)

[Audit de sécurité du prototype V1 #56](preuves/06/56/README.md)

[Plan de remédiation et isolation réseau #57](preuves/06/57/README.md)

[Livraison locale et soutenance CESI #58](preuves/06/58/README.md)

## Huit parcours métier

[US01 Consultation](https://github.com/mtbbuserr12/petite_maison_project/issues/1) · [US02 Connexion](https://github.com/mtbbuserr12/petite_maison_project/issues/2) · [US03 Publication](https://github.com/mtbbuserr12/petite_maison_project/issues/3) · [US04 Gestion personnelle](https://github.com/mtbbuserr12/petite_maison_project/issues/4) · [US05 Signalement](https://github.com/mtbbuserr12/petite_maison_project/issues/5) · [US06 File de modération](https://github.com/mtbbuserr12/petite_maison_project/issues/6) · [US07 Décision](https://github.com/mtbbuserr12/petite_maison_project/issues/7) · [US08 Visibilité](https://github.com/mtbbuserr12/petite_maison_project/issues/8)

Les [besoins](01-CONTEXTE.md) décrivent les acteurs. Le [plan](07-PLAN.md) donne les commandes par étape. Chaque fiche relie les tâches aux livrables sans déplacer les [preuves historiques](suivi/Journal.md).
