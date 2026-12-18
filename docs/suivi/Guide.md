# Comprendre les microservices et les outils du projet

La Petite Maison de l’Épouvante • Guide de lecture de l’architecture et de l’environnement Windows

Alice offre une figurine. Noé signale l’annonce. Sam, qui assure la modération, demande son masquage. Qui vérifie les droits de chacun ? Qui décide de ce que voit un visiteur ? Et à quel moment Docker intervient-il ?

Alice publie → Noé signale → Sam décide → Le visiteur consulte

## Trois niveaux à distinguer

| Niveau | Ce qu’il contient | État au 18 décembre 2026 |
|---|---|---|
| Produit | Interface Angular et deux API métier | Conception définie, développement à venir |
| Exécution | Docker, Minikube, Keycloak | Essais locaux réalisés avec des comptes fictifs |
| Fabrication | Éditeur, Java, Node.js, Git et GitHub | Poste contrôlé, historique publié |

## Parcours de lecture

| Pages | Ce que tu sauras expliquer |
|---|---|
| 2 à 4 | Pourquoi deux microservices et comment ils coopèrent |
| 5 et 6 | Comment circulent une requête, une identité et les données |
| 7 et 8 | À quoi servent Docker, Compose et Kubernetes |
| 9 à 11 | Comment le poste transforme du code en une version testée |
| 12 | Comment vérifier tes connaissances et retrouver les preuves |

> Les versions proviennent des contrôles du 17 décembre 2026. Les exemples de requêtes décrivent la conception prévue. Les résultats d’essai portent sur le poste, Git, Keycloak et Minikube.

# Pourquoi deux microservices ?

Un microservice est une application que l’on peut démarrer et déployer séparément. Il répond à un ensemble précis de besoins et expose une interface de programmation, ou API. Les autres composants passent par cette interface pour lui demander une action.

## Deux questions, deux responsables

| Question | Service compétent | Données dont il est responsable |
|---|---|---|
| Puis-je publier, modifier ou retirer cette annonce ? | Annonces, nommé community-service | Texte, type de proposition, propriétaire et visibilité |
| Ce signalement est-il recevable et quelle suite lui donner ? | Modération, nommé moderation-service | Motif, auteur du signalement, état et décision |

## Le trajet de trois demandes

Navigateur Angular → Nginx • /api/listings → Annonces → Base annonces

Navigateur Angular → Nginx • /api/reports → Modération → Base modération

Modération → Demande interne protégée → Annonces → Visibilité mise à jour

Keycloak assure la connexion et dispose de sa propre base. Les trois bases sont séparées sur une même instance PostgreSQL. Nginx sert le site et dirige les requêtes vers les API. Ces composants accompagnent les deux services métier.

## Le compromis de cette architecture

Les critères de modération peuvent évoluer sans déplacer la règle de visibilité. En contrepartie, l’appel interne peut échouer ou sa réponse se perdre. Il faut donc prévoir des délais, des reprises et des tests de panne. Pour ce prototype, deux services suffisent à expérimenter cette difficulté.

> Tout tient dans un dépôt Git. Les dossiers prévus sont frontend/, backend/community-service/ et backend/moderation-service/. Le paiement, la livraison et les stocks restent hors du prototype.

# Annonces • publier une figurine

## Ce que verra Alice

Alice se connecte et choisit « Don ». Elle saisit un titre et une description. Angular envoie sa demande au service Annonces. Celui-ci vérifie son identité et le contenu avant d’enregistrer l’annonce. Un visiteur pourra ensuite consulter les annonces publiées, page par page.

## Exemple de contrat HTTP à construire

~~~http
POST /api/listings
Content-Type: application/json

{
  "title": "Figurine de dragon à donner",
  "description": "Figurine en résine avec son socle",
  "type": "DON"
}
~~~

Cet exemple illustre les champs envisagés. La requête réelle devra aussi transporter un jeton. L’API déterminera le propriétaire à partir de l’identité vérifiée. Le formulaire ne pourra donc pas désigner un autre membre comme propriétaire.

## Où intervient chaque partie du code Java ?

Contrôleur HTTP → Cas d’utilisation → Règle du domaine → Enregistrement

Le contrôleur lit la demande. Le cas d’utilisation coordonne la création. Le domaine refuse un titre vide. Si la règle est satisfaite, le service enregistre les données dans sa base. Le contrôleur traduit le résultat en réponse HTTP.

| Scénario à tester | Réponse attendue | Vérification supplémentaire |
|---|---|---|
| Don valide par Alice | 201, ressource créée | Retrouver l’annonce après redémarrage |
| Titre vide | 400, demande invalide | Aucune nouvelle ligne en base |
| Création sans jeton | 401, identité requise | Aucune annonce créée |
| Noé modifie le don d’Alice | 403, action interdite | Le texte initial est conservé |

> Première règle à développer pour US03 : refuser le titre vide. Un test du domaine pourra vérifier cette règle sans démarrer le site, Keycloak ou PostgreSQL.

# Modération • traiter un signalement

Noé estime que le texte de la figurine enfreint les règles. Son signalement ouvre un dossier à examiner. La seule présence de ce dossier ne fait pas disparaître l’annonce.

## 1. Recevoir et filtrer

Noé signale → Vérifier le motif → Vérifier l’auteur et les doublons → File de modération

Modération doit refuser un motif absent, empêcher Alice de signaler sa propre annonce et détecter un second signalement actif identique. Pour connaître le propriétaire, le service devra obtenir cette information auprès d’Annonces. Le contrat précis de cet échange reste à définir.

## 2. Décider et appliquer

| Action | Décision de Modération | Effet attendu côté Annonces |
|---|---|---|
| Un membre ouvre la file | Accès refusé, 403 | Aucun |
| Sam classe le dossier | Décision de classement enregistrée | Visibilité inchangée |
| Sam demande le masquage | Demande transmise à Annonces | Annonce masquée après contrôle |
| Un visiteur revient | Aucune nouvelle décision | Absente de la liste, détail en 404 |

## 3. Que se passe-t-il si le réseau coupe ?

Demande envoyée → Masquage appliqué → Réponse perdue → Confirmation à retrouver

Si Annonces masque la figurine mais que la réponse se perd, Modération ignore le résultat. Il faut pouvoir rejouer la même demande sans produire une seconde décision. Cette propriété s’appelle l’idempotence. Le mécanisme précis sera choisi lors du développement.

## Comment le prouver ?

Simuler la perte de la réponse, relancer la demande puis compter les décisions. Il doit en rester une seule. Vérifier également la liste publique et le détail de la figurine. Un test limité à la réponse du service Modération ne suffirait pas.

> Les besoins US05 à US08 décrivent ces scénarios. Ils restent à implémenter. Le refus d’un doublon actif devra notamment produire le code 409, qui indique un conflit.

# Du navigateur à l’API protégée

## Angular et Nginx • présenter puis orienter

Angular permettra de construire les écrans, par exemple la liste des dons et le formulaire de signalement. Le navigateur exécutera le code de l’interface. Nginx servira les fichiers du site et transmettra les appels reçus à l’API concernée. C’est son rôle de proxy inverse.

Demande de la liste → Nginx → API Annonces → Réponse JSON

JSON est le format du document échangé. Angular transforme les données reçues en éléments visibles. Si le formulaire empêche un titre vide, l’API vérifiera quand même cette règle pour les demandes envoyées directement.

## Keycloak et Spring Security • qui peut agir ?

1. Keycloak vérifie l’identité de la personne. Pour Angular, le parcours prévu redirigera le navigateur vers la page de connexion avec le mécanisme de code d’autorisation et PKCE.

2. Le client reçoit un jeton d’accès valable pour une durée limitée. Il le présente à l’API lorsqu’une action nécessite une identité.

3. Spring Security devra vérifier la signature du jeton, son émetteur, sa validité et son destinataire. Le service vérifiera ensuite les droits métier, notamment la propriété d’une annonce.

| Question | Contrôle | Exemple |
|---|---|---|
| Qui est connecté ? | Authentification | Alice a prouvé son identité à Keycloak |
| Quel rôle possède la personne ? | Autorisation par rôle | Sam peut ouvrir la file |
| Peut-elle agir sur cet objet ? | Contrôle de propriété | Alice peut retirer son annonce, Noé ne le peut pas |

> L’essai réel a utilisé deux comptes fictifs et une demande de jeton par mot de passe dans un laboratoire isolé. Le mauvais mot de passe a produit 400 invalid_grant. Le futur code 401 vise une API protégée appelée sans identité valide.

# Où sont conservées les données ?

## PostgreSQL • enregistrer et retrouver

PostgreSQL est le serveur qui organisera les données en tables. Une ligne pourra représenter une annonce. Un identifiant permettra de retrouver cette annonce sans dépendre de son titre. Les trois bases prévues auront des responsabilités distinctes.

| Base prévue | Qui y écrit ? | Exemple de contenu |
|---|---|---|
| Annonces | community-service | Identifiant de la figurine, titre, propriétaire et visibilité |
| Modération | moderation-service | Référence de la figurine, motif et décision |
| Identité | Keycloak | Compte, rôles et paramètres de connexion |

Modération conserve une référence à l’annonce. Lorsqu’elle a besoin d’un changement de visibilité, elle en fait la demande à Annonces. Cette séparation évite de répartir une même règle métier entre deux applications.

## Flyway • faire évoluer les tables

Supposons que la première version stocke le titre et la description. Si une version ultérieure ajoute un état de visibilité, il faudra aussi traiter les lignes déjà présentes. Flyway appliquera des scripts SQL versionnés et conservera l’historique des migrations effectuées.

Script SQL versionné → Migration appliquée → Schéma mis à jour → Test de lecture

## Comment démontrer la persistance ?

Créer une annonce et relever son identifiant. Redémarrer l’API, rouvrir l’annonce et comparer le texte. Un second essai devra recréer le conteneur de base avec les mêmes données persistantes. Une sauvegarde devra également pouvoir être restaurée indépendamment du volume.

> Dans les essais Keycloak, les données fictives ont été réinjectées en mémoire. Les deux pods pouvaient donc répondre de la même façon sans conserver une seule ligne du pod précédent. PostgreSQL et Flyway restent à intégrer.

# Docker • que lance-t-on vraiment ?

Docker permet de lancer une application dans un environnement isolé qui contient les fichiers dont elle a besoin. L’intérêt pour notre poste Windows est de pouvoir démarrer une version précise de Keycloak, puis plus tard PostgreSQL, sans installer chaque serveur comme un programme Windows permanent.

## L’exemple déjà réalisé avec Keycloak

Registre quay.io → Image Keycloak 26.8.3 → Conteneur actif → Requêtes HTTPS

| Mot | Définition simple | Application au projet |
|---|---|---|
| Registre | Serveur qui distribue les images | quay.io a fourni Keycloak |
| Image | Ensemble de fichiers et d’instructions de démarrage | Version 26.8.3 choisie pour l’essai |
| Conteneur | Instance créée à partir de l’image | Serveur Keycloak lancé pour les tests |
| Port | Numéro sur lequel un service reçoit une connexion | 18443 sur le PC vers 8443 dans le conteneur |
| Volume | Stockage monté dans le conteneur | Données temporaires en mémoire pour l’essai, stockage durable à prévoir pour PostgreSQL |

## Quelles commandes font quoi ?

~~~powershell
docker version --format '{{.Server.Version}} {{.Server.Os}}'
docker pull quay.io/keycloak/keycloak:26.8.3
node .\scripts\essai-keycloak.cjs
~~~

Depuis la racine du dépôt, la première commande interroge le moteur. La deuxième télécharge l’image. La troisième lance notre script, qui crée le conteneur, prépare les comptes, vérifie les réponses puis arrête le conteneur. L’image reste disponible. L’arrêt ne supprime pas automatiquement le conteneur.

## Pourquoi Docker Compose ?

Quand plusieurs composants seront nécessaires, un fichier Compose pourra décrire leurs images, leurs réseaux et leurs volumes. Il permettra de lancer un ensemble local cohérent. Compose 5.8.1 est disponible. La pile complète du projet reste à écrire.

# Windows, Docker et Kubernetes

## Ce qui tourne sur le poste

Windows 11 → WSL 2 → Moteur Docker Linux → Nœud Minikube

WSL permet d’exécuter un environnement Linux sous Windows. Le logiciel WSL observé est en version 3.0.5.0. Le chiffre 2 désigne ici le mode des distributions. Docker Desktop s’appuie sur sa distribution docker-desktop. La distribution Ubuntu personnelle était arrêtée pendant le diagnostic.

Docker Desktop 4.103.0.249122 fournit l’environnement de bureau. Le client Docker 29.10.2 reçoit les commandes. Le moteur 29.10.2 les exécute. Dans le nœud Minikube, le moteur interne observé pour les conteneurs est containerd.

## Pourquoi ajouter Kubernetes ?

Kubernetes maintient un état demandé. Si un déploiement demande une réplique disponible, les contrôleurs cherchent à retrouver cet état quand un pod est remplacé. Minikube permet d’expérimenter ce comportement sur le PC.

| Élément observé | Rôle dans l’essai |
|---|---|
| Minikube 1.39.0 | Fournit le cluster local à un nœud |
| Kubernetes 1.37.0 | Organise l’exécution des charges du cluster |
| kubectl 1.36.1 | Permet de consulter ou modifier les ressources |
| Namespace pme-essai | Regroupe les ressources du laboratoire |
| Deployment identite | Décrit la configuration et le nombre de répliques |
| Pod | Héberge le conteneur Keycloak en cours d’exécution |
| Service ClusterIP | Fournit une adresse interne pour atteindre les pods disponibles |
| Sonde de disponibilité | Attend que Keycloak réponde avant de lui envoyer du trafic via le service |

> Le pod initial était en cours d’exécution alors que le serveur refusait encore les connexions. Cette observation a motivé l’ajout de la sonde HTTP. Un processus lancé ne suffit pas à démontrer qu’une application est utilisable.

# Le poste de développement

## De la première ligne au programme

VS Code → Fichier source Java → Compilation avec javac → Exécution avec Java

VS Code 1.151.0 permet de parcourir les fichiers, éditer le code et ouvrir un terminal PowerShell. L’extension openai.chatgpt 26.1212.42035 permet le travail assisté dans le dépôt. L’extension audio openai.codex-audio de même version est présente. Aucune des deux ne fait partie du site livré aux utilisateurs.

## Deux environnements pour deux usages

| Outil | Ce qu’il apporte | Quand intervient-il ? |
|---|---|---|
| JDK 21.0.13.1 | Outils de développement Java et environnement d’exécution | Construction et exécution des services |
| javac 21.0.13.1 | Traduit le code Java en fichiers exécutables par la machine virtuelle Java | Lors de la compilation |
| Spring Boot, prévu | Organise une application Java avec serveur web et configuration | Exposition des deux API |
| Maven Wrapper, prévu | Lance la version de Maven retenue pour le projet | Téléchargement des dépendances, compilation, tests et création du paquet |
| Node.js 24.22.3 | Exécute du JavaScript hors du navigateur | Déjà utilisé pour le diagnostic, les tests et les PDF |
| npm 11.19.1 | Installe et gère les paquets JavaScript | Futur environnement Angular |

## Pourquoi Maven et npm ?

Un programme dépend de bibliothèques. Maven lira le fichier pom.xml du service Java. npm utilisera le fichier package.json du client web. Les deux outils répondent à des besoins voisins dans des écosystèmes différents.

> WinGet 1.30.320 permet de rechercher et installer des logiciels Windows. La recherche effectuée n’a pas proposé Apache Maven. Aucun Wrapper n’existe encore. L’option retenue est de le prévoir avec les projets Java. Le diagnostic actuel fonctionne sans installation npm.

# Sécurité et outils de vérification

## HTTPS protège la connexion

Lorsqu’un client se connecte en HTTPS, il contrôle notamment que le certificat présenté correspond au serveur visé et qu’il peut lui faire confiance. Le chiffrement protège ensuite les échanges. L’application doit encore décider si la personne peut accéder à la ressource.

OpenSSL 4.1.0, fourni avec Git, a servi à produire le certificat temporaire de Keycloak et à contrôler celui de l’API Kubernetes. curl 8.23.0 a permis d’observer une réponse HTTP sans enregistrer son contenu. Edge 159.0.4402.55 sert aussi à transformer les fiches du dépôt en PDF.

## Trois tests, trois chemins réseau

Client HTTPS → API Kubernetes → Proxy interne → Keycloak HTTP

Client HTTPS → Port local 18443 → Conteneur Docker 8443

Client HTTPS → Tunnel kubectl → Pod Keycloak 8443

Le premier chemin a validé le certificat du cluster. Les deux suivants ont vérifié directement le certificat de Keycloak. Dans Minikube, le tunnel visait chaque pod individuellement. La stratégie Recreate a évité deux instances simultanées en acceptant une interruption.

| Observation réelle | Conclusion possible |
|---|---|
| Découverte 200 et émetteur conforme | Le serveur attendu répond sur le chemin testé |
| Alice membre et Sam modérateur, 200 | Les deux comptes fictifs obtiennent les rôles attendus |
| Mauvais mot de passe, 400 sans jeton | La demande invalide a été refusée |
| Nouveau pod, mêmes résultats | Le test est reproductible après réinjection |
| Retour au service interne sur 8080 | Le montage HTTPS temporaire a pris fin |

> La mémoire mesurée sur le nœud après restauration atteignait 7,386 Gio sur 8. Cette mesure concerne le nœud entier. Avant de démarrer plusieurs services, il faudra contrôler à nouveau la mémoire disponible.

# Git, GitHub et la qualité

## Comment retrouver un changement ?

Git 2.56.1 conserve l’historique dans le dépôt local. GitHub héberge la copie distante. Une branche permet de travailler sur une évolution identifiable. Un commit correspond à un état enregistré. Un push peut publier plusieurs commits à la fois.

Fichiers modifiés → git add → git commit → git push vers GitHub

Pour retrouver le test de remplacement du pod, ouvrir le commit 53abaad. Le commit caafd09 contient les schémas et le suivi associé. Le commit a1c9d30 ajoute le journal PDF. Les identifiants sont cliquables. Le gestionnaire d’identifiants Git a permis de valider la connexion dans le navigateur.

## Quels contrôles prévoir pour le premier service ?

| Outil prévu | Question à laquelle il permettra de répondre |
|---|---|
| JUnit | La règle refuse-t-elle un titre vide ? |
| Testcontainers | Le service enregistre-t-il puis relit-il une annonce avec un vrai PostgreSQL temporaire ? |
| Bruno | Peut-on rejouer une requête HTTP et vérifier son résultat ? |
| GitHub Actions | Les tests passent-ils automatiquement pour la version proposée ? |
| JaCoCo et SonarQube | Quel code est exercé par les tests et quels problèmes de qualité faut-il examiner ? |
| Trivy et GHCR | Quelles vulnérabilités sont détectées et où stocker une image validée ? |
| k6 et Prometheus | Sous plusieurs requêtes simultanées, quels délais et quelles mesures observe-t-on ? |

## Du code à une démonstration

Branche de travail → Tests automatiques → Image contrôlée → Déploiement manuel

> Cette chaîne correspond à la seconde vue Draw.io. Les tests de laboratoire ont été lancés sur le poste. La chaîne complète de livraison reste à mettre en œuvre. Un push réussi prouve la publication du code, sans garantir que son comportement est correct.

# Vérifier sa compréhension

## Cinq questions pour préparer la soutenance

| Question | Réponse à expliquer avec tes mots |
|---|---|
| Pourquoi deux services ? | Le traitement des signalements et la visibilité des annonces sont deux responsabilités distinctes. |
| Pourquoi Docker si Java est installé ? | Java peut exécuter nos API. Docker permet aussi de lancer une version précise de Keycloak ou PostgreSQL dans un environnement isolé. |
| Pourquoi Kubernetes si Docker fonctionne ? | Kubernetes permet de décrire un état attendu et de tester le remplacement des pods. |
| Le cadenas HTTPS suffit-il à protéger la modération ? | Il protège la connexion. Le serveur doit encore contrôler le rôle du demandeur. |
| Les annonces résisteront-elles à un redémarrage ? | Il faudra le prouver avec PostgreSQL et un stockage persistant. Le test actuel réimporte les comptes. |

## Trois lectures à refaire sur le poste

Depuis PowerShell à la racine du dépôt, ces commandes consultent le poste, le cluster et l’historique. Elles ne déploient aucune application.

~~~powershell
node .\scripts\diagnostic.cjs
kubectl --context minikube -n pme-essai get deploy,svc,pods
git log -5 --oneline
~~~

Le premier contrôle liste les outils accessibles. Le deuxième indique si le déploiement local dispose d’un pod prêt. Le troisième affiche les cinq derniers commits. Si le cluster est arrêté, le deuxième contrôle peut échouer indépendamment des deux autres.

## Où retrouver les preuves ?

Le journal docs/suivi/Journal.pdf détaille les commandes et les erreurs rencontrées. Les fiches 01 et 05 décrivent le produit et les responsabilités. Les fiches 02 et 03 regroupent le suivi et les versions. Les fiches 04 et 06 expliquent les essais. Les deux vues du fichier docs/PME-Microservices.drawio restent la référence d’architecture.

> Prochaine démonstration à construire : tenter de publier la figurine avec un titre vide. Commencer par le test du domaine, ajouter la règle, puis prouver le refus HTTP 400 et l’absence d’enregistrement.
