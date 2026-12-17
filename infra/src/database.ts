import * as aws from '@pulumi/aws';
import * as pulumi from '@pulumi/pulumi';
import * as random from '@pulumi/random';
import { dbName, dbUsername, namePrefix } from './config';

export function createDatabase(args: {
  readonly privateSubnetIds: pulumi.Input<pulumi.Input<string>[]>;
  readonly securityGroupId: pulumi.Input<string>;
}) {
  const password = new random.RandomPassword('db-password', {
    length: 24,
    special: false,
  });

  const subnetGroup = new aws.rds.SubnetGroup('api', {
    name: `${namePrefix}-db`,
    subnetIds: args.privateSubnetIds,
  });

  const engine = aws.rds.getEngineVersionOutput({
    engine: 'postgres',
    version: '17',
    latest: true,
  });

  const instance = new aws.rds.Instance('api', {
    identifier: `${namePrefix}-db`,
    engine: 'postgres',
    engineVersion: engine.version,
    instanceClass: 'db.t4g.micro',
    allocatedStorage: 20,
    storageType: 'gp3',
    storageEncrypted: true,
    dbName,
    username: dbUsername,
    password: password.result,
    dbSubnetGroupName: subnetGroup.name,
    vpcSecurityGroupIds: [args.securityGroupId],
    multiAz: false,
    publiclyAccessible: false,
    backupRetentionPeriod: 7,
    skipFinalSnapshot: false,
    finalSnapshotIdentifier: `${namePrefix}-final`,
    deletionProtection: false,
    applyImmediately: true,
  });

  const databaseUrl = pulumi.interpolate`postgresql://${dbUsername}:${password.result}@${instance.address}:5432/${dbName}`;

  return { instance, databaseUrl };
}
