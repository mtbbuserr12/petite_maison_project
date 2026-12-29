# #48 • Mesure de la qualité Java avec SonarQube et JaCoCo

[Issue #48](https://github.com/mtbbuserr12/petite_maison_project/issues/48) · [Commit 15a64ed](https://github.com/mtbbuserr12/petite_maison_project/commit/15a64ed) · [Partie 06](../../../parties/06-deploiement.md) · [Plan](../../../07-PLAN.md)

29/12/2026 • Branche `feature/48-sonarqube-jacoco` depuis `4718e99`.

Mesurer les lignes exécutables couvertes et la maintenabilité du nouveau code Java de chaque API. Séparer la référence Git, la version analysée et les mesures globales.

## Fichiers et responsabilités

`.github/workflows/quality.yml` exécute deux analyses indépendantes. `scripts/quality.cjs` prépare la référence, lance Maven, importe JaCoCo, attend les mesures et contrôle les seuils. `scripts/quality.test.cjs` vérifie les cas limites. Les fichiers JSON ci-dessous sont les sorties du premier essai.

## Reproduire

À la racine, lancer `node --test scripts/quality.test.cjs`. Sur une PR touchant les sources Java, leur configuration Maven ou le contrôle qualité, ouvrir Qualité Java dans GitHub Actions. Télécharger les deux artefacts quality et comparer les révisions head et base dans quality.json. Un changement de production est comparé à la base de la PR ou au commit précédent sur main.

## Comparaison de référence

Le [premier lancement de la PR](https://github.com/mtbbuserr12/petite_maison_project/actions/runs/52624283832) a contrôlé l’absence de modifications Java par rapport à main puis utilisé le commit `e902bfc`, antérieur au masquage et à la reprise. La révision synthétique de PR testée est `862449f` et le commit de la branche est `fece69f`. Le workflow permanent utilise la base Git effective. Les fichiers bruts indiquent les identifiants complets.

| Service | Lignes nouvelles mesurées | Lignes exécutables | Couverture de ces lignes | Note | Couverture globale SonarQube |
|---|---:|---:|---:|---|---:|
| [Community](community.json) | 54 | 14 | 100 % | A | 97,9 % |
| [Modération](moderation.json) | 77 | 18 | 88,9 % | A | 97,8 % |

Les deux lignes non couvertes de Modération constituent une marge de progression. Le contrôle échoue sous 80 % ou si la note est inférieure à A. Une analyse incomplète doit être examinée. Les rapports JaCoCo locaux de la #47 donnent les fractions précises sur tout le code. L’affichage SonarQube utilise une décimale.

## Choix d’exécution

Le poste local ne disposait que d’environ 1,1 Go de mémoire physique libre. Pour préserver Minikube, chaque job utilise un serveur SonarQube Community Build temporaire en boucle locale sur un runner GitHub hébergé. Chaque instance est initialisée avec des accès éphémères. Le script ne cible aucun serveur partagé. Les rapports de mesures et de couverture sont archivés avant l’arrêt.

[Prérequis de SonarQube](https://docs.sonarsource.com/sonarqube-community-build/server-installation/server-host-requirements) · [Analyse Maven](https://docs.sonarsource.com/sonarqube-community-build/analyzing-source-code/scanners/sonarscanner-for-maven)

[PR #88 et contrôles](https://github.com/mtbbuserr12/petite_maison_project/pull/88) · [Issue précédente intégrée en 4718e99](https://github.com/mtbbuserr12/petite_maison_project/commit/4718e99)

## Résultats

Quatre tests de seuils réussis. Comparaison historique de la #42 aux derniers changements métier, Community 14 lignes exécutables sur 14 couvertes et Modération 16 sur 18, soit 100 % et 88,9 %. Maintenabilité A des deux côtés. Aucun changement de production Java propre à la #48.

Le rapport historique illustre la mesure sur des changements réels. Sans nouvelle ligne exécutable, la couverture différentielle reste sans objet. Le serveur temporaire est réservé au runner GitHub, les rapports archivés assurent la traçabilité.

## Incident lors de la validation

Le [second lancement](https://github.com/mtbbuserr12/petite_maison_project/actions/runs/52627861131) a terminé les deux compilations et les deux envois SonarScanner. La lecture HTTP suivante a échoué avant réception des mesures. Le client ferme désormais chaque connexion et réessaie uniquement les lectures interrompues, avec au plus trois tentatives. Un cinquième test vérifie la récupération et l’absence de relance sur un refus HTTP. Les cinq tests locaux réussissent. La fusion reste conditionnée à la CI sur la dernière révision.

## Suite

Après validation, construire et démarrer les trois images applicatives en #49.
