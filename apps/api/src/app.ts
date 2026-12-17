import {
  BadRequestException,
  type INestApplication,
  StandardSchemaValidationPipe,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { NestFactory } from '@nestjs/core';
import { AllExceptionsFilter } from '#filters';
import { ERROR_MESSAGE } from '#constants';
import { corsOptions } from '#config';
import { AppModule } from './app.module.js';

type ValidationIssue = {
  readonly message: string;
  readonly path?: ReadonlyArray<PropertyKey | { readonly key: PropertyKey }>;
};

function toValidationDetails(
  issues: readonly ValidationIssue[],
): Record<string, string[]> {
  const details: Record<string, string[]> = {};

  for (const issue of issues) {
    const key =
      issue.path
        ?.map((part) =>
          typeof part === 'object' && part !== null && 'key' in part
            ? String(part.key)
            : String(part),
        )
        .join('.') || '_form';

    details[key] ??= [];
    details[key].push(issue.message);
  }

  return details;
}

function applyMiddleware(app: INestApplication) {
  app.useGlobalPipes(
    new StandardSchemaValidationPipe({
      exceptionFactory: (issues) =>
        new BadRequestException({
          message: ERROR_MESSAGE.VALIDATION_FAILED,
          details: toValidationDetails(issues),
        }),
    }),
  );
}

function applyRoutes(app: INestApplication) {
  app.setGlobalPrefix('api');
  app
    .getHttpAdapter()
    .get('/api/health', (_request: Request, response: Response) => {
      response.status(200).send('ok');
    });
}

function applyErrorHandling(app: INestApplication) {
  app.useGlobalFilters(new AllExceptionsFilter());
}

export async function createApp(): Promise<INestApplication> {
  const app = await NestFactory.create(AppModule, { cors: corsOptions });

  applyMiddleware(app);
  applyRoutes(app);
  applyErrorHandling(app);

  return app;
}
