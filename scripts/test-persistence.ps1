# Test avec interruption, réservé aux données fictives de pme-demo.
# Comparer les tables sans afficher la moindre ligne. La somme sert à détecter une différence accidentelle.
$ErrorActionPreference='Stop'
git status --short --branch
$k=@('--context=minikube','-n','pme-demo')
if((kubectl @k get ns pme-demo -o jsonpath='{.metadata.labels.app\.kubernetes\.io/managed-by}') -ne 'pme-cesi'){throw 'cible'}
function Get-PmeRows {
 foreach($pair in 'annonces listings','moderation reports'){
  $db,$table=$pair.Split(' ')
  $v=kubectl @k exec deployment/postgres -- psql -U postgres -d $db -Atc "select count(*),md5(string_agg(to_jsonb(t)::text,',' order by id)) from $table t"
  if($LASTEXITCODE -or !$v -or $v -like '0|*'){throw $table}
  $v
 }
}
$vol=kubectl @k get pvc pgdata -o jsonpath='{.metadata.uid}'
if(!$vol -or (kubectl @k get pvc pgdata -o jsonpath='{.status.phase}') -ne 'Bound'){throw 'volume'}
$before=@(Get-PmeRows)
$old=kubectl @k get pod -l app=postgres -o jsonpath='{.items[0].metadata.uid}'
if(!$old){throw 'postgres'}
kubectl @k rollout restart deployment/postgres
if($LASTEXITCODE){throw 'reprise postgres'}
kubectl @k rollout status deployment/postgres --timeout=180s
if($LASTEXITCODE){throw 'indisponible'}
if($old -eq (kubectl @k get pod -l app=postgres -o jsonpath='{.items[0].metadata.uid}')){throw 'inchangé'}
if($vol -ne (kubectl @k get pvc pgdata -o jsonpath='{.metadata.uid}')){throw 'PVC'}
$after=@(Get-PmeRows)
if(Compare-Object $before $after){throw 'tables'}
"Contenu identique $($after[0].Split('|')[0]) annonces, $($after[1].Split('|')[0]) signalements. Nouveau pod, même PVC."
kubectl @k get pods,pvc
