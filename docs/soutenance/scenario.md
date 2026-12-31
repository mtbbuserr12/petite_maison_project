# Soutenance • La Petite Maison de l’Épouvante

[Installation et tests](installation.md) · [Exigences et preuves](matrice.md) · [Compétences et atelier](competences.md) · [Journal PDF](../suivi/Journal.pdf) · [Sommaire](../SOMMAIRE.md)

**Fil conducteur.** Un don publié par un membre peut être signalé, puis masqué par un modérateur. Comment empêcher une autre personne de le retirer, prouver la décision et mesurer la disponibilité du catalogue ?

## 20 minutes devant un jury technique

| Temps | Décision à expliquer | Démonstration ou preuve |
|---|---|---|
| 0–2 min | Limiter la V1 au don et à l’échange modérés. Écarter vente, stocks et chat du prototype. | [Contexte](../01-CONTEXTE.md) et [US avec critères](../preuves/06/47/README.md) |
| 2–5 min | Répartir les responsabilités, former les juniors aux droits et choisir quatre indicateurs pour détecter les régressions. | [Matrice](matrice.md) et schéma du pipeline ci-dessous |
| 5–8 min | Justifier Keycloak et Minikube avec les deux essais. Montrer les frontières de confiance et les bases séparées. | [Protocole identité](../04-ESSAIS-KEYCLOAK.md), [essai HTTPS](../06-HTTPS-MINIKUBE.md) et schéma réseau |
| 8–12 min | Démontrer les droits dans la V1 réelle. | Scénario ci-dessous, onglets déjà connectés séparément. Montrer les statuts HTTP sans les en-têtes. |
| 12–16 min | **Lancer k6 en direct**. Pendant la chauffe et le plateau, expliquer la différence entre durée HTTP et latence serveur. | [Mode opératoire](installation.md), [courbe](../preuves/06/54/prometheus.png) et [mesure après correction](../preuves/06/57/k6.txt) |
| 16–18 min | Expliquer la récupération mesurée, le risque du réplica unique et la nécessité de tester une restauration. | [Trace de reprise](../preuves/06/55/reprise.json) et [audit](../preuves/06/56/README.md) |
| 18–20 min | Prioriser l’isolation, les secrets et la continuité. Séparer ce qui a été corrigé des prérequis d’ouverture. | [Décisions, responsables et échéances](../preuves/06/57/README.md). Conclure sur le périmètre démontré. |

## Démonstration en trois sessions isolées

1. **Visiteur**. Ouvrir le catalogue puis une fiche. Montrer l’absence d’action privée et le refus 401 sur la file. Garder la page pour le contrôle final.
2. **Membre propriétaire**. Publier deux offres fictives dédiées à la démo. Modifier la première dans « Mes annonces », puis confirmer son retrait définitif. Vérifier la disparition et le 404 par l’ancienne adresse. Conserver la seconde pour la modération. Ne pas toucher aux six titres de charge.
3. **Autre membre**. Signaler la seconde offre. Évoquer les deux refus 403 de modification et retrait et le doublon 409 avec la [recette #52](../preuves/06/52/README.md). Réutiliser la session du visiteur après connexion, puis se déconnecter.
4. **Modérateur**. Ouvrir la file dans la troisième session, examiner le motif et masquer la seconde offre. Comme visiteur, recharger son URL et constater le 404. Vérifier qu’une autre offre reste visible.
5. Avant k6, vérifier le retour aux six fiches témoins. Rapporter le nombre de lectures, les erreurs, le p95, la durée et la concurrence du jour. Distinguer les résultats en direct de ceux des deux campagnes historiques.

![Confirmation du masquage en recette](../preuves/06/52/hide.png)

## Architecture observée dans pme-demo

```mermaid
flowchart TB
  U["Navigateur • Angular"] -->|"HTTPS 19443 • transfert local"| W["Nginx • site et proxy TLS"]
  W -->|"OIDC • code et PKCE"| K["Keycloak • realm pme"]
  W -->|"/api/listings"| C["Community • Spring Boot"]
  W -->|"/api/reports"| M["Moderation • Spring Boot"]
  M -->|"REST interne • identité de service"| C
  C -.->|"Clés de validation JWT"| K
  M -.->|"Clés et identité technique"| K
  subgraph P["PostgreSQL 17 • volume pgdata"]
    A[(annonces)]
    R[(moderation)]
    I[(keycloak)]
  end
  C --> A
  M --> R
  K --> I
  G["Grafana"] -->|"PromQL"| S["Prometheus"]
  S -->|"9091 • Actuator"| C
  S -->|"9091 • Actuator"| M
```

[Deux vues Draw.io](../PME-Microservices.drawio) · [Déploiements](../../infra/k8s/base/deployments.yaml) · [Proxy](../../infra/nginx/default.conf). Le proxy filtre les routes externes. Spring vérifie les jetons et les autorisations. Community possède l’état de publication. Moderation possède la décision, sans accès SQL aux annonces. Le TLS se termine sur Nginx. Les politiques réseau filtrent les flux internes en clair.

## Du ticket à la recette

```mermaid
flowchart TD
  A["Issue • acteur, critère, refus attendu"] --> B["Branche depuis main • diff et tests locaux"]
  B --> C["Pull Request • GitHub Actions"]
  C --> D["ci.yml • Maven verify x2 • JUnit, PostgreSQL, JaCoCo"]
  C --> E["ci.yml • Node, Angular, Playwright • rapports XML"]
  C --> F["security.yml • Trivy • sources et 3 images"]
  C --> G["quality.yml si chemins concernés • SonarQube et JaCoCo"]
  D --> H{"Résultats et revue validés ?"}
  E --> H
  F --> H
  G --> H
  H -->|Non| B
  H -->|Oui| J["Fusion • main et contrôle du SHA"]
  J --> L["Étape locale explicite • construction des 3 images et nouveaux scans"]
  L --> N["Empreintes vérifiées • import dans containerd Minikube"]
  N --> O["Déploiement progressif • sondes • HTTPS • parcours réels"]
  O --> Q["Prometheus, k6, reprise, audit et contre-tests"]
  Q --> T["Décision documentée et ZIP local"]
```

La CI archive les rapports. La machine locale reconstruit les images à partir d’une révision identifiée et vérifie leur présence sur le nœud. Les scans de CI et les empreintes locales ont des portées distinctes. En cas de panne, suspendre la livraison, identifier l’écart et vérifier la compatibilité des migrations avant de redéployer une révision déjà contrôlée.

## Préparer 15 minutes d’échanges

| Question | Réponse à défendre |
|---|---|
| Pourquoi deux services ? | Séparer l’état des annonces des décisions de modération. Le coût est un appel réseau qui peut échouer. Montrer la [reprise de décision](../preuves/05/46/README.md). |
| Pourquoi vérifier le propriétaire côté API ? | Masquer un bouton n’empêche pas un appel direct. Le sujet authentifié est confronté au propriétaire enregistré. |
| Les deux types de tests sont-ils prouvés ? | Ouvrir les rapports unitaires et d’intégration de la même exécution. Ajouter les rapports Angular et navigateur. Distinguer le scénario simulé en CI de la recette avec le vrai Keycloak. |
| L’application supporte-t-elle 100 utilisateurs ? | La campagne porte sur dix lecteurs pendant deux minutes et six fiches. Prévoir des paliers, des écritures et un générateur séparé avant toute extrapolation. |
| Un pod prêt garantit-il la disponibilité ? | Le remplacement a entraîné 17,906 s de coupure. Un nœud et un réplica imposent une limite. Le PVC ne remplace pas une sauvegarde testée. |
| Comment traiter l’incident de registre ? | Présenter le [retrait vérifié](../preuves/06/51/README.md), l’incertitude sur d’éventuelles copies et le passage à l’import local. Ne pas relancer l’ancien workflow. |

## Checklist avant de présenter

- [ ] Répéter avec chronomètre, vérifier les 20 minutes et réserver 15 minutes aux questions.
- [ ] Vérifier le SHA, l’archive, les cinq réplicas prêts, le PVC lié, les tunnels et la date du certificat.
- [ ] Préparer trois profils de navigation séparés. Saisir les accès hors projection. Fermer les onglets sensibles, masquer les notifications.
- [ ] Vérifier les deux cibles Prometheus, ouvrir Grafana avec une connexion personnelle et vérifier les panneaux à l’écran.
- [ ] Vérifier les six titres, le client k6 importé et l’absence de tâche de charge active. Garder la commande prête. Ne pas déclencher de panne en parallèle.
- [ ] Précharger les preuves et la vidéo locale de secours. La vidéo est un montage de captures, pas une exécution en direct.
- [ ] Si la grille est disponible, rapprocher chaque libellé de la matrice. Signaler les points restant à démontrer.
