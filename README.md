# La Petite Maison de l’Épouvante

Projet individuel CESI · Superviser et assurer le développement des applications logicielles

**[Livraison locale V1 et bilan des douze Issues](docs/preuves/06/58/README.md)** · **[Démarrer et tester sur Minikube](docs/soutenance/installation.md)** · [Soutenance de 20 min](docs/soutenance/scenario.md) · [Matrice des six pages CESI](docs/soutenance/matrice.md)

La recette de référence utilise [le catalogue HTTPS sur le port 19443](https://localhost:19443/annonces) avec cinq composants dans `pme-demo`. Les consignes pour le port 18443 plus bas concernent l’environnement Compose des étapes précédentes.

**[Sommaire des six parties et des 50 tâches](docs/SOMMAIRE.md)** · [Démarrer le Community Service](backend/community-service/README.md) · [Recette et couverture](docs/preuves/03/bilan.md) · [Commits, PR et CI](docs/preuves/03/git.md)

La partie 03 est intégrée à main. Un visiteur consulte les annonces publiées. Un membre peut publier un don ou un échange, consulter ses annonces, les modifier et les retirer. Les opérations privées sont vérifiées avec deux identités techniques Keycloak.

**[Bilan et démonstration de la partie 04](docs/preuves/04/36/README.md)** · **[Démarrer Angular](frontend/README.md)** · [Partie 04 par Issue](docs/parties/04-interface.md) · [Voir l’accueil dans Edge](docs/preuves/04/30/desktop.png)

**[Démarrer la démonstration HTTPS](frontend/README.md#démarrer-en-https)** sur [localhost:18443](https://localhost:18443/). Un visiteur consulte les annonces et leur détail. Le membre connecté peut publier, modifier et retirer ses offres dans « Mes annonces ». L’interface de développement reste disponible sur le port 4200.

**[Tester la connexion sur le realm isolé](frontend/README.md#connexion-et-rôles-de-la-31)** · [Rôles, session et réponses de Spring](docs/preuves/04/31/README.md)

Sur un poste avec un ancien realm, le lancement standard ne suffit pas à installer le nouveau client. Le mode recette sur 18082 permet de vérifier la connexion sans modifier le Keycloak existant sur 18081.

**[Partie 05 · Modération](docs/parties/05-moderation.md)** · [Compiler et lancer le second service](backend/moderation-service/README.md) · **[Bilan, commandes et preuves US05 à US08](docs/preuves/05/46/README.md)**

**[Partie 06 · Déploiement et audit](docs/parties/06-deploiement.md)** · [Tests des huit parcours et rapports CI](docs/preuves/06/47/README.md)

**[Comprendre les microservices et les outils du projet (PDF)](docs/suivi/Guide.pdf)** · [Source modifiable](docs/suivi/Guide.md)

Le guide suit un don de figurine pour expliquer les deux API, les données, Docker et les outils du poste. Depuis la racine, `node scripts/rapport.cjs --guide` régénère ce guide indépendamment du journal.

**[Télécharger le journal technique illustré (PDF)](docs/suivi/Journal.pdf)** · [Source modifiable](docs/suivi/Journal.md)

Le PDF regroupe par partie les fiches historiques, le [tableau de suivi](docs/02-SUIVI.md), le [plan détaillé et l’arborescence](docs/07-PLAN.md) et les [exigences CESI et tests de validation](docs/08-VALIDATION-CESI.md). Les consignes et le contexte ont été consultés. La grille de notation séparée reste à vérifier.

Après chaque jalon, actualiser le tableau et le journal de séance. Ajouter la preuve datée dans `docs/08-VALIDATION-CESI.md` sous un titre `# Partie N • Date et résultat` avec N entre 1 et 6. À la racine sous Windows, lancer `node scripts/rapport.cjs --apercu` avec Edge installé. Le sommaire est généré automatiquement. Vérifier la fiche avant de valider la partie suivante.

Un second membre peut signaler une publication depuis son détail. Dans « Ma session », le modérateur consulte la file, classe le signalement ou confirme le masquage. La [recette illustrée](docs/preuves/05/45/README.md) montre les trois écrans.

## Architecture de la V1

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

## Relancer le contrôle soi-même

Dans le terminal PowerShell de VS Code à la racine du dépôt, avec Node.js 18 ou ultérieur disponible, lancer cette commande de lecture seule.

~~~powershell
node .\scripts\diagnostic.cjs
~~~

Chaque ligne indique un résultat et la version détectée si disponible. Un code de sortie 1 indique au moins un contrôle à reprendre. Si Node est introuvable, rouvrir VS Code après installation. Si seul le moteur Docker échoue, ouvrir Docker Desktop, attendre qu’il soit prêt et relancer. L’extension installée et la connexion ChatGPT sont deux vérifications distinctes.

## Organisation du dépôt

~~~text
frontend/                     Angular, tests Vitest et Playwright
backend/community-service/    API Spring Boot, règles, tests et migrations
backend/moderation-service/   API de signalement et de décision
infra/                        Compose, Nginx, Keycloak, PostgreSQL, k8s et monitoring
scripts/                      diagnostic, démarrage, recettes et journal
tests/bruno/annonces/         collection HTTP ordonnée
tests/k6/                     jeu de données et charge HTTPS
.github/workflows/            CI, SonarQube, Trivy et contrôles de livraison
docs/                         sommaire, parties, contrats, preuves et suivi
~~~

La V1 réunit les huit parcours. La livraison sur le profil local reste distincte des contrôles GitHub Actions. Les images du projet restent locales.

Les documents de référence sont les consignes individuelles CESI et le contexte d’entreprise du 6 mars 2025. Les documents originaux et les données de compte restent hors du dépôt.
