# #50 • Contrôles des dépendances, des images et des secrets

[Issue #50](https://github.com/mtbbuserr12/petite_maison_project/issues/50) · [Commit b0d20c3](https://github.com/mtbbuserr12/petite_maison_project/commit/b0d20c3) · [Partie 06](../../../parties/06-deploiement.md) · [Plan](../../../07-PLAN.md)

30/12/2026 • Branche `feature/50-security-scans` depuis `e188eab`.

Bloquer les images présentant une alerte critique ou un secret détecté et surveiller les dépendances sur les PR, sur main et chaque lundi. Une absence de rapport empêche aussi la validation.

## Fichiers et responsabilités

`.github/workflows/security.yml` sépare les quatre contrôles. `scripts/check-delivery.cjs` exporte la révision Git ou sauvegarde chaque image par son identifiant et limite les rapports aux résultats utiles. `scripts/check-delivery.test.cjs` vérifie les seuils et le filtrage. Les Dockerfile de frontend et des deux services appliquent les correctifs Alpine.

## Reproduire

À la racine, lancer `node --test scripts/check-delivery.test.cjs` puis `node scripts/check-delivery.cjs sources`. Construire les trois images selon la #49 puis lancer le même script avec la cible community, moderation ou web et le nom de l’image comme second argument. Relire les rapports filtrés dans .local/checks/ pour la révision testée.

## Mesures avant et après correction

| Cible | Alertes critiques avant | Alertes élevées avant | Critiques après | Élevées après | Secrets détectés après |
|---|---:|---:|---:|---:|---:|
| [Community](community.json) | 0 | 19 | 0 | 0 | 0 |
| [Modération](moderation.json) | 0 | 19 | 0 | 0 | 0 |
| [Interface](web.json) | 5 | 34 | 0 | 0 | 0 |
| [Sources suivies](sources.json) | Non mesuré | Non mesuré | 0 | 0 | 0 |

Les chiffres représentent des occurrences par cible. Les [contrôles avant correction](https://github.com/mtbbuserr12/petite_maison_project/actions/runs/52632985224) ont bloqué la livraison. Le [contre-test](https://github.com/mtbbuserr12/petite_maison_project/actions/runs/52634111366) porte sur la révision de PR `4eb2f37` construite à partir de `b0d20c3`. Les fichiers JSON contiennent les identifiants des images analysées et du scanner.

### Corrections vérifiées

- Première exécution interrompue par une référence de scanner incorrecte et une réponse 429 de Maven Central. La référence de Trivy 0.77.0 est verrouillée par empreinte et testée. La construction dispose d’une seconde tentative après une minute.
- L’analyse de l’export Git utilise les données disponibles localement et le verrou npm. Les dépendances Java effectivement embarquées sont aussi examinées dans les images. Les dépendances Maven limitées aux tests restent une limite de cette analyse hors ligne.
- Les alertes critiques de la version web initiale concernaient Nginx et Brotli. Le site utilise désormais Nginx non privilégié 1.31.6 en version allégée. Les trois environnements d’exécution mettent à jour les paquets de leur branche Alpine durant la construction. Réexaminer chaque image construite avant publication.

### Rejouer

Depuis la racine et après la [construction de la #49](../49/README.md), utiliser l’étiquette locale de la version à contrôler.

~~~powershell
node --test scripts/check-delivery.test.cjs
node scripts/check-delivery.cjs sources
foreach ($target in 'community','moderation','web') {
  node scripts/check-delivery.cjs $target "pme/${target}:$env:PME_TAG"
  if ($LASTEXITCODE) { throw "Vérifier $target" }
}
~~~

Le code de sortie 1 bloque la livraison sur une alerte critique ou un secret. Le code 2 signale un contrôle inexploitable. Les autres alertes doivent être examinées et priorisées. Les rapports bruts ne sont pas publiés. [Version officielle du scanner](https://github.com/aquasecurity/trivy/releases/tag/v0.77.0).

[PR #90 et contrôles](https://github.com/mtbbuserr12/petite_maison_project/pull/90) · [Issue précédente intégrée en e188eab](https://github.com/mtbbuserr12/petite_maison_project/commit/e188eab)

## Résultats

Quatre tests de politique réussis. Les cinq alertes critiques de l’image web ont disparu après correction. Les scans des trois images et des sources ne remontent plus d’alerte critique ou élevée ni de secret. Recettes HTTPS, API et interface réussies après reconstruction.

La mesure est datée et dépend des bases du scanner. Le contrôle porte sur les trois images applicatives et les sources Git. Il ne couvre ni l’historique Git, ni les services tiers, ni les fichiers locaux exclus. Les paquets Alpine évoluent entre deux constructions.

## Suite

Après validation, automatiser le contrôle des versions et la livraison privée dans GHCR en #51.
