# Compétences et transmission

[Scénario](scenario.md) · [Proposition historique et barème de l’exercice](../08-VALIDATION-CESI.md)

Le travail est individuel. Les responsabilités proposées à l’entreprise fictive permettent d’identifier ce que l’équipe devrait apprendre avant de reprendre le prototype.

| Profil envisagé | Compétence à consolider | Exercice probant |
|---|---|---|
| Lead Developer issu du développement | Arbitrer le périmètre, les contrats et les risques de livraison | Expliquer les frontières de confiance et décider si la livraison peut continuer après une alerte Trivy. |
| Junior interface | Navigation au clavier, formulaires, session OIDC | Publier, modifier et retirer en conservant des messages d’erreur accessibles. |
| Junior API | Java, règles de propriété, tests PostgreSQL | Montrer qu’une modification refusée laisse les données intactes. |
| Appui exploitation ponctuel | Sondes, métriques et diagnostic | Distinguer une sonde de disponibilité d’une mesure réelle du retour utilisateur. |

## Atelier proposé • droits sur une annonce en 90 minutes

1. **10 min** de positionnement individuel sur trois réponses HTTP.
2. **20 min** de démonstration du trajet Angular, Nginx, Keycloak et Spring. Afficher uniquement le statut et le résultat métier.
3. **40 min** en binôme sur deux identités fictives. Publier, tenter une modification sans session puis avec l’autre membre. Inverser les rôles et comparer l’annonce avant et après.
4. **20 min** d’évaluation individuelle. Justifier le 201 de création, le 401 sans identité et le 403 du non-propriétaire, puis prouver l’intégrité après refus.

Objectif de sortie proposé • trois justifications correctes et aucune écriture interdite. En cas d’écart, reprendre le refus mal compris et réévaluer sur une autre offre. [Cas de test de référence](../preuves/06/47/README.md). L’atelier n’a pas été dispensé.
