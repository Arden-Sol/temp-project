import * as aws from '@pulumi/aws';
import * as pulumi from '@pulumi/pulumi';
import {
  apiPort,
  awsRegion,
  corsOrigins,
  frontendOrigin,
  googleClientId,
  healthPath,
  imageTag,
  namePrefix,
  originVerifyHeader,
} from './config';

const cachingDisabledPolicyId = '4135ea2d-6df8-44a3-9df3-4b5a84be39ad';
const allViewerExceptHostHeaderPolicyId =
  'b689b0a0-f4e4-41f2-8664-8c1b0390c3c0';

type SecretRef = {
  readonly name: string;
  readonly valueFrom: pulumi.Input<string>;
};

export function createApiService(args: {
  readonly vpcId: pulumi.Input<string>;
  readonly publicSubnetIds: pulumi.Input<pulumi.Input<string>[]>;
  readonly albSecurityGroupId: pulumi.Input<string>;
  readonly taskSecurityGroupId: pulumi.Input<string>;
  readonly secretArns: pulumi.Input<pulumi.Input<string>[]>;
  readonly environmentSecrets: readonly SecretRef[];
  readonly originVerifyValue: pulumi.Input<string>;
  readonly dependsOn: pulumi.Resource[];
}) {
  const repository = new aws.ecr.Repository('api', {
    name: `${namePrefix}-api`,
    imageTagMutability: 'MUTABLE',
    forceDelete: true,
  });
  const imageLifecycle = new aws.ecr.LifecyclePolicy('api', {
    repository: repository.name,
    policy: JSON.stringify({
      rules: [
        {
          rulePriority: 1,
          description: 'Keep the last 10 images',
          selection: {
            tagStatus: 'any',
            countType: 'imageCountMoreThan',
            countNumber: 10,
          },
          action: { type: 'expire' },
        },
      ],
    }),
  });

  const executionRole = new aws.iam.Role('execution', {
    name: `${namePrefix}-execution`,
    assumeRolePolicy: assumeRolePolicy('ecs-tasks.amazonaws.com'),
  });
  const executionPolicy = new aws.iam.RolePolicyAttachment('execution', {
    role: executionRole.name,
    policyArn:
      'arn:aws:iam::aws:policy/service-role/AmazonECSTaskExecutionRolePolicy',
  });
  const executionSecretsPolicy = new aws.iam.RolePolicy('execution-secrets', {
    role: executionRole.id,
    policy: aws.iam.getPolicyDocumentOutput({
      statements: [
        {
          effect: 'Allow',
          actions: ['secretsmanager:GetSecretValue'],
          resources: args.secretArns,
        },
      ],
    }).json,
  });

  const taskRole = new aws.iam.Role('task', {
    name: `${namePrefix}-task`,
    assumeRolePolicy: assumeRolePolicy('ecs-tasks.amazonaws.com'),
  });

  const apiLogGroup = new aws.cloudwatch.LogGroup('api', {
    name: `/ecs/${namePrefix}-api`,
    retentionInDays: 14,
  });

  const image = pulumi.interpolate`${repository.repositoryUrl}:${imageTag}`;
  const apiTaskDefinition = new aws.ecs.TaskDefinition(
    'api',
    {
      family: `${namePrefix}-api`,
      cpu: '256',
      memory: '512',
      networkMode: 'awsvpc',
      requiresCompatibilities: ['FARGATE'],
      runtimePlatform: {
        operatingSystemFamily: 'LINUX',
        cpuArchitecture: 'X86_64',
      },
      executionRoleArn: executionRole.arn,
      taskRoleArn: taskRole.arn,
      containerDefinitions: containerDefinitions({
        name: 'api',
        image,
        secrets: args.environmentSecrets,
        logGroupName: apiLogGroup.name,
        port: apiPort,
        healthCheck: true,
      }),
    },
    { dependsOn: [executionPolicy, executionSecretsPolicy, imageLifecycle] },
  );

  const cluster = new aws.ecs.Cluster('api', { name: namePrefix });

  const targetGroup = new aws.lb.TargetGroup('api', {
    port: apiPort,
    protocol: 'HTTP',
    targetType: 'ip',
    vpcId: args.vpcId,
    healthCheck: {
      path: healthPath,
      protocol: 'HTTP',
      matcher: '200',
      interval: 30,
      timeout: 5,
      healthyThreshold: 2,
      unhealthyThreshold: 3,
    },
  });

  const loadBalancer = new aws.lb.LoadBalancer('api', {
    loadBalancerType: 'application',
    securityGroups: [args.albSecurityGroupId],
    subnets: args.publicSubnetIds,
    idleTimeout: 60,
  });

  const listener = new aws.lb.Listener('api', {
    loadBalancerArn: loadBalancer.arn,
    port: 80,
    protocol: 'HTTP',
    defaultActions: [
      {
        type: 'fixed-response',
        fixedResponse: {
          contentType: 'text/plain',
          messageBody: 'forbidden',
          statusCode: '403',
        },
      },
    ],
  });

  const cloudFrontRule = new aws.lb.ListenerRule('cloudfront', {
    listenerArn: listener.arn,
    priority: 10,
    conditions: [
      {
        httpHeader: {
          httpHeaderName: originVerifyHeader,
          values: [args.originVerifyValue],
        },
      },
    ],
    actions: [
      {
        type: 'forward',
        targetGroupArn: targetGroup.arn,
      },
    ],
  });

  const service = new aws.ecs.Service(
    'api',
    {
      cluster: cluster.arn,
      taskDefinition: apiTaskDefinition.arn,
      desiredCount: 2,
      launchType: 'FARGATE',
      healthCheckGracePeriodSeconds: 60,
      deploymentMinimumHealthyPercent: 100,
      deploymentMaximumPercent: 200,
      deploymentCircuitBreaker: {
        enable: true,
        rollback: true,
      },
      networkConfiguration: {
        subnets: args.publicSubnetIds,
        securityGroups: [args.taskSecurityGroupId],
        assignPublicIp: true,
      },
      loadBalancers: [
        {
          targetGroupArn: targetGroup.arn,
          containerName: 'api',
          containerPort: apiPort,
        },
      ],
    },
    { dependsOn: [listener, cloudFrontRule, ...args.dependsOn] },
  );

  return {
    repository,
    image,
    cluster,
    service,
    executionRole,
    taskRole,
    loadBalancer,
  };
}

export function createApiDistribution(args: {
  readonly loadBalancerDnsName: pulumi.Input<string>;
  readonly originVerifyValue: pulumi.Input<string>;
}) {
  const distribution = new aws.cloudfront.Distribution('api', {
    enabled: true,
    comment: 'Nori API',
    priceClass: 'PriceClass_200',
    origins: [
      {
        originId: 'alb',
        domainName: args.loadBalancerDnsName,
        customOriginConfig: {
          httpPort: 80,
          httpsPort: 443,
          originProtocolPolicy: 'http-only',
          originSslProtocols: ['TLSv1.2'],
        },
        customHeaders: [
          {
            name: originVerifyHeader,
            value: args.originVerifyValue,
          },
        ],
      },
    ],
    defaultCacheBehavior: {
      targetOriginId: 'alb',
      viewerProtocolPolicy: 'redirect-to-https',
      allowedMethods: [
        'GET',
        'HEAD',
        'OPTIONS',
        'PUT',
        'POST',
        'PATCH',
        'DELETE',
      ],
      cachedMethods: ['GET', 'HEAD'],
      compress: true,
      cachePolicyId: cachingDisabledPolicyId,
      originRequestPolicyId: allViewerExceptHostHeaderPolicyId,
    },
    restrictions: {
      geoRestriction: { restrictionType: 'none' },
    },
    viewerCertificate: {
      cloudfrontDefaultCertificate: true,
    },
  });

  return distribution;
}

function assumeRolePolicy(service: string): pulumi.Output<string> {
  return aws.iam.getPolicyDocumentOutput({
    statements: [
      {
        effect: 'Allow',
        actions: ['sts:AssumeRole'],
        principals: [{ type: 'Service', identifiers: [service] }],
      },
    ],
  }).json;
}

function containerDefinitions(args: {
  readonly name: string;
  readonly image: pulumi.Input<string>;
  readonly secrets: readonly SecretRef[];
  readonly logGroupName: pulumi.Input<string>;
  readonly port?: number;
  readonly healthCheck: boolean;
  readonly command?: readonly string[];
}): pulumi.Output<string> {
  return pulumi.jsonStringify([
    {
      name: args.name,
      image: args.image,
      essential: true,
      ...(args.command ? { command: args.command } : {}),
      ...(args.port
        ? {
            portMappings: [{ containerPort: args.port, protocol: 'tcp' }],
          }
        : {}),
      environment: [
        { name: 'NODE_ENV', value: 'production' },
        { name: 'PORT', value: String(apiPort) },
        { name: 'CORS_ORIGINS', value: corsOrigins },
        { name: 'GOOGLE_CLIENT_ID', value: googleClientId },
        { name: 'FRONTEND_ORIGIN', value: frontendOrigin },
      ],
      secrets: args.secrets,
      logConfiguration: {
        logDriver: 'awslogs',
        options: {
          'awslogs-group': args.logGroupName,
          'awslogs-region': awsRegion,
          'awslogs-stream-prefix': args.name,
        },
      },
      ...(args.healthCheck
        ? {
            healthCheck: {
              command: [
                'CMD-SHELL',
                `node -e "fetch('http://127.0.0.1:${apiPort}${healthPath}').then((r)=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"`,
              ],
              interval: 30,
              timeout: 5,
              retries: 3,
              startPeriod: 40,
            },
          }
        : {}),
    },
  ]);
}

export function createCollectTask(args: {
  readonly image: pulumi.Input<string>;
  readonly executionRoleArn: pulumi.Input<string>;
  readonly taskRoleArn: pulumi.Input<string>;
  readonly secrets: readonly SecretRef[];
}) {
  const logGroup = new aws.cloudwatch.LogGroup('collect', {
    name: `/ecs/${namePrefix}-collect`,
    retentionInDays: 14,
  });

  return new aws.ecs.TaskDefinition('collect', {
    family: `${namePrefix}-collect`,
    cpu: '256',
    memory: '512',
    networkMode: 'awsvpc',
    requiresCompatibilities: ['FARGATE'],
    runtimePlatform: {
      operatingSystemFamily: 'LINUX',
      cpuArchitecture: 'X86_64',
    },
    executionRoleArn: args.executionRoleArn,
    taskRoleArn: args.taskRoleArn,
    containerDefinitions: containerDefinitions({
      name: 'collect',
      image: args.image,
      secrets: args.secrets,
      logGroupName: logGroup.name,
      healthCheck: false,
      // The daily collector is not in the image yet. The task exits until it is.
      command: ['node', 'dist/scripts/collect.js'],
    }),
  });
}

export function createMigrateTask(args: {
  readonly image: pulumi.Input<string>;
  readonly executionRoleArn: pulumi.Input<string>;
  readonly taskRoleArn: pulumi.Input<string>;
  readonly secrets: readonly SecretRef[];
}) {
  const logGroup = new aws.cloudwatch.LogGroup('migrate', {
    name: `/ecs/${namePrefix}-migrate`,
    retentionInDays: 14,
  });

  return new aws.ecs.TaskDefinition('migrate', {
    family: `${namePrefix}-migrate`,
    cpu: '256',
    memory: '512',
    networkMode: 'awsvpc',
    requiresCompatibilities: ['FARGATE'],
    runtimePlatform: {
      operatingSystemFamily: 'LINUX',
      cpuArchitecture: 'X86_64',
    },
    executionRoleArn: args.executionRoleArn,
    taskRoleArn: args.taskRoleArn,
    containerDefinitions: containerDefinitions({
      name: 'migrate',
      image: args.image,
      secrets: args.secrets,
      logGroupName: logGroup.name,
      healthCheck: false,
      command: ['node_modules/.bin/prisma', 'db', 'migrate', '--yes'],
    }),
  });
}
