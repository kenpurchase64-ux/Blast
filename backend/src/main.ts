import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import helmet from 'helmet';
import { AppModule } from './app.module';

async function bootstrap() {
  // rawBody is required so the Stripe webhook controller can verify signatures.
  const app = await NestFactory.create(AppModule, { rawBody: true });

  // In production set CORS_ORIGINS (comma separated) to the trusted site
  // origins, e.g. https://tidetrailapp.app,https://tidetrailapp.com
  // When unset, all origins are allowed (development convenience) — a warning
  // is printed in production so it cannot slip through unnoticed.
  const corsOrigins = (process.env.CORS_ORIGINS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  app.use(helmet());
  app.enableCors({ origin: corsOrigins.length ? corsOrigins : true });
  if (!corsOrigins.length && process.env.NODE_ENV === 'production') {
    console.warn('CORS: all origins allowed — set CORS_ORIGINS in production!');
  }

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  const port = process.env.PORT || 3000;
  await app.listen(port);
  console.log(`AdventureShare API running on port ${port}`);
}
bootstrap();

