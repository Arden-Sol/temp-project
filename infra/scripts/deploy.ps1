$ErrorActionPreference = 'Stop'
Set-Location (Join-Path $PSScriptRoot '..')

# The image tag is the commit hash, so the tree must match the commit.
if (git status --porcelain -- .. ':!Pulumi.*.yaml') {
  throw 'Commit or stash your changes before deploying.'
}
$tag = git rev-parse --short HEAD
$stack = pulumi stack --show-name
$repo = pulumi stack output ecrRepositoryUrl

aws ecr get-login-password | docker login --username AWS --password-stdin $repo.Split('/')[0]
docker build -f ../apps/api/Dockerfile -t "${repo}:${tag}" ..
if ($LASTEXITCODE -ne 0) { throw 'Image build failed.' }
docker push "${repo}:${tag}"
if ($LASTEXITCODE -ne 0) { throw 'Image push failed.' }

pulumi config set imageTag $tag
# Only the migrate task gets the new image here; the API keeps serving the old one.
pulumi up --yes --target "urn:pulumi:${stack}::nori::aws:ecs/taskDefinition:TaskDefinition::migrate"
if ($LASTEXITCODE -ne 0) { throw 'Updating the migrate task failed.' }
& ./scripts/migrate.ps1

pulumi up --yes
if ($LASTEXITCODE -ne 0) { throw 'pulumi up failed.' }
$out = pulumi stack output --json | ConvertFrom-Json
aws ecs wait services-stable --cluster $out.clusterName --services $out.apiServiceName
if ($LASTEXITCODE -ne 0) { throw 'The new version did not become stable. ECS rolls back to the previous image.' }
Write-Host "Deployed $tag"
