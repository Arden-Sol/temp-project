import * as aws from '@pulumi/aws';
import type * as pulumi from '@pulumi/pulumi';
import { discordWebhookUrl, namePrefix, tourApiKey } from './config';

export function createSecrets(databaseUrl: pulumi.Input<string>) {
  const databaseUrlSecret = new aws.secretsmanager.Secret('database-url', {
    name: `${namePrefix}/database-url`,
  });
  const databaseUrlVersion = new aws.secretsmanager.SecretVersion(
    'database-url',
    {
      secretId: databaseUrlSecret.id,
      secretString: databaseUrl,
    },
  );

  const tourApiSecret = new aws.secretsmanager.Secret('tour-api-key', {
    name: `${namePrefix}/tour-api-key`,
  });
  const tourApiVersion = new aws.secretsmanager.SecretVersion('tour-api-key', {
    secretId: tourApiSecret.id,
    secretString: tourApiKey,
  });

  const versions: aws.secretsmanager.SecretVersion[] = [
    databaseUrlVersion,
    tourApiVersion,
  ];

  let discordWebhookSecret: aws.secretsmanager.Secret | undefined;
  if (discordWebhookUrl) {
    discordWebhookSecret = new aws.secretsmanager.Secret('discord-webhook', {
      name: `${namePrefix}/discord-webhook`,
    });
    versions.push(
      new aws.secretsmanager.SecretVersion('discord-webhook', {
        secretId: discordWebhookSecret.id,
        secretString: discordWebhookUrl,
      }),
    );
  }

  return {
    databaseUrlSecret,
    tourApiSecret,
    discordWebhookSecret,
    versions,
  };
}
