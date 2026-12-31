# #57 • Plan de remédiation et isolation réseau

[Issue #57](https://github.com/mtbbuserr12/petite_maison_project/issues/57) · [Commit 968e3af](https://github.com/mtbbuserr12/petite_maison_project/commit/968e3af) · [Partie 06](../../../parties/06-deploiement.md) · [Plan](../../../07-PLAN.md)

01/01/2027 • Branche `feature/57-remediation-plan` depuis `f2ce934`.

Réduire les flux entrants autorisés dans le cluster partagé. Prioriser les autres risques selon leur impact et leur exposition. Distinguer les correctifs appliqués des actions proposées avant une ouverture externe.

## Fichiers et responsabilités

`infra/k8s/base/ingress.yaml` et la base Kustomize ajoutent trois politiques. `scripts/audit.cjs` contrôle les sélecteurs actifs. `tests/k6/run.ps1` exige la configuration k6 vérifiée dans containerd.

## Reproduire

Depuis la racine, contrôler le rendu Kustomize puis appliquer uniquement les trois nouvelles politiques dans pme-demo. Rejouer les scripts d’audit, HTTPS, modération, supervision et charge. Les commandes et les responsables figurent dans docs/preuves/06/57/.

## Décisions et responsables proposés

Base de départ J0 au 1er janvier 2027. Les rôles correspondent à l’organisation cible de l’entreprise fictive. Pour le prototype individuel, la responsable du projet conserve les décisions. L’ordre combine l’impact, l’exposition réelle et l’effort. Une échéance proposée ne constitue pas un engagement réalisé.

| Priorité et risque | Décision et justification | Pilote et échéance | Vérification de sortie |
|---|---|---|---|
| P1 · publication involontaire | Conserver la livraison locale. Un envoi vers un registre public pourrait divulguer le code embarqué. | Lead DevOps, dès maintenant, puis avant toute évolution de la livraison | Tests de livraison locale, aucun droit packages:write ni ancienne exécution relancée. Le retrait historique est documenté en #51. |
| P1 · exposition interservices | Appliquer les trois politiques supplémentaires. Réduire les clients autorisés évite de donner à tout le cluster un accès aux interfaces de données. | Développement et exploitation, J0, réalisé sur Minikube | Quatre sélecteurs en place, parcours autorisés, contrôle négatif depuis Nginx et collecte Prometheus. |
| P1 · identité et secrets | Avant toute ouverture externe, quitter le mode développement, provisionner des certificats reconnus, limiter les droits aux Secrets et vérifier leur chiffrement au repos. Prévoir rotation et révocation des comptes de démonstration. | Référent sécurité et exploitation, avant préproduction, cible J+7 | Attester le mode de démarrage, vérifier la politique de stockage, rejouer les refus puis une rotation en environnement isolé sans valeur en log. |
| P1 · sauvegarde non prouvée | Préparer sauvegarde chiffrée hors nœud et restauration isolée. Le PVC a survécu au remplacement du pod mais pas de test de perte du disque. | Exploitation et DBA, J+14 | Comparer les tables après restauration et relever délai et ancienneté des données. |
| P2 · indisponibilité | Prévoir capacité mesurée, deux réplicas API répartis et mise à jour progressive sur une infrastructure dimensionnée. Ne pas ajouter de pods sur ce profil partagé proche de sa limite. | Infrastructure et Lead Dev, J+21 | Rejouer la #55 et comparer aux 17,906 s, puis la #54. Cible proposée, aucune erreur pendant le roulement des API. |
| P2 · confiance interne | Isoler les droits de modification des labels, étudier chiffrement interne et règles de sortie. Le filtrage actuel reste limité aux entrées et dépend du CNI. | Référent sécurité, J+21 | Matrice autorisé/refusé avec clients contrôlés, audit RBAC, certificats et continuité DNS. |
| P2 · traçabilité limitée | Journaliser les décisions, codes HTTP et identifiants de corrélation sans corps, paramètres sensibles ni jetons. Limiter l’accès et fixer une rétention. | Lead Dev et exploitation, J+14 | Reconstituer une décision fictive puis vérifier les journaux avec des marqueurs de test. |
| P2 · dépendances | Maintenir les scans hebdomadaires et étendre le suivi aux images tierces. L’empreinte de k6 est désormais comparée avant son lancement. | DevSecOps, avant chaque livraison et revue hebdomadaire | Contrôle d’identité, revue des alertes, reconstruction et nouvelle recette si mise à jour. |

## Changements appliqués et contre-tests

| Flux entrant | Sources autorisées par les règles de pme-demo |
|---|---|
| PostgreSQL | Les deux API et Keycloak |
| Keycloak | Les deux API et Nginx |
| Nginx | Pod de charge étiqueté pme-k6, accès local par transfert du nœud pour la démonstration |
| API métier | Nginx et Modération, autorisations métier toujours contrôlées dans Spring |
| Collecte API | Prometheus du namespace monitoring uniquement |

Les règles avec podSelector seul s’appliquent aux pods du même namespace. Les autorisations sont additives. Le contrôle automatisé exige quatre politiques et vérifie les sélecteurs pour détecter une dérive. Les chemins réseau ne remplacent pas le contrôle des rôles et du propriétaire. [Référence Kubernetes](https://kubernetes.io/docs/concepts/services-networking/network-policies/).

Le nouveau contrôle a d’abord refusé la configuration à une seule politique. Après validation serveur et application dans pme-demo, les cinq composants restent prêts. Depuis Nginx, la lecture de la liste réussit et la collecte directe de Community expire après quatre secondes. Les deux séries up valent 1 depuis Prometheus. Les dix panneaux renvoient des mesures, dont 0,105 requête/s côté Modération et 1,175 côté Community sur un échantillon de deux minutes.

~~~powershell
$k = @('--context=minikube','-n','pme-demo')
kubectl @k apply --dry-run=server -k infra/k8s/overlays/minikube
kubectl @k apply -f infra/k8s/base/ingress.yaml
kubectl @k get networkpolicy
$env:PME_MINIKUBE = '1'
$env:NODE_EXTRA_CA_CERTS = (Resolve-Path .local/minikube/localhost.crt).Path
node scripts/audit.cjs c5dfe2188c066d6279b4d6c27a83a05b2513ad1a
node scripts/test-https.cjs
node frontend/recette/reports.cjs
node scripts/test-monitoring.cjs
kubectl @k exec deployment/web -- wget -q -T 5 -O /dev/null http://community:8080/api/listings
# Refus attendu, puis confirmer la disponibilité depuis Prometheus.
kubectl @k exec deployment/web -- wget -T 4 -t 1 -O /dev/null http://community:9091/actuator/prometheus
~~~

Conserver les transferts 19443 et 19090 documentés en [#53](../53/README.md). [Audit initial de la #56](../56/README.md). Le contrôle historique de la #56 porte sur une politique. Sur la révision actuelle, utiliser le script renforcé et attendre quatre politiques.

[Contre-test k6](k6.txt). Job pme-k6-8xmkd. Une lecture à un utilisateur donne un p95 de 22,06 ms sur 59 échantillons. À dix utilisateurs, 19,75 lectures/s sur 120 secondes, 2 507 contrôles réussis toutes phases confondues. Les cinq composants sont prêts après la mesure. L’écart avec la #54 ne suffit pas à attribuer un gain aux règles réseau.

[PR #97 et contrôles](https://github.com/mtbbuserr12/petite_maison_project/pull/97) · [Issue précédente intégrée en f2ce934](https://github.com/mtbbuserr12/petite_maison_project/commit/f2ce934)

## Résultats

16 tests Node réussis. Ancienne configuration refusée, quatre politiques vérifiées après correction. Lecture métier permise depuis Nginx et collecte directe bloquée. Deux API supervisées. Sur 120 s à 10 utilisateurs, 2 370 lectures, p95 de 9,69 ms et zéro erreur.

Le filtrage dépend des labels et du CNI. Le certificat local et le mode de développement restent limités au prototype. Les mesures de disponibilité et les risques résiduels restent à présenter.

## Suite

En #58, préparer la livraison locale et la soutenance, vérifier les critères et les limites de preuve.
