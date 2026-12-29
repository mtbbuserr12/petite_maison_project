# Architecture du prototype

Les deux vues du [fichier Draw.io](PME-Microservices.drawio) font référence. Les schémas ci-dessous expliquent la cible. Le [journal de séance](02-SUIVI.md) indique ce qui a réellement été exécuté.

## 1. Où va une requête ?

```mermaid
flowchart TB
  U["Navigateur · Angular"] -->|HTTPS| N["Nginx · site et routage"]
  N -->|Connexion OpenID Connect| K["Keycloak"]
  N -->|/api/listings| A["Annonces · community-service"]
  N -->|/api/reports| M["Modération · moderation-service"]
  M -->|REST interne protégé · lire et masquer| A
  subgraph PG["PostgreSQL · une instance"]
    DA[("Annonces")]
    DM[("Modération")]
    DK[("Identité")]
  end
  A --> DA
  M --> DM
  K --> DK
```

Le navigateur reçoit le site depuis Nginx. Après connexion, il présente un jeton aux API protégées. Chaque API Spring Boot valide le jeton et contrôle les droits avec Spring Security. Un bouton caché dans Angular ne protège pas une route.

| Responsable | Décision dont il est propriétaire | Preuve à produire |
|---|---|---|
| Keycloak | Authentifier et attribuer les rôles | US02, puis vérifier le refus sans jeton dans l’API |
| Annonces | Propriété, titre, publication, retrait et visibilité | US01, US03, US04 et US08 |
| Modération | Recevabilité du signalement, doublon actif, décision | US05 à US07 |

Chaque service écrit dans sa propre base. Le contrôleur traduit HTTP, la couche application coordonne les appels et le domaine applique les règles. Nginx distribue les requêtes sans passerelle Java supplémentaire.

## 2. Comment disparaît une annonce signalée ?

```mermaid
sequenceDiagram
  actor R as Modérateur
  participant M as Modération
  participant A as Annonces
  actor V as Visiteur
  R->>M: Demander le masquage
  alt Rôle insuffisant
    M-->>R: 403
  else Décision autorisée
    M->>M: Enregistrer HIDE_PENDING et la décision
    M->>A: Demander le masquage par API interne
    alt Confirmation reçue
      A-->>M: Masquage confirmé
      M-->>R: Décision confirmée
      V->>A: Consulter le détail
      A-->>V: 404
    else Réponse perdue
      M->>M: Enregistrer HIDE_FAILED
      M-->>R: 503, relance explicite possible
    end
  end
```

Pour lire le parcours métier, le schéma omet Nginx et Angular. Si la réponse se perd, la relance doit retrouver la même décision. La [preuve #44](preuves/05/44/README.md) couvre la réponse perdue. La [recette #46](preuves/05/46/README.md) suspend le service, relance la décision et contrôle les données après redémarrage. Le classement simple laisse la visibilité intacte.

## 3. Comment une version arrivera-t-elle sur le poste ?

```mermaid
flowchart LR
  B["Branche de travail"] --> G["GitHub Actions"]
  G --> U["JUnit · règles métier"]
  G --> I["Testcontainers · API et PostgreSQL"]
  U --> Q["JaCoCo et SonarQube"]
  I --> Q
  Q -->|Contrôles réussis sur main| D["Docker puis Trivy"]
  D -->|Scan accepté| H["Images GHCR"]
  H -->|Choix manuel| K["Minikube · HTTPS"]
  K --> P["k6 et Prometheus"]
```

La première fonctionnalité doit associer un besoin à un test automatisé. En cas d’échec, conserver le résultat et relancer après correction. Le déploiement local reste manuel. Les seuils proposés et les mesures attendues figurent dans le [suivi CESI](02-SUIVI.md).

## 4. Limites du travail actuel

Le [test Docker](04-ESSAIS-KEYCLOAK.md) et le [test Minikube](06-HTTPS-MINIKUBE.md) portent sur l’identité. Le laboratoire de la partie 03 dispose de trois bases persistantes, de Keycloak et du Community Service. Nginx dessert la recette de la partie 04. La seconde API et la livraison restent à réaliser. Le paiement et les stocks sont hors du [périmètre du prototype](01-CONTEXTE.md).

## Partie 03 • architecture exécutée localement

~~~text
Bruno ou client HTTP
  ├─ 127.0.0.1:18081   Keycloak pme → base keycloak
  └─ 127.0.0.1:18080   Community Service → base annonces
                       Spring Security → contrôleur → service
                       domaine Listing → adaptateur JPA
PostgreSQL 17 sur 127.0.0.1:55432, volume pgdata
  └─ base moderation réservée, sans API de modération
~~~

Le port 18080 est celui du lancement manuel. Les tests choisissent un port libre. Le service vérifie la signature avec les clés publiques Keycloak, l’émetteur, l’audience et la validité temporelle du jeton. L’identité de l’auteur vient du sujet. Le domaine vérifie la propriété lors de chaque modification et retrait.

Le [contrat des annonces](contrats/annonces.yaml) définit la frontière HTTP et le [détail par Issue](parties/03-community.md) explique la séparation des responsabilités. En local, les clients techniques fonctionnent sur la boucle locale HTTP. Le déploiement cible conserve Nginx et HTTPS.

## Partie 04 • Routage Angular (#29 et #30)

~~~mermaid
flowchart LR
  B[Navigateur] -->|GET /| S[Serveur Angular local]
  S -->|HTML, JS, CSS et ressources locales| B
  subgraph Application Angular
    A[App] --> M[SiteHeader]
    M -->|RouterLink| R[RouterOutlet]
    A --> R
    R -->|chemin vide| H[Home]
    R -->|annonces| L[Listings]
    R -->|guide| G[Guide]
    R -->|autre chemin| N[NotFound]
    L & G & N --> P[PageLayout]
  end
  B --> A
~~~

`src/main.ts` initialise le composant racine. La liste de navigation dans `app.routes.ts` alimente le menu et définit les routes avec leurs titres. Le routeur affiche la page dans la zone principale. App y déplace le focus après un changement de page. SiteHeader gère le menu repliable et PageLayout harmonise les titres et introductions des pages intérieures. Les ressources graphiques sont servies localement. Le serveur de développement utilise le port 4200 et les tests le port 4329.

La #30 a établi la navigation. La #31 y ajoute une page protégée de session. Les #32 à #34 utilisent le [contrat des annonces](contrats/annonces.yaml). La #35 réunit les parcours sur une origine HTTPS.

## Partie 04 • Connexion et autorisations (#31)

~~~mermaid
sequenceDiagram
    actor V as Visiteur
    participant A as Angular et keycloak-js
    participant K as Keycloak
    participant C as Community Service
    V->>A: Connexion
    A->>K: Code demandé avec challenge PKCE S256
    V->>K: Identifiants sur le formulaire Keycloak
    K-->>A: Retour sur /session avec code et état
    A->>K: Code et vérificateur PKCE
    K-->>A: Jetons en mémoire
    A->>A: Lecture des rôles et garde de route
    opt Appel protégé du contrat
        A->>K: Renouvellement si nécessaire
        A->>C: Requête autorisée avec Bearer
        C->>C: Signature, émetteur, audience, date et rôle
        C-->>A: Résultat ou refus
    end
    V->>A: Déconnexion
    A->>K: Fin de session par POST
    K-->>A: Retour à la racine
~~~

Le client public `pme-angular` n’a aucun secret. En développement, les origines et les retours sont limités à 127.0.0.1 ou localhost sur le port 4200. La recette intégrée utilise uniquement https://localhost:18443. La route `/session` est réservée aux rôles de realm `membre` et `moderateur`. Le serveur reste responsable des droits. La lecture des annonces personnelles exige spécifiquement `membre`.

L’intercepteur Angular limite ses ajouts de jeton aux chemins relatifs du contrat des annonces. Pour la #31, le test local contrôle le contrat sur une instance Spring temporaire distincte. Voir la [recette OIDC](preuves/04/31/README.md).

| Contexte | Client | Émetteur local | Service |
|---|---|---|---|
| Projet avec realm configuré | Angular 4200 | http://127.0.0.1:18081/realms/pme | Community Service 18080 |
| Recette isolée de la #31 | Angular 4200 en configuration recette | http://127.0.0.1:18082/realms/pme | Processus de test 18083 |

Les deux configurations utilisent alternativement le port 4200. La recette isole le fournisseur d’identité. Le processus Spring utilise la base annonces existante pour le contrôle en lecture. La recette HTTPS ci-dessous dispose de ses propres bases.

## Partie 04 • HTTPS local (#35)

```mermaid
flowchart LR
  B["Navigateur"] -->|HTTPS localhost 18443| N["Nginx"]
  N -->|fichiers et config.json| A["Angular compilé"]
  N -->|/realms/pme/ et /resources/| K["Keycloak"]
  N -->|/api/listings| C["Community Service"]
  C -->|clés publiques| K
  K --> D[("PostgreSQL · keycloak")]
  C --> E[("PostgreSQL · annonces")]
```

Le projet Compose pme-https ne publie que Nginx en boucle locale. Il termine TLS et remplace les en-têtes de transfert. L’émetteur public du JWT reste https://localhost:18443/realms/pme. Spring récupère les clés publiques par le réseau privé Docker. Le serveur vérifie la signature, l’émetteur, l’audience, les rôles et la propriété. Les ports internes utilisent HTTP dans cette recette locale.

Le client public n’accepte que le retour /session et la déconnexion vers la racine de cette origine. Nginx refuse les origines étrangères, y compris les prérequêtes. La politique strict-origin conserve l’origine du formulaire Keycloak sans communiquer le chemin ni ses paramètres. Avec no-referrer, Edge envoyait une origine opaque et Nginx refusait le formulaire avec 403. L’API demeure protégée si un client omet Origin. La [procédure](../frontend/README.md) distingue ce montage local du futur déploiement.

Références de configuration [Keycloak derrière un proxy](https://www.keycloak.org/server/reverseproxy), [nom public](https://www.keycloak.org/server/hostname) et [en-têtes Nginx](https://nginx.org/en/docs/http/ngx_http_proxy_module.html).

## Partie 05 • Limites du service de modération

La [#37](preuves/05/37/README.md) introduit un deuxième processus Spring Boot avec son propre JAR, son propre Wrapper et sa propre vérification en CI. Il écoute par défaut sur 127.0.0.1:18084. Depuis la #42, Nginx relaie /api/reports vers ce service dans la recette HTTPS.

Les signalements et les décisions relèvent de Modération. Seul Annonces peut modifier la visibilité d’une annonce. La coopération depuis la #42 passe par une API interne authentifiée. La propriété des données reste séparée.

### Vérification interne d’une annonce (#42)

```mermaid
sequenceDiagram
    actor M as Membre
    participant N as Nginx
    participant R as Modération
    participant K as Keycloak
    participant A as Annonces
    M->>N: POST /api/reports avec jeton membre
    N->>R: Authentification et contrôle du rôle
    R->>K: client_credentials de moderation-internal
    K-->>R: Jeton technique destiné à community-service
    R->>A: GET /internal/listings/{id}
    A-->>R: Propriétaire de l’annonce visible ou 404
    R->>R: Contrôle du motif et de l’auto-signalement
    R-->>N: 201 si la création est acceptée
    N-->>M: Reçu sans identité personnelle
```

Le navigateur utilise une seule origine HTTPS. Les deux API reconnaissent chacune leur audience du jeton utilisateur. Annonces vérifie aussi l’identité du client technique (azp) avant d’autoriser l’appel interne. Le client confidentiel a uniquement le flux de compte de service. Nginx ne publie aucune route interne. Les échanges internes HTTP restent limités au réseau Docker de la recette locale.

Le projet Compose pme-moderation isole le nouvel import Keycloak du volume historique de pme-https. Consulter le [guide du service](../backend/moderation-service/README.md) et le [contrat des signalements](contrats/moderation.yaml).
