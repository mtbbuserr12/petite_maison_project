# #55 • Reprise après remplacement du pod Community

[Issue #55](https://github.com/mtbbuserr12/petite_maison_project/issues/55) · [Commit f97aea8](https://github.com/mtbbuserr12/petite_maison_project/commit/f97aea8) · [Partie 06](../../../parties/06-deploiement.md) · [Plan](../../../07-PLAN.md)

01/01/2027 • Branche `feature/55-recovery` depuis `c5fe5c4`.

Mesurer l’effet du remplacement d’un réplica sur les visiteurs. Le test porte sur le profil Minikube, la stratégie Recreate et le jeu de six annonces de la #54.

## Fichiers et responsabilités

`scripts/test-recovery.cjs` contrôle le namespace, les cinq composants et l’absence de charge active. Le script compare le contenu des annonces, l’identité du pod, l’image et le volume PostgreSQL. Il n’enregistre aucune donnée métier dans la trace.

## Reproduire

À la racine, garder ouvert le transfert web sur 19443. Définir NODE_EXTRA_CA_CERTS sur le certificat local puis lancer node scripts/test-recovery.cjs --restart-community uniquement en démonstration isolée. Terminer avec node scripts/test-https.cjs.

## Mesure du 1er janvier 2027

[Chronologie brute filtrée](reprise.json). Horloge monotone, en millisecondes après le lancement de la commande de redémarrage. La clé utc indique la fin en UTC. Les lectures sont séquentielles, espacées de 500 ms au minimum entre les débuts de requêtes, délai d’attente de 2 s.

| Point observé | Temps | Interprétation |
|---|---|---|
| Dernier 200 avant coupure | 0,527 s | Le site atteint encore le service. |
| Premier 502 | 1,037 s | Nginx est joignable, Community ne répond plus correctement. |
| Dernier échec | 18,896 s | Code 0 dans la trace, aucune réponse HTTP exploitable. |
| Retour HTTP 200 | 18,943 s | Premier des trois succès consécutifs. |
| Confirmation | 19,951 s | Troisième succès avec le même jeu de données. |

Cinq succès sur 27 observations pendant cette fenêtre volontairement centrée sur la panne, 21 réponses 502 et une erreur de transport. Les écarts entre les sondes limitent la précision. Le délai de 17,906 s est la différence entre le premier échec observable et le premier retour stable.

Le lancement sans option a d’abord échoué comme prévu, avant intervention. La commande autorisée exécute `kubectl --context minikube -n pme-demo rollout restart deployment/community`. Kubernetes recrée automatiquement le pod. Le contrôle final exige un nouvel identifiant, la même image, le même PVC et le même contenu. [Preuve complémentaire du remplacement de PostgreSQL](../52/README.md).

~~~powershell
$env:NODE_EXTRA_CA_CERTS = (Resolve-Path .local/minikube/localhost.crt).Path
node scripts/test-recovery.cjs --restart-community
node scripts/test-https.cjs
kubectl --context minikube -n pme-demo get deploy,pod,pvc
~~~


[PR #95 et contrôles](https://github.com/mtbbuserr12/petite_maison_project/pull/95) · [Issue précédente intégrée en c5fe5c4](https://github.com/mtbbuserr12/petite_maison_project/commit/c5fe5c4)

## Résultats

Pod remplacé, même image, même volume et six fiches identiques. Coupure observée de 17,906 s. Première réponse rétablie à 18,943 s après déclenchement, suivie de deux succès. Les 14 contrôles HTTPS passent après reprise.

Une seule répétition sur un nœud. Les sondes réduisent l’envoi vers un pod non prêt mais un réplica unique laisse une interruption. Aucune conclusion sur une panne du nœud, la restauration de sauvegarde ou la disponibilité mensuelle.

## Suite

Consolider les observations de sécurité et les risques résiduels en #56.
