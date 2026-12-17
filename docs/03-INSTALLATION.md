# Préparation du poste Windows · 17/12/2026

Depuis la racine du dépôt, PowerShell a exécuté les contrôles ci-dessous. Les 11 vérifications du diagnostic passent sur le poste. Aucune installation ni modification système nécessaire pour cette étape.

| Outil | Version observée | Usage et résultat |
|---|---|---|
| Windows 11 Famille | 26H2, 26300.10251, x64 | 15 Gio arrondis, 12 processeurs logiques |
| WinGet | 1.30.320 | Recherche de paquets opérationnelle |
| Git | 2.56.1 | Gestion des versions et lecture GitHub |
| VS Code | 1.151.0 | Éditeur disponible |
| openai.chatgpt et openai.codex-audio | 26.1212.42035 | Extensions présentes, seule la première est recommandée par le dépôt |
| JDK et javac | 21.0.13.1 | Exécution et compilation Java, versions concordantes |
| Maven / Wrapper | Non détectés | Construction Java à prévoir au démarrage des API |
| Node.js et npm | 24.22.3 et 11.19.1 | Environnement et gestion des dépendances du futur client |
| Docker Desktop | 4.103.0.249122 | Application en cours d’exécution |
| Docker CLI et moteur | 29.10.2 | Le serveur Linux répond |
| Docker Compose | 5.8.1 | Commande de gestion des services disponible |
| WSL | 3.0.5.0 | docker-desktop actif et Ubuntu arrêté, tous deux en mode WSL 2 |

Java 21 entre dans la plage de [Spring Boot 4.2.0](https://docs.spring.io/spring-boot/system-requirements.html). Node 24.22.3 satisfait les exigences d’[Angular 22](https://angular.dev/reference/versions). Ces versions de référence restent à choisir lors du développement. Aucune application compilée ni pile Compose lancée.

## Commandes exécutées

Inventaire du poste, des extensions et des outils de construction depuis la racine.

~~~powershell
Get-ItemProperty 'HKLM:\SOFTWARE\Microsoft\Windows NT\CurrentVersion' | Select-Object EditionID,DisplayVersion,CurrentBuild,UBR
node .\scripts\diagnostic.cjs
code.cmd --list-extensions --show-versions
Get-Command mvn,winget,wsl,code.cmd -ErrorAction SilentlyContinue
Get-ChildItem -Recurse -Filter mvnw* -Name
winget --version
winget search Maven --source winget
~~~

Contrôle du dépôt et du moteur depuis la même racine. Les requêtes Git sur l’identité et le gestionnaire d’identifiants ont été filtrées pour vérifier uniquement la présence des réglages.

~~~powershell
git status --short --branch
git branch --show-current
git remote get-url origin
git config --get core.autocrlf
foreach ($k in 'user.name','user.email','credential.helper') { git config --get $k | Out-Null; "$k=$LASTEXITCODE" }
git ls-remote origin HEAD
"git=$LASTEXITCODE"
Get-Process -Name 'Docker Desktop' | Select-Object -First 1 ProductVersion
wsl --version
wsl -l -v
docker version --format '{{.Server.Version}} {{.Server.Os}}'
~~~

## Écarts et suites

- Le contexte restreint a bloqué GitHub (128), Docker (diagnostic 1), WSL et WinGet. Les contrôles relancés directement sur le poste ont réussi, diagnostic 0.
- Git utilise `main` sans commit. La référence locale de suivi `origin/main` manque. L’origine de lecture et d’envoi correspond à `https://github.com/mtbbuserr12/petite_maison_project.git`. La lecture renvoie 0 sans HEAD, résultat compatible avec un dépôt vide. Droits d’écriture non testés.
- `core.autocrlf=true` et gestionnaire d’identifiants configuré. Les deux clés d’identité initialement absentes ont été renseignées avec `git config --local` le 17/12/2026. Le pseudo choisi et l’adresse GitHub noreply sont limités à ce dépôt. La boucle ci-dessus permet de vérifier leur présence sans les afficher.
- Maven reste introuvable après relecture du PATH Windows dans un processus temporaire. Aucun Wrapper dans le dépôt et aucun paquet Apache Maven identifié dans les résultats WinGet. Prévoir le Wrapper avec les projets Java puis vérifier `.\mvnw.cmd -v` dans chaque service.
