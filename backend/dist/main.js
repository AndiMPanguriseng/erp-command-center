import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { HttpExceptionFilter, ResponseInterceptor } from './common/index.js';
const DEFAULT_DEV_ORIGINS = ['http://localhost:5173'];
const BODY_SIZE_LIMIT = '1mb';
async function bootstrap() {
    const app = await NestFactory.create(AppModule, {
        bodyParser: false,
    });
    const configService = app.get(ConfigService);
    app.disable('x-powered-by');
    app.useSecurityHeaders();
    app.setGlobalPrefix('api/v1');
    const isProduction = configService.get('NODE_ENV') === 'production';
    const corsOrigins = (configService.get('CORS_ORIGIN') ?? '')
        .split(',')
        .map((origin) => origin.trim())
        .filter(Boolean);
    if (isProduction && corsOrigins.length === 0) {
        throw new Error('CORS_ORIGIN wajib diisi di produksi (daftar origin frontend, dipisah koma).');
    }
    app.enableCors({
        origin: corsOrigins.length > 0 ? corsOrigins : DEFAULT_DEV_ORIGINS,
        credentials: true,
    });
    app.useBodyParser('json', { limit: BODY_SIZE_LIMIT });
    app.useBodyParser('urlencoded', {
        extended: true,
        limit: BODY_SIZE_LIMIT,
    });
    app.useGlobalPipes(new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
    }));
    app.useGlobalInterceptors(new ResponseInterceptor());
    app.useGlobalFilters(new HttpExceptionFilter());
    await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
