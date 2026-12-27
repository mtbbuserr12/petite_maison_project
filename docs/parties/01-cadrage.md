# Partie 01 — Cadrage, architecture et environnement

[Sommaire des six parties](../SOMMAIRE.md) · [Plan complet](../07-PLAN.md) · [Matrice CESI](../08-VALIDATION-CESI.md)

**Historique.** Les constats techniques sont distincts du statut administratif des tickets.

| Issue | Étape | Travail | Livrable et constat |
|---|---|---|---|
| [#9](https://github.com/mtbbuserr12/petite_maison_project/issues/9) | Analyser les besoins | Relier le contexte CESI aux attentes des magasins et des membres. | 01-CONTEXTE.md décrit commerce, édition et communauté. Le prototype retient dons et échanges fictifs. |
| [#10](https://github.com/mtbbuserr12/petite_maison_project/issues/10) | Définir le prototype | Identifier huit parcours et leurs refus attendus. | 01-CONTEXTE.md et Issues #1 à #8. Chaque US précise un acteur et un résultat observable. |
| [#11](https://github.com/mtbbuserr12/petite_maison_project/issues/11) | Concevoir les flux | Séparer Annonces, Modération et identité. | PME-Microservices.drawio et 05-ARCHITECTURE.md. Lire les deux vues, puis expliquer pourquoi Modération passe par l’API interne. |
| [#12](https://github.com/mtbbuserr12/petite_maison_project/issues/12) | Choisir la qualité | Définir quatre indicateurs et les corrections associées. | 08-VALIDATION-CESI.md associe couverture, maintenabilité, vulnérabilités et latence aux outils et aux seuils. |
| [#13](https://github.com/mtbbuserr12/petite_maison_project/issues/13) | Organiser le cycle DevSecOps | Répartir les compétences de l’équipe fictive et préparer l’atelier. | 08-VALIDATION-CESI.md détaille la revue et la formation. Atelier conçu, participation non évaluée. |
| [#14](https://github.com/mtbbuserr12/petite_maison_project/issues/14) | Préparer le poste | Vérifier Windows, Java, Git, Docker et le dépôt. | 03-INSTALLATION.md et scripts/diagnostic.cjs. Les 11 contrôles historiques passent. Maven sera fourni par le Wrapper. |
| [#15](https://github.com/mtbbuserr12/petite_maison_project/issues/15) | Organiser GitHub | Relier le Project n°2 aux jalons et au backlog. | 58 Issues dont 8 US et 50 tâches, 11 commits sur main au départ. #15 encore ouverte, revue des relations et validation à terminer. |

## Reproduire les contrôles

Depuis la racine dans PowerShell, vérifier le poste puis comparer la branche et l’historique. La lecture GitHub nécessite une session gh déjà connectée.

~~~powershell
node scripts/diagnostic.cjs
git status --short --branch
git log --oneline main
gh issue list --state all --limit 100
gh project item-list 2 --owner mtbbuserr12 --limit 100
~~~

Un accès refusé dans le bac à sable ne suffit pas à conclure à une panne. Consulter [l’installation](../03-INSTALLATION.md) et le [journal historique](../suivi/Journal.md). Le diagnostic du 17 décembre est une preuve datée.

## Stratégie Git

La [procédure Git](../../AGENTS.md) s’applique à chaque Issue à partir de la partie 04. Actualiser main après la fusion validée, créer une branche dédiée, passer en In Progress, développer, tester et documenter. Commiter et publier sur cette branche, ouvrir la PR avec Closes #NUMERO, puis passer en Testing. Attendre les contrôles et la validation explicite avant fusion et Done.
