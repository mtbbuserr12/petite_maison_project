# Depuis la racine, lancer une mesure sur les six données de démonstration stables.
$ErrorActionPreference='Stop'
git status --short --branch
$k=@('--context=minikube','-n','pme-demo')
if((kubectl @k get ns pme-demo -o jsonpath='{.metadata.labels.app\.kubernetes\.io/managed-by}') -ne 'pme-cesi'){throw 'cible'}
if(kubectl @k get jobs -o jsonpath='{.items[*].status.active}'){throw 'Une mesure est déjà active'}
if($LASTEXITCODE){throw 'lecture des mesures'}
kubectl @k create configmap pme-k6 --from-file=tests/k6/lectures.js --from-file=.local/minikube/localhost.crt --dry-run=client -o yaml | kubectl @k apply -f -
if($LASTEXITCODE){throw 'configuration'}
kubectl @k create --dry-run=server -f tests/k6/job.yaml
if($LASTEXITCODE){throw 'validation'}
$job=kubectl @k create -f tests/k6/job.yaml -o jsonpath='{.metadata.name}'
if($LASTEXITCODE -or $job -notmatch '^pme-k6-[a-z0-9]+$'){throw 'tâche'}
$job
for($i=0;$i -lt 65;$i++){
 $state=kubectl @k get job $job -o jsonpath='{.status.conditions[*].type}'
 if($LASTEXITCODE){throw 'statut'}
 if($state -match 'Complete|Failed'){break}
 Start-Sleep 5
}
kubectl @k logs "job/$job" --tail=80 | Tee-Object -FilePath ".local/minikube/$job.txt"
if($LASTEXITCODE -or $state -notmatch 'Complete'){throw 'Mesure à contrôler'}
kubectl @k top pods
kubectl @k get deployments
