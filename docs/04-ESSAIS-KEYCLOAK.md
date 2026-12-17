# Étape 2 · Identité et HTTPS · 17/12/2026

## 1. Question et périmètre

Pour préparer US02, vérifier qu’un client peut reconnaître le serveur Keycloak, obtenir une réponse pour deux comptes fictifs et constater le refus d’un mauvais mot de passe. Pour US06, vérifier que le rôle de modération est absent du compte membre. Le contrôle des permissions par les futures API reste à réaliser.

Toutes les commandes ci-dessous partent de la racine du dépôt dans PowerShell. Les résultats du premier déploiement figurent dans le [journal Minikube](02-SUIVI.md). Le tableau de la section 4 sépare les attentes des observations.

## 2. Mesurer avant de déployer

Commandes exécutées pour vérifier le déploiement existant et mesurer le conteneur qui héberge le cluster.

~~~powershell
kubectl --context minikube -n pme-essai get deployment,pods,svc
docker stats minikube --no-stream --format '{{.MemUsage}} {{.CPUPerc}}'
~~~

Un pod prêt sur un, aucun redémarrage, service interne sur 8080. Docker indique 7,585 Gio sur 8 et 123,45 % de CPU pour l’ensemble du nœud. Cette mesure ponctuelle inclut les autres charges du cluster. Elle ne permet pas d’attribuer la consommation à Keycloak.

Le premier essai a validé le certificat de l’API Kubernetes. Le proxy communiquait ensuite en HTTP avec Keycloak. Pour isoler la vérification TLS du serveur d’identité, le second essai utilise Docker Desktop directement. Il évite un second pod dans Minikube, mais partage toujours les ressources du PC. Aucune limite du cluster n’a été modifiée.

## 3. Préparer l’essai local

Commandes exécutées pour obtenir l’image et vérifier la syntaxe du [script](../scripts/essai-keycloak.cjs).

~~~powershell
docker pull quay.io/keycloak/keycloak:26.8.3
node --check .\scripts\essai-keycloak.cjs
~~~

Image téléchargée, empreinte du manifeste `sha256:d4b6ba7b426d96b94d4b47d631d6eaa435c86a4857785491522aec92c51bc222`. Syntaxe valide (0). Un contrôle local séparé a exécuté le bloc de génération OpenSSL et vérifié que le certificat couvre 127.0.0.1. La négociation HTTPS a ensuite réussi.

### Déroulement du test

1. Générer en mémoire un certificat valable un jour pour 127.0.0.1 et une clé. Le client Node limite sa confiance à ce certificat pour cet essai. Aucun ajout au magasin Windows.
2. Créer un conteneur de développement limité à deux CPU et 1 536 Mio. Publier le port 8443 uniquement sur 127.0.0.1:18443. Désactiver le port HTTP de Keycloak.
3. Transmettre la configuration par entrée standard. Le répertoire de données est monté en mémoire. Le domaine Keycloak `pme` contient le client `essai`, deux rôles et deux utilisateurs fictifs. Le mot de passe aléatoire commun ne sert que pendant cet essai.
4. Attendre la découverte OpenID Connect pendant cinq minutes au maximum en cas de refus de connexion. Comparer l’émetteur annoncé à l’URL attendue. Tester les deux utilisateurs puis un mot de passe erroné.
5. Arrêter le conteneur en fin d’essai, y compris si une assertion échoue. Le conteneur arrêté reste dans Docker. Les données du montage en mémoire disparaissent à l’arrêt.

## 4. Reproduction et résultats

Vérifier que Docker répond et que le port local 18443 est libre. Lancer ensuite depuis la racine du dépôt.

~~~powershell
node .\scripts\essai-keycloak.cjs
$LASTEXITCODE
~~~

| Vérification | Critère de réussite | Observation |
|---|---|---|
| Découverte du domaine pme | HTTPS accepté, 200, émetteur https://127.0.0.1:18443/realms/pme | Conforme au second essai |
| Alice | 200, rôle membre présent et moderateur absent | Conforme au second essai |
| Sam | 200, rôle moderateur présent | Conforme au second essai |
| Alice avec un mot de passe incorrect | 400 et invalid_grant sans jeton | Conforme au second essai |
| Fin du test | Arrêt confirmé et sortie 0 | Conforme au second essai |

Premier lancement autorisé · La découverte et les deux rôles passent. Échec sur le statut 401 attendu pour le mauvais mot de passe (sortie 1). Conteneur arrêté.

Correction · La [RFC 6749, section 5.2](https://www.rfc-editor.org/rfc/rfc6749#section-5.2) prévoit 400 pour invalid_grant. Le 401 de US02 concerne une action protégée sans jeton. Le script contrôle aussi l’absence de jeton dans la réponse négative.

Second lancement · Les cinq contrôles passent, avec 400 invalid_grant et aucun jeton pour la tentative refusée. Sortie 0. Le script arrête le conteneur sans le supprimer.

## 5. Limites et prochaine décision

Le flux par mot de passe est réservé à cet essai jetable. Pour Angular, prévoir le flux par code d’autorisation avec PKCE. Le script inspecte les rôles du jeton reçu en HTTPS. La validation de sa signature, de l’émetteur et de l’audience par Spring Security relève des futures API. Un refus par Keycloak ne démontre pas encore le refus 403 de l’API Modération.

Après réussite, reproduire HTTPS dans le cluster et vérifier le certificat présenté après remplacement d’un pod. Ce protocole ne mesure ni la persistance ni la tenue en charge.
