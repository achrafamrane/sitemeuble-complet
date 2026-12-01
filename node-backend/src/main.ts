import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { NestExpressApplication } from '@nestjs/platform-express';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';
import { TransformInterceptor } from './common/transform.interceptor';
import { AllExceptionsFilter } from './common/http-exception.filter';
import { join, resolve, isAbsolute } from 'path';
import { existsSync, mkdirSync } from 'fs';

// Global serialization for BigInt in JSON responses
(BigInt.prototype as any).toJSON = function () {
  return Number(this);
};

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const logger = new Logger('Bootstrap');
  const configService = app.get(ConfigService);

  // File storage directory strictly configured via environment variable UPLOAD_DIR
  const uploadDir = configService.get<string>('UPLOAD_DIR') || process.env.UPLOAD_DIR;
  if (!uploadDir) {
    logger.error('CRITICAL: UPLOAD_DIR environment variable is not defined!');
    throw new Error('UPLOAD_DIR environment variable must be specified for file storage.');
  }

  const resolvedUploadDir = isAbsolute(uploadDir) ? uploadDir : resolve(process.cwd(), uploadDir);
  if (!existsSync(resolvedUploadDir)) {
    mkdirSync(resolvedUploadDir, { recursive: true });
    logger.log(`Created external upload directory: ${resolvedUploadDir}`);
  }
  logger.log(`📁 File storage path (UPLOAD_DIR): ${resolvedUploadDir}`);

  // Enable CORS allowing all origins (reflects origin to support credentials: true)
  app.enableCors({
    origin: true,
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    allowedHeaders: '*',
    credentials: true,
    maxAge: 3600,
  });

  // Serve static assets from external upload directory with explicit CORS & CORP headers
  app.useStaticAssets(resolvedUploadDir, {
    prefix: '/uploads/',
    setHeaders: (res) => {
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', '*');
      res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    },
  });

  // Global validation and serialization
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: false,
    }),
  );
  app.useGlobalInterceptors(new TransformInterceptor());
  app.useGlobalFilters(new AllExceptionsFilter());

  // Swagger OpenAPI configuration
  const config = new DocumentBuilder()
    .setTitle('Amrane Meuble Backend API')
    .setDescription('Full REST API migrated from Spring Boot to NestJS & Prisma')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('swagger-ui.html', app, document);
  SwaggerModule.setup('api-docs', app, document);

  const port = process.env.PORT || 8089;
  await app.listen(port);
  logger.log(`🚀 Application is running on: http://localhost:${port}`);
  logger.log(`📚 Swagger documentation available at: http://localhost:${port}/swagger-ui.html`);
}

bootstrap();
