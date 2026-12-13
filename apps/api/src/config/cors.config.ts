import type { CorsOptions } from '@nestjs/common';
import { corsOrigins, isProduction } from '#config';

export const corsOptions: CorsOptions = {
  origin: isProduction ? corsOrigins : true,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};
