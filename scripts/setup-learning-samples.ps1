param([ValidateSet('development','offline')][string]$Environment='offline')
$ErrorActionPreference='Stop'
$workspace=(Resolve-Path "$PSScriptRoot/..").Path
$arguments=@('compose','--project-directory',$workspace,'-p',"jsc-ticketing-$Environment",'--env-file',(Join-Path $workspace ".env.$Environment"),'-f',(Join-Path $workspace 'deploy/compose.environments.yml'))
if($Environment -eq 'offline'){$arguments+=@('-f',(Join-Path $workspace 'deploy/compose.offline.yml'))}
docker @arguments --profile tools run --rm --no-deps migrate php bin/learning-samples.php
if($LASTEXITCODE -ne 0){throw 'Learning request installation failed.'}
Write-Output 'Local scenario requests are ready. Existing requests, progress and credentials were preserved.'
