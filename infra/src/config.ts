import * as pulumi from '@pulumi/pulumi';

const config = new pulumi.Config();

export const stack = pulumi.getStack();
export const namePrefix = `nori-${stack}`;
export const awsRegion = new pulumi.Config('aws').require('region');

export const imageTag = config.get('imageTag') ?? 'latest';
export const corsOrigins = config.get('corsOrigins') ?? '';
export const tourApiKey = config.requireSecret('tourApiKey');
export const discordWebhookUrl = config.getSecret('discordWebhookUrl');
export const googleClientId = config.require('googleClientId');
export const googleClientSecret = config.requireSecret('googleClientSecret');
export const frontendOrigin = config.require('frontendOrigin');

export const apiPort = 4000;
export const healthPath = '/api/health';
export const originVerifyHeader = 'X-Origin-Verify';

export const dbName = 'nori';
export const dbUsername = 'nori';
