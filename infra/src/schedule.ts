import * as aws from '@pulumi/aws';
import type * as pulumi from '@pulumi/pulumi';
import { namePrefix } from './config';

export function createCollectionSchedule(args: {
  readonly clusterArn: pulumi.Input<string>;
  readonly taskDefinitionArn: pulumi.Input<string>;
  readonly subnetIds: pulumi.Input<pulumi.Input<string>[]>;
  readonly securityGroupId: pulumi.Input<string>;
  readonly executionRoleArn: pulumi.Input<string>;
  readonly taskRoleArn: pulumi.Input<string>;
  readonly dependsOn: pulumi.Resource[];
}) {
  const role = new aws.iam.Role('scheduler', {
    name: `${namePrefix}-scheduler`,
    assumeRolePolicy: aws.iam.getPolicyDocumentOutput({
      statements: [
        {
          effect: 'Allow',
          actions: ['sts:AssumeRole'],
          principals: [
            { type: 'Service', identifiers: ['scheduler.amazonaws.com'] },
          ],
        },
      ],
    }).json,
  });

  const schedulerPolicy = new aws.iam.RolePolicy('scheduler', {
    role: role.id,
    policy: aws.iam.getPolicyDocumentOutput({
      statements: [
        {
          effect: 'Allow',
          actions: ['ecs:RunTask'],
          resources: [args.taskDefinitionArn],
          conditions: [
            {
              test: 'ArnEquals',
              variable: 'ecs:cluster',
              values: [args.clusterArn],
            },
          ],
        },
        {
          effect: 'Allow',
          actions: ['iam:PassRole'],
          resources: [args.executionRoleArn, args.taskRoleArn],
          conditions: [
            {
              test: 'StringEquals',
              variable: 'iam:PassedToService',
              values: ['ecs-tasks.amazonaws.com'],
            },
          ],
        },
      ],
    }).json,
  });

  return new aws.scheduler.Schedule(
    'collect',
    {
      name: `${namePrefix}-collect`,
      description: 'Collect TourAPI changes once a day at 04:00 KST',
      scheduleExpression: 'cron(0 4 * * ? *)',
      scheduleExpressionTimezone: 'Asia/Seoul',
      flexibleTimeWindow: { mode: 'OFF' },
      state: 'ENABLED',
      target: {
        arn: args.clusterArn,
        roleArn: role.arn,
        retryPolicy: {
          maximumRetryAttempts: 0,
          maximumEventAgeInSeconds: 60,
        },
        ecsParameters: {
          taskDefinitionArn: args.taskDefinitionArn,
          launchType: 'FARGATE',
          taskCount: 1,
          networkConfiguration: {
            subnets: args.subnetIds,
            securityGroups: [args.securityGroupId],
            assignPublicIp: true,
          },
        },
      },
    },
    { dependsOn: [schedulerPolicy, ...args.dependsOn] },
  );
}
