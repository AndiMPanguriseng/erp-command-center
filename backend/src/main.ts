import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module.js';
import { HttpExceptionFilter, ResponseInterceptor } from './common/index.js';

const DEFAULT_DEV_ORIGINS = ['http://localhost:5173'];
const BODY_SIZE_LIMIT = '1mb';

async function bootstrap() {
  // Register the body parsers below so we control the payload size limit.
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    bodyParser: false,
  });
  const configService = app.get(ConfigService);

  app.disable('x-powered-by');
  // Built-in Nest 12 security headers (helmet 8 defaults), no extra package.
  app.useSecurityHeaders();
  app.setGlobalPrefix('api/v1');

  const isProduction = configService.get<string>('NODE_ENV') === 'production';
  const corsOrigins = (configService.get<string>('CORS_ORIGIN') ?? '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  if (isProduction && corsOrigins.length === 0) {
    throw new Error(
      'CORS_ORIGIN wajib diisi di produksi (daftar origin frontend, dipisah koma).',
    );
  }

  app.enableCors({
    // Never reflect arbitrary origins; fall back to local dev only.
    origin: corsOrigins.length > 0 ? corsOrigins : DEFAULT_DEV_ORIGINS,
    credentials: true,
  });

  app.useBodyParser('json', { limit: BODY_SIZE_LIMIT });
  app.useBodyParser('urlencoded', {
    extended: true,
    limit: BODY_SIZE_LIMIT,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  app.useGlobalInterceptors(new ResponseInterceptor());
  app.useGlobalFilters(new HttpExceptionFilter());

  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
