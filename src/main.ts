
import 'dotenv/config';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';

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

  // CORS for local development and deployed frontend
  const allowedOrigins = [
    'http://localhost:3001',
    ...(process.env.FRONTEND_URL ? [process.env.FRONTEND_URL] : []),
  ];

  app.enableCors({
    origin: allowedOrigins,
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

  // Swagger API Documentation
  const config = new DocumentBuilder()
    .setTitle('Farm Assistance System API')
    .setDescription(
      'API documentation for the Farm Assistance System. ' +
        'This API manages farmers, assistance programs, eligibility, ' +
        'assistance requests, distributions, inventory, feedback, users, and audit logs.',
    )
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);

  SwaggerModule.setup('docs', app, document, {
    useGlobalPrefix: true,
  });

  // Render server configuration
  const port = Number(process.env.PORT) || 3000;

  await app.listen(port, '0.0.0.0');

  console.log(`Application running on port ${port}`);
  console.log(`Swagger documentation: /api/docs`);
}

void bootstrap();
