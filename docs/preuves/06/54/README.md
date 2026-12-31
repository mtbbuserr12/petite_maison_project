# #54 • Charge HTTPS avec k6 et mesure du p95

[Issue #54](https://github.com/mtbbuserr12/petite_maison_project/issues/54) · [Commit af6af40](https://github.com/mtbbuserr12/petite_maison_project/commit/af6af40) · [Partie 06](../../../parties/06-deploiement.md) · [Plan](../../../07-PLAN.md)

01/01/2027 • Branche `feature/54-load-tests` depuis `cddba32`.

Comparer les lectures de la liste et des fiches sur six annonces fictives. Les deux phases mesurées excluent les 20 secondes de préchauffage et la préparation. La cible du projet est un p95 inférieur à 500 ms.

## Fichiers et responsabilités

Dans `tests/k6/`, seed.cjs ajoute les livres manquants via le compte de recette. lectures.js alterne liste et détail, vérifie le statut, le nombre et l’identité des fiches et applique les seuils. job.yaml borne la durée et les ressources sans jeton Kubernetes. run.ps1 injecte le certificat public, démarre un job unique et conserve les résultats locaux. `scripts/test-stability.ps1` distingue les cinq déploiements du job de mesure.

## Reproduire

Depuis la racine, garder le transfert HTTPS pour préparer le jeu avec node tests/k6/seed.cjs et NODE_EXTRA_CA_CERTS. Exécuter les commandes de tests/k6/run.ps1. Si le poste bloque les scripts PowerShell, sélectionner les commandes vérifiées dans VS Code et les envoyer au terminal sans changer la politique.

~~~powershell
docker pull grafana/k6:2.4.0
docker image inspect grafana/k6:2.4.0 --format '{{index .RepoDigests 0}}'
minikube -p minikube image load grafana/k6:2.4.0 --daemon
$env:NODE_EXTRA_CA_CERTS = (Resolve-Path .local/minikube/localhost.crt).Path
node tests/k6/seed.cjs
.\tests\k6\run.ps1
~~~

Image mesurée `grafana/k6@sha256:d41bb79cd8de5a7ad619b53570e3712633e8bff0937010a5c6c57a4747e7a276`. L’exécution directe du fichier a été bloquée par la politique Windows. Les commandes ont été exécutées dans le terminal. Le deuxième passage de seed.cjs n’a ajouté aucune annonce. Le Job utilise le DNS TLS localhost et dirige le trafic directement vers le service web sur 443. La validation TLS reste active. Aucun transfert Windows dans le chemin de charge.

## Mesures

[Sortie k6](k6.txt) · Job pme-k6-hr5pn, du 31/12/2026 à 23 h 02 min 31 s UTC au 31/12 à 23 h 05 min 35 s UTC. En France, le 1er janvier. Version applicative c5dfe21.

| Phase | Durée | Lectures | Débit sur la phase | Moyenne | Médiane | p95 | Maximum | Erreurs |
|---|---|---|---|---|---|---|---|---|
| 1 utilisateur | 30 s | 59 | 1,97/s | 11,14 ms | 8,58 ms | 19,72 ms | 56,34 ms | 0 |
| 10 utilisateurs | 120 s | 2 360 | 19,67/s | 7,87 ms | 5,09 ms | 15,83 ms | 187,23 ms | 0 |

La pause entre requêtes est de 500 ms par utilisateur. Les compteurs k6 affichent également un débit rapporté à toute l’exécution. Le tableau divise chaque compteur par la durée nominale de sa phase. Total incluant la préparation et la chauffe, 2 498 requêtes HTTP, zéro échec. La référence à un utilisateur comporte peu de valeurs et précède la charge. Elle ne démontre pas qu’augmenter la concurrence réduit la latence.

![Débit Prometheus sur sept minutes](prometheus.png)

Prometheus mesure près de 20 lectures/s sur 45 secondes, sondes et contrôles parallèles compris. Pendant le plateau, Community utilisait 218 mCPU et 303 Mio, le client 29 mCPU et 15 Mio. Minikube consommait 7,341 Gio sur 8. Il s’agit d’échantillons, pas de maxima.

[PR #94 et contrôles](https://github.com/mtbbuserr12/petite_maison_project/pull/94) · [Issue précédente intégrée en cddba32](https://github.com/mtbbuserr12/petite_maison_project/commit/cddba32)

## Résultats

À 10 utilisateurs sur 120 s, 2 360 lectures, 19,67 par seconde, p95 de 15,83 ms et zéro erreur. Les 2 497 vérifications de contenu passent. Sept observations HTTPS et cinq pods stables pendant et après la charge.

Données limitées, sans écriture concurrente. Le client et la cible partagent le nœud. Les temps HTTP excluent le rendu Angular et les négociations initiales. Une seule série ne permet pas de déduire une capacité de production.

## Suite

Tester la reprise automatique d’un pod PME et mesurer la durée d’indisponibilité en #55.
