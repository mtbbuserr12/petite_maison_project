# La Petite Maison de l’Épouvante · Contexte et périmètre

**Projet individuel CESI · Rôle de Lead Developer · Cadrage du 17 décembre 2026**

## Pourquoi une nouvelle plateforme ?

Fondée par cinq passionnés, La Petite Maison de l’Épouvante édite chaque trimestre un fanzine papier et numérique consacré à l’horreur, au fantastique et à l’heroic fantasy. Elle vend des figurines, jeux, films et bandes dessinées à Angoulême, Aix-en-Provence, Lyon et Londres. Elle organise le Petit Festival de l’Épouvante et développe des productions et rééditions avec son collectif Evil Ed.

Son site vitrine permet l’abonnement et l’inscription à la newsletter. Pour acheter un produit dérivé, le client doit encore passer par un magasin. Les passionnés ne disposent pas d’un espace commun pour donner ou échanger leurs objets.

Les magasins disposent chacun d’une caisse et d’un stock. Les applications de gestion, le CRM et les outils fournisseurs s’appuient sur des échanges CSV manuels. Les applications sont hébergées chez un fournisseur français et certains fichiers et médias restent sur site. L’inventaire des interfaces et la synchronisation des stocks devront précéder la vente en ligne. La Poste est le transporteur prévu.

**Problématique.** Comment réunir commerce, contenus et échanges entre passionnés sur une plateforme accessible, tout en protégeant les comptes et en assurant la modération des annonces ?

## Ce que vise l’entreprise

| Domaine | Besoins exprimés | Décision pour le prototype |
|---|---|---|
| Commerce | Produits des magasins, exclusivités Evil Ed, suivi et historique des achats | Différé, car paiement, livraison et stocks demandent des intégrations. |
| Édition | Achat de numéros, liseuse réservée aux ayants droit, abonnement et renouvellement, actualités publiques | Différé. |
| Communauté | Dons, troc, objets recherchés, discussions et modération | Publier, consulter, modifier, retirer, signaler et modérer une annonce textuelle. |
| Personnalisation | Recommandations selon les recherches et les achats, alertes selon les intérêts et réglages par l’utilisateur | Différé avec la personnalisation selon la navigation. |

La direction envisage ensuite les enchères et la diffusion des productions Evil Ed, puis des séances du festival limitées en horaires et en places. L’hébergement européen est un souhait pour la cible. Le prototype fonctionne localement sur des données fictives.

## Pourquoi retenir le don et la modération ?

Une figurine proposée en don suffit à vérifier le parcours de bout en bout, les droits sur un objet, la persistance et la coordination entre deux services. Le paiement, la remise physique de l’objet et les coordonnées personnelles restent hors périmètre.

| Réf. | Besoin de l’utilisateur | Critère d’acceptation proposé |
|---|---|---|
| US01 | Un visiteur consulte les annonces. | Seules les annonces publiées sont visibles. La liste est paginée. |
| US02 | Un membre se connecte. | Keycloak authentifie le membre. Une action protégée sans jeton renvoie 401. |
| US03 | Un membre publie un don ou un échange. | Création 201. Titre vide refusé avec 400. L’identité du propriétaire vient du jeton. |
| US04 | Le propriétaire modifie ou retire son annonce. | Un autre membre reçoit 403. Le retrait la rend invisible. |
| US05 | Un autre membre signale l’annonce. | Motif requis. Auto-signalement refusé. Un doublon actif renvoie 409. |
| US06 | Un modérateur consulte la file. | Un membre ordinaire reçoit 403. |
| US07 | Le modérateur classe ou masque. | Classement sans effet sur la visibilité. Masquage confirmé par Annonces. Une relance ne duplique pas la décision. |
| US08 | Un visiteur revient après masquage. | L’annonce disparaît de la liste et sa page renvoie 404. |

## Architecture et contraintes

Angular affiche le site. Nginx sert les pages et dirige les requêtes HTTPS. Keycloak fournit l’identité. Chaque API Java vérifie les droits avec Spring Security. **Annonces** possède les objets et leur visibilité. **Modération** possède les signalements et décisions. Elle appelle Annonces par une API interne protégée. Les services échangent en REST/JSON et utilisent des bases distinctes sur une instance PostgreSQL. Keycloak dispose également de sa propre base.

Vérifier la navigation au clavier, les libellés, les contrastes et l’affichage mobile en gardant la cible RGAA. Tester les refus d’accès, les erreurs réseau et la tenue en charge. Ces vérifications restent à effectuer.

## Place du travail individuel

L’étudiante conçoit, développe, teste et documente le prototype. L’équipe fictive de l’énoncé sert à étudier les compétences et à proposer une formation. Les critères HTTP, le découpage en services et les seuils de qualité sont des choix de conception à éprouver.

*Sources fournies · Contexte CESI, version du 06/03/2025, p. 1–3. Consignes individuelles « Superviser et assurer le développement des applications logicielles », p. 2–6.*
