import * as aws from '@pulumi/aws';

const availabilityZones = ['ap-northeast-2a', 'ap-northeast-2c'];
const publicCidrs = ['10.0.1.0/24', '10.0.2.0/24'];
const privateCidrs = ['10.0.11.0/24', '10.0.12.0/24'];

export function createNetwork() {
  const vpc = new aws.ec2.Vpc('api', {
    cidrBlock: '10.0.0.0/16',
    enableDnsHostnames: true,
    enableDnsSupport: true,
  });

  const internetGateway = new aws.ec2.InternetGateway('api', { vpcId: vpc.id });
  const publicRouteTable = new aws.ec2.RouteTable('public', {
    vpcId: vpc.id,
    routes: [
      {
        cidrBlock: '0.0.0.0/0',
        gatewayId: internetGateway.id,
      },
    ],
  });

  const publicSubnets = availabilityZones.map(
    (availabilityZone, index) =>
      new aws.ec2.Subnet(`public-${index}`, {
        vpcId: vpc.id,
        cidrBlock: publicCidrs[index],
        availabilityZone,
        mapPublicIpOnLaunch: true,
      }),
  );
  publicSubnets.forEach(
    (subnet, index) =>
      new aws.ec2.RouteTableAssociation(`public-${index}`, {
        subnetId: subnet.id,
        routeTableId: publicRouteTable.id,
      }),
  );

  const privateSubnets = availabilityZones.map(
    (availabilityZone, index) =>
      new aws.ec2.Subnet(`private-${index}`, {
        vpcId: vpc.id,
        cidrBlock: privateCidrs[index],
        availabilityZone,
      }),
  );

  const cloudFrontPrefixes = aws.ec2.getManagedPrefixListOutput({
    name: 'com.amazonaws.global.cloudfront.origin-facing',
  });

  const albSecurityGroup = new aws.ec2.SecurityGroup('alb', {
    vpcId: vpc.id,
    description: 'API load balancer, CloudFront only',
    ingress: [
      {
        protocol: 'tcp',
        fromPort: 80,
        toPort: 80,
        prefixListIds: [cloudFrontPrefixes.id],
        description: 'CloudFront origin facing',
      },
    ],
    egress: [
      {
        protocol: '-1',
        fromPort: 0,
        toPort: 0,
        cidrBlocks: ['0.0.0.0/0'],
      },
    ],
  });

  const taskSecurityGroup = new aws.ec2.SecurityGroup('tasks', {
    vpcId: vpc.id,
    description: 'API and collection tasks',
    ingress: [
      {
        protocol: 'tcp',
        fromPort: 4000,
        toPort: 4000,
        securityGroups: [albSecurityGroup.id],
        description: 'Load balancer to API',
      },
    ],
    egress: [
      {
        protocol: '-1',
        fromPort: 0,
        toPort: 0,
        cidrBlocks: ['0.0.0.0/0'],
      },
    ],
  });

  const databaseSecurityGroup = new aws.ec2.SecurityGroup('database', {
    vpcId: vpc.id,
    description: 'Postgres, tasks only',
    ingress: [
      {
        protocol: 'tcp',
        fromPort: 5432,
        toPort: 5432,
        securityGroups: [taskSecurityGroup.id],
        description: 'Tasks to Postgres',
      },
    ],
  });

  return {
    vpc,
    publicSubnetIds: publicSubnets.map((subnet) => subnet.id),
    privateSubnetIds: privateSubnets.map((subnet) => subnet.id),
    albSecurityGroup,
    taskSecurityGroup,
    databaseSecurityGroup,
  };
}
