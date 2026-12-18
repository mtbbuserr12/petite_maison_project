# La Petite Maison de l’Épouvante

Projet individuel CESI · Superviser et assurer le développement des applications logicielles

**[Comprendre les microservices et les outils du projet (PDF)](docs/suivi/Guide.pdf)** · [Source modifiable](docs/suivi/Guide.md)

Le guide suit un don de figurine pour expliquer les deux API, les données, Docker et les outils du poste. Depuis la racine, `node scripts/rapport.cjs --guide` régénère ce guide indépendamment du journal.

**[Télécharger le journal technique illustré (PDF)](docs/suivi/Journal.pdf)** · [Source modifiable](docs/suivi/Journal.md)

Le PDF conserve les 14 fiches historiques puis intègre le [tableau de suivi](docs/02-SUIVI.md) et le [plan des six étapes](docs/07-PLAN.md). Après chaque validation, actualiser la ligne et le journal de séance, ajouter les preuves datées au plan, puis lancer `node scripts/rapport.cjs --apercu` à la racine sous Windows avec Edge installé.

**Démonstration prévue.** Un membre donne une figurine. Un autre signale l’annonce. Le modérateur la masque et le visiteur ne peut plus la consulter. Les premiers essais portent sur l’identité et le déploiement local.

## Architecture cible

Angular présente les annonces. Nginx distribue les requêtes vers deux microservices Spring Boot. Keycloak assure la connexion. Annonces décide de la visibilité et Modération traite les signalements. Chaque service dispose de sa base sur une même instance PostgreSQL.

**[Voir les schémas de l’architecture, du masquage et du déploiement](docs/05-ARCHITECTURE.md)**

| Je veux… | Document |
|---|---|
| Comprendre l’entreprise et le POC | [Contexte et critères d’acceptation](docs/01-CONTEXTE.md) |
| Voir les deux schémas et les outils | [Guide de quatre pages](docs/PME-Contexte-et-plan.pdf) · [Source Draw.io](docs/PME-Microservices.drawio) |
| Retrouver la prochaine tâche et les résultats | [Suivi](docs/02-SUIVI.md) |
| Vérifier les outils Windows | [Installation](docs/03-INSTALLATION.md) |
| Rejouer les essais d’identité et comprendre leurs limites | [Keycloak et HTTPS](docs/04-ESSAIS-KEYCLOAK.md) |
| Vérifier le remplacement du pod et le tunnel HTTPS | [Schéma et protocole Minikube](docs/06-HTTPS-MINIKUBE.md) |
| Comprendre les règles données à Codex | [Instructions du dépôt](AGENTS.md) |

## Première utilisation dans VS Code

Ouvrir le dossier du dépôt. Dans la barre latérale, ouvrir Codex, choisir la connexion avec ChatGPT et commencer une nouvelle conversation locale. Si l’icône manque, utiliser **Ctrl + Maj + P** puis **Codex: Open Codex Sidebar**.

**Premier message à envoyer à Codex**

> Lis AGENTS.md et les deux fiches Markdown de docs. Fais uniquement l’étape 1 sur mon poste. Exécute le diagnostic, vérifie Git et l’accès en lecture au dépôt. Corrige les problèmes locaux dans le périmètre autorisé. Mets à jour le suivi avec les résultats réels, indique ce qui bloque et arrête-toi avant l’étape 2. Aucun commit ni push.

## Relancer le contrôle soi-même

Dans le terminal PowerShell de VS Code à la racine du dépôt, avec Node.js 18 ou ultérieur disponible, lancer cette commande de lecture seule.

~~~powershell
node .\scripts\diagnostic.cjs
~~~

Chaque ligne indique un résultat et la version détectée si disponible. Un code de sortie 1 indique au moins un contrôle à reprendre. Si Node est introuvable, rouvrir VS Code après installation. Si seul le moteur Docker échoue, ouvrir Docker Desktop, attendre qu’il soit prêt et relancer. L’extension installée et la connexion ChatGPT sont deux vérifications distinctes.

## Organisation prévue

Un seul dépôt. Le site Angular sera dans `frontend/`. Les services Spring Boot seront dans `backend/community-service/` et `backend/moderation-service/`. Nginx distribuera les requêtes. Le code métier arrive après les essais techniques.

Les documents de référence sont les consignes individuelles CESI et le contexte d’entreprise du 6 mars 2025. Les documents originaux et les données de compte restent hors du dépôt.
