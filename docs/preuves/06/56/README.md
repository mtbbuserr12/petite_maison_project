# #56 • Audit de sécurité du prototype V1

[Issue #56](https://github.com/mtbbuserr12/petite_maison_project/issues/56) · [Commit 9d52a69](https://github.com/mtbbuserr12/petite_maison_project/commit/9d52a69) · [Partie 06](../../../parties/06-deploiement.md) · [Plan](../../../07-PLAN.md)

01/01/2027 • Branche `feature/56-security-audit` depuis `511ee2e`.

Évaluer les protections du prototype sur données fictives et identifier les risques résiduels avant toute extension du périmètre. Les tests fonctionnels complètent la revue des configurations et des résultats de la CI.

## Fichiers et responsabilités

`scripts/audit.cjs` rapproche le SHA des rapports et des images locales, les comptes d’exécution, les services, les journaux récents et la connexion TLS. Les rapports JSON filtrés ci-dessous ne contiennent ni données métier ni extraits des journaux.

## Reproduire

À la racine avec le transfert HTTPS de la #52, exécuter node scripts/audit.cjs suivi du SHA de la livraison. Rejouer les tests HTTPS et les recettes des comptes fictifs. Vérifier les permissions effectives avec kubectl auth can-i.

~~~powershell
$env:PME_MINIKUBE = '1'
$env:NODE_EXTRA_CA_CERTS = (Resolve-Path .local/minikube/localhost.crt).Path
node scripts/audit.cjs c5dfe2188c066d6279b4d6c27a83a05b2513ad1a
node scripts/test-https.cjs
node frontend/recette/reports.cjs
node frontend/recette/session.cjs --https
$k = @('--context=minikube','-n','pme-demo')
kubectl @k get networkpolicy,role,rolebinding
kubectl @k auth can-i get secrets --as=system:serviceaccount:pme-demo:default
kubectl @k auth can-i list secrets --as=system:serviceaccount:pme-demo:default
kubectl @k auth can-i create pods --as=system:serviceaccount:pme-demo:default
~~~

## Périmètre et constats au 1er janvier

Images c5dfe21, code applicatif inchangé jusqu’à 511ee2e. Le serveur est joint par localhost et le certificat de recette. [Commandes de déploiement](../52/README.md) et [supervision](../53/README.md).

| Axe | Preuve observée | Risque ou limite |
|---|---|---|
| Keycloak et JWT | PKCE S256 dans le realm, flux implicite et accès direct désactivés pour Angular. Refus 401 sans jeton, renouvellement et déconnexion réussis. ListingApiIT et ReportApiIT couvrent expiration et audience erronée. ListingApiIT contrôle aussi l’émetteur. | Mode start-dev et jetons de démonstration. Un changement de contexte impose une configuration dédiée. |
| Autorisation | Propriétaire fictif autorisé à modifier et retirer. Autre membre refusé deux fois en 403. Liste des signalements réservée au modérateur. Double décision identique et visibilité vérifiées. | Couverture des parcours connus uniquement. |
| TLS et CORS | Nginx autorise TLS 1.2 et 1.3. Négociation 1.3 avec nom valide. Origine étrangère, origine nulle et prévol refusés en 403. Administration, interne et Actuator en 404. | Certificat local, HTTP interne et confiance dans le proxy. |
| Docker et dépendances | Java sous 10001, site sous 101. Images et révisions rapprochées des quatre analyses Trivy. | Une analyse à une date donnée ne couvre pas les nouvelles publications de correctifs. |
| Kubernetes | Cinq ClusterIP sans injection automatique de jeton ni élévation de privilèges. Aucun Role ou RoleBinding local. Les trois contrôles ciblés du compte par défaut renvoient no. | PostgreSQL ne force pas runAsNonRoot au démarrage. Une seule NetworkPolicy, limitée aux API. Les autres charges peuvent recevoir du trafic du cluster. |
| Secrets et traçabilité | .local est ignoré et non suivi. Pas de valeur de secret dans les rapports. Journaux examinés sur les conteneurs courants, 57 lignes Community, 63 Modération, 79 Keycloak, 30 PostgreSQL, 22 Nginx. | Le chiffrement au repos des Secrets et la rotation ne sont pas prouvés. Le journal d’accès Nginx désactivé protège les codes OIDC mais limite l’investigation. |
| Livraison | Les workflows en vigueur n’envoient plus les images dans GHCR. [Incident de visibilité et retrait](../51/README.md). | Impossible d’exclure une ancienne copie. Conserver la livraison locale et ne pas relancer l’ancien workflow. |
| Charge et disponibilité | [p95 de 15,83 ms](../54/README.md) et [coupure de 17,906 s](../55/README.md). | Le test n’établit ni capacité maximale ni continuité sur un nœud défaillant. |

## Analyse de la qualité

[Exécution SonarQube de la PR #93](https://github.com/mtbbuserr12/petite_maison_project/actions/runs/53051770396) · [Community](quality-community.json) · [Modération](quality-moderation.json). L’analyse du commit de test GitHub 1189370 compare la PR à 930308f. Les deux services obtiennent 97,9 % de couverture des lignes globale, A en maintenabilité et 100 % des lignes exécutables nouvelles, soit une seule ligne par service. La note de maintenabilité ne mesure pas la sécurité.

Rapports Trivy de la livraison locale · [sources](trivy-sources.json) · [Community](trivy-community.json) · [Modération](trivy-moderation.json) · [web](trivy-web.json). Les quatre analyses donnent zéro détection de secret et zéro alerte de dépendance à cette date. Le contrôle porte sur l’export Git de la révision et les trois images applicatives.

## Références de comparaison

[Secrets Kubernetes](https://kubernetes.io/docs/concepts/security/secrets-good-practices/) · [Politiques réseau](https://kubernetes.io/docs/concepts/services-networking/network-policies/) · [Configuration Keycloak](https://www.keycloak.org/server/configuration) · [Journalisation OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html).

[PR #96 et contrôles](https://github.com/mtbbuserr12/petite_maison_project/pull/96) · [Issue précédente intégrée en 511ee2e](https://github.com/mtbbuserr12/petite_maison_project/commit/511ee2e)

## Résultats

TLS 1.3, origine et droits vérifiés. 251 lignes de journaux examinées, aucun motif sensible relevé. Trois autorisations refusées au compte par défaut. Trivy sans alerte critique et maintenabilité A pour les deux services. Cinq pods prêts.

Contrôle daté sur le nœud local, limité aux configurations et scénarios décrits. Les journaux sont échantillonnés. Ni test d’intrusion, ni validation d’un hébergement de production. Les services tiers et les anciennes images demandent une revue séparée.

## Suite

En #57, isoler les flux internes manquants, effectuer les contre-tests et classer les actions restantes.
