$ErrorActionPreference = 'Stop'
$out = pulumi stack output --json | ConvertFrom-Json
$network = "awsvpcConfiguration={subnets=[$($out.taskSubnetIds -join ',')],securityGroups=[$($out.taskSecurityGroupId)],assignPublicIp=ENABLED}"

$taskArn = aws ecs run-task `
  --cluster $out.clusterName `
  --task-definition $out.migrateTaskDefinition `
  --launch-type FARGATE `
  --network-configuration $network `
  --query 'tasks[0].taskArn' --output text
Write-Host "Started $taskArn"

aws ecs wait tasks-stopped --cluster $out.clusterName --tasks $taskArn
$exitCode = aws ecs describe-tasks --cluster $out.clusterName --tasks $taskArn `
  --query 'tasks[0].containers[0].exitCode' --output text
if ($exitCode -ne '0') {
  throw "Migration failed (exit code $exitCode). See /ecs/nori-prod-migrate logs."
}
Write-Host 'Migration finished.'
