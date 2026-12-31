# Comparer les cinq réplicas et contrôler HTTPS à intervalles réguliers.
$ErrorActionPreference='Stop'
$k=@('--context=minikube','-n','pme-demo')
$env:PME_MINIKUBE='1'
$env:NODE_EXTRA_CA_CERTS=(Resolve-Path .local/minikube/localhost.crt).Path
for($i=0;$i -lt 7;$i++){
 $p=(kubectl @k get pods -l 'app!=pme-k6' -o json|ConvertFrom-Json).items
 $ids=($p | Sort-Object {$_.metadata.name} | ForEach-Object {"$($_.metadata.uid)/$($_.status.containerStatuses[0].restartCount)"}) -join ','
 if(!$i){$start=$ids}
 if($ids -ne $start -or $p.Count -ne 5 -or @($p|Where-Object {!$_.status.containerStatuses[0].ready}).Count){throw 'instable'}
 node -e "fetch('https://localhost:19443/api/listings',{signal:AbortSignal.timeout(6000)}).then(r=>{if(r.status!==200)process.exit(1)})"
 if($LASTEXITCODE){throw 'HTTPS'}
 "$(Get-Date -Format HH:mm:ss) 5 prêts, identifiants et redémarrages stables, HTTPS 200"
 if($i -lt 6){Start-Sleep -Seconds 20}
}
kubectl @k get pod,pvc
kubectl @k top pod
