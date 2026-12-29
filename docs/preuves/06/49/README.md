# #49 • Construction et démarrage des trois images applicatives

[Issue #49](https://github.com/mtbbuserr12/petite_maison_project/issues/49) · [Commit 9825073](https://github.com/mtbbuserr12/petite_maison_project/commit/9825073) · [Partie 06](../../../parties/06-deploiement.md) · [Plan](../../../07-PLAN.md)

29/12/2026 • Branche `feature/49-docker-images` depuis `c22f9e9`.

Construire les deux services et le site à partir des sources, puis exécuter les mêmes parcours sans monter de JAR ou de répertoire dist. Le navigateur garde le port HTTPS 18443.

## Fichiers et responsabilités

Les Dockerfile et .dockerignore de `backend/community-service/`, `backend/moderation-service/` et `frontend/` limitent les entrées et séparent compilation et exécution. `infra/compose.images.yaml` surcharge la recette `infra/compose.https.yaml`. `infra/nginx/default.conf` écoute sur 8443 en interne. Les certificats, les adresses et les paramètres de connexion restent externes.

## Reproduire

Depuis la racine, démarrer la recette HTTPS de frontend/README.md puis ajouter la surcharge infra/compose.images.yaml. Utiliser Docker Compose récent pour les directives !reset et !override. Contrôler les images avec `docker compose config --images` sur les deux fichiers puis lancer les tests HTTPS et de modération.

Depuis la racine, avec PostgreSQL et Keycloak de la recette déjà disponibles, exécuter chaque commande après réussite de la précédente. La version utilisée pour la recette était Compose 5.8.1.

~~~powershell
$env:PME_TAG = git rev-parse --short HEAD
$c = @('compose','--env-file','.local/dev.env','-f','infra/compose.https.yaml','-f','infra/compose.images.yaml')
docker @c config --images
docker @c build community moderation web
docker @c up -d --no-deps --no-build --pull never community moderation web
$env:NODE_EXTRA_CA_CERTS = (Resolve-Path .local/https/localhost.crt).Path
node scripts/test-https.cjs
node frontend/recette/reports.cjs
node frontend/recette/moderation.cjs
~~~

Pour revenir au montage des JAR locaux, utiliser `docker compose --env-file .local/dev.env -f infra/compose.https.yaml up -d`. Les fichiers locaux de la recette doivent toujours être présents.

## Reproductibilité

Les images de base sont verrouillées par empreinte. Les deux compilations locales portent les étiquettes test-49 et rebuild-49. Pour comparer une nouvelle construction sans écraser la première, changer PME_TAG et relancer `docker @c build --no-cache`. Le cache des dépendances peut être réutilisé. Dans chaque image Java, comparer le résultat de `sha256sum /app/service.jar`. Dans le site, depuis /usr/share/nginx/html, calculer `find . -type f | sort | xargs sha256sum | sha256sum`.

| Contenu | Empreinte SHA-256 commune |
|---|---|
| Community | `d9168f9bcd1a543d2db8d454b2a63619dd07ad5517a664c6cf827517e0a6e1f9` |
| Modération | `d8c9729c1d8425e3efcf137ee66e96a7a727ebd06db1940ad579d68941867f83` |
| Web | `a5ed658017cda660c68d2f0be9e20ae409a2a95d14a33990f6fb1517d1db70cf` |

[PR #89 et contrôles](https://github.com/mtbbuserr12/petite_maison_project/pull/89) · [Issue précédente intégrée en c22f9e9](https://github.com/mtbbuserr12/petite_maison_project/commit/c22f9e9)

## Résultats

Deux constructions, dont une sans cache de couches, ont produit des JAR et des fichiers web identiques. Les API tournent sous le compte 10001 et Nginx sous le compte 101. TLS, routage, tests API et parcours Angular de modération réussis.

Les empreintes comparées concernent le contenu applicatif. Les métadonnées et attestations peuvent modifier les identifiants des images. PostgreSQL et Keycloak conservent leurs volumes. Aucune publication durant cette étape.

## Suite

Après validation, vérifier les dépendances, les secrets et les images en #50.
