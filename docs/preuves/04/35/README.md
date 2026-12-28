# #35 • Nginx et HTTPS local

[Issue #35](https://github.com/mtbbuserr12/petite_maison_project/issues/35) · [Fiche de développement](../../../parties/04-interface.md) · [Démarrage](../../../../frontend/README.md)

Branche `feature/35-nginx-https` depuis `07b815d` après la [PR #74](https://github.com/mtbbuserr12/petite_maison_project/pull/74).

Le navigateur utilise une seule origine HTTPS sur localhost:18443. Seul Nginx est publié. Le realm historique et ses données restent indépendants.

## Réalisation

`infra/compose.https.yaml` isole PostgreSQL, Keycloak, le JAR et Nginx. `infra/nginx/default.conf` dessert Angular, `/api/listings`, les ressources et le realm pme. `scripts/build-https.cjs` évite le verrou du JAR déjà utilisé sur Windows. `scripts/auth-recipe.cjs --https` limite les retours du client et prépare le certificat. `frontend/recette/browser.cjs` limite l’exception de confiance à la clé locale. Voir les [flux réseau](../../../05-ARCHITECTURE.md).

## Reproduire et vérifier

Depuis la racine, suivre « Démarrer en HTTPS » dans frontend/README.md. Exécuter `node scripts/test-https.cjs` avec le certificat local puis `node frontend/recette/session.cjs --https` pour vérifier les droits dans Edge.

21 tests Java, 53 tests Angular et 27 scénarios Edge réussis. Nginx valide. Liste 200, accès privé anonyme 401, origine étrangère 403. Connexion, renouvellement, publication et retrait vérifiés en HTTPS.

Le premier POST Keycloak a reçu 403. La politique strict-origin conserve l’origine du formulaire. Les origines opaques et étrangères restent refusées. Certificat auto-signé de recette.

[Session mobile via Nginx en HTTPS](moderateur.png)

### Contrôles complémentaires

- `docker @c exec -T web nginx -t` valide la syntaxe. Le premier démarrage de Keycloak a nécessité plusieurs minutes de migrations. Le script attend les deux services avant de tester les routes.
- Le premier contrôle a repéré un double en-tête nosniff. Nginx en émet désormais un seul. Le nom public reste localhost malgré les en-têtes de transfert fournis par le client.
- Les accès à /admin/, /internal/, /actuator/health, /realms/master/ et /api/unknown donnent 404. L’origine null, l’origine étrangère et sa prérequête OPTIONS donnent 403.
- Les requêtes personnelles donnent 401 sans session, 403 pour le modérateur et 200 pour le membre. Les identifiants invalides sont refusés. Après renouvellement, le propriétaire obtient 201, 200 et 204. Le second membre reçoit 403 en modification et en retrait. La fiche retirée répond 404.
- La compilation initiale a rencontré un JAR verrouillé. La copie de compilation évite d’arrêter le serveur existant. Les scripts Node fonctionnent sans modifier la politique PowerShell.
