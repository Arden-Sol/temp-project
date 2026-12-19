import * as pulumi from '@pulumi/pulumi';
import * as random from '@pulumi/random';
import { createDatabase } from './src/database';
import { createNetwork } from './src/network';
import { createCollectionSchedule } from './src/schedule';
import { createSecrets } from './src/secrets';
import {
  createApiDistribution,
  createApiService,
  createCollectTask,
  createMigrateTask,
} from './src/service';

const network = createNetwork();
const database = createDatabase({
  privateSubnetIds: network.privateSubnetIds,
  securityGroupId: network.databaseSecurityGroup.id,
});
const jwtSecretValue = new random.RandomPassword('jwt-secret', {
  length: 48,
  special: false,
});
const secrets = createSecrets(database.databaseUrl, jwtSecretValue.result);
const originVerify = new random.RandomPassword('origin-verify', {
  length: 32,
  special: false,
});

const environmentSecrets = [
  { name: 'DATABASE_URL', valueFrom: secrets.databaseUrlSecret.arn },
  { name: 'API_KEY', valueFrom: secrets.tourApiSecret.arn },
  {
    name: 'GOOGLE_CLIENT_SECRET',
    valueFrom: secrets.googleClientSecretSecret.arn,
  },
  { name: 'JWT_SECRET', valueFrom: secrets.jwtSecret.arn },
];
const collectSecrets = secrets.discordWebhookSecret
  ? [
      ...environmentSecrets,
      {
        name: 'DISCORD_WEBHOOK_URL',
        valueFrom: secrets.discordWebhookSecret.arn,
      },
    ]
  : environmentSecrets;

const api = createApiService({
  vpcId: network.vpc.id,
  publicSubnetIds: network.publicSubnetIds,
  albSecurityGroupId: network.albSecurityGroup.id,
  taskSecurityGroupId: network.taskSecurityGroup.id,
  secretArns: [
    secrets.databaseUrlSecret.arn,
    secrets.tourApiSecret.arn,
    secrets.googleClientSecretSecret.arn,
    secrets.jwtSecret.arn,
    ...(secrets.discordWebhookSecret ? [secrets.discordWebhookSecret.arn] : []),
  ],
  environmentSecrets,
  originVerifyValue: originVerify.result,
  dependsOn: secrets.versions,
});

const distribution = createApiDistribution({
  loadBalancerDnsName: api.loadBalancer.dnsName,
  originVerifyValue: originVerify.result,
});

const collectTask = createCollectTask({
  image: api.image,
  executionRoleArn: api.executionRole.arn,
  taskRoleArn: api.taskRole.arn,
  secrets: collectSecrets,
});

const migrateTask = createMigrateTask({
  image: api.image,
  executionRoleArn: api.executionRole.arn,
  taskRoleArn: api.taskRole.arn,
  secrets: [{ name: 'DATABASE_URL', valueFrom: secrets.databaseUrlSecret.arn }],
});

const schedule = createCollectionSchedule({
  clusterArn: api.cluster.arn,
  taskDefinitionArn: collectTask.arn,
  subnetIds: network.publicSubnetIds,
  securityGroupId: network.taskSecurityGroup.id,
  executionRoleArn: api.executionRole.arn,
  taskRoleArn: api.taskRole.arn,
  dependsOn: secrets.versions,
});

export const ecrRepositoryUrl = api.repository.repositoryUrl;
export const apiBaseUrl = pulumi.interpolate`https://${distribution.domainName}`;
export const collectionSchedule = schedule.name;
export const databaseAddress = database.instance.address;
export const clusterName = api.cluster.name;
export const apiServiceName = api.service.name;
export const migrateTaskDefinition = migrateTask.family;
export const taskSubnetIds = network.publicSubnetIds;
export const taskSecurityGroupId = network.taskSecurityGroup.id;
