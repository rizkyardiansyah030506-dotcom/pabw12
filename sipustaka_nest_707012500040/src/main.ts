import { NestFactory } from '@nestjs/core';
import { UnprocessableEntityException, ValidationError, ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // semua alamat API diawali /api
  app.setGlobalPrefix('api');

  // izinkan React (Vite) mengakses API ini
  app.enableCors({
    origin: 'http://localhost:5173',
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  });

  // validasi input: error berstatus 422, format { message, errors }
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      exceptionFactory: (validationErrors: ValidationError[] = []) => {
        const errors: Record<string, string[]> = {};
        for (const err of validationErrors) {
          errors[err.property] = Object.values(err.constraints ?? {});
        }
        return new UnprocessableEntityException({
          message: 'The given data was invalid.',
          errors,
        });
      },
    }),
  );

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();