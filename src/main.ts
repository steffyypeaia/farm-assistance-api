
import 'dotenv/config';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  // Validate required environment variables
  const jwtSecret = process.env.JWT_SECRET;
  const databaseUrl = process.env.DATABASE_URL;

  if (!jwtSecret || jwtSecret.trim().length < 32) {
    throw new Error(
      'JWT_SECRET must be configured and contain at least 32 characters.',
    );
  }

  if (!databaseUrl || !databaseUrl.trim()) {
    throw new Error('DATABASE_URL must be configured.');
  }

  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api');

  // CORS for the future Nuxt.js frontend
  app.enableCors({
    origin: 'http://localhost:3000',
    methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  await app.listen(process.env.PORT ?? 3000);
}

void bootstrap();
