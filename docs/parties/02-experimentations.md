# Partie 02 — Expérimentations Keycloak et Kubernetes

[Sommaire des six parties](../SOMMAIRE.md) · [Plan complet](../07-PLAN.md) · [Matrice CESI](../08-VALIDATION-CESI.md)

**Historique.** Les constats techniques sont distincts du statut administratif des tickets.

| Issue | Étape | Travail | Livrable et constat |
|---|---|---|---|
| [#16](https://github.com/mtbbuserr12/petite_maison_project/issues/16) | Tester Keycloak | Vérifier découverte OIDC, deux rôles et mauvais mot de passe en HTTPS. | scripts/essai-keycloak.cjs et 04-ESSAIS-KEYCLOAK.md. Après le premier 401, les comptes fictifs obtiennent 200 et le refus attendu est 400 sans jeton. |
| [#17](https://github.com/mtbbuserr12/petite_maison_project/issues/17) | Tester Minikube | Vérifier TLS, droits du compte de service et remplacement d’un pod. | 06-HTTPS-MINIKUBE.md. Une sonde de disponibilité corrige un démarrage déclaré trop tôt. Deux pods successifs testés et retour HTTP contrôlé. |
| [#18](https://github.com/mtbbuserr12/petite_maison_project/issues/18) | Consigner les décisions | Comparer Docker et Kubernetes et documenter les limites. | 02-SUIVI.md et 05-ARCHITECTURE.md. La mémoire proche de la limite a conduit à isoler le premier essai HTTPS. #18 reste en Testing. |

## Rejouer sans confondre les environnements

Relire [le protocole Docker](../04-ESSAIS-KEYCLOAK.md) et [le protocole Minikube](../06-HTTPS-MINIKUBE.md) avant de rejouer les essais. Depuis la racine avec le cluster de laboratoire actif, vérifier le déploiement, puis la disponibilité et les redémarrages.

~~~powershell
kubectl --context minikube -n pme-essai rollout status deployment/identite --timeout=600s
kubectl --context minikube -n pme-essai get pods
~~~

Les observations du 17 décembre démontrent la découverte, les refus et la reprise de service. Le laboratoire était éphémère. Le contrôle des comptes persistants est documenté en [#24](03-community.md#issue-24).
