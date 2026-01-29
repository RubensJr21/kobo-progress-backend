import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { existsSync, unlinkSync } from 'fs';
import { AppModule, dbName } from './app.module';
import { AppService } from './app.service';

async function bootstrap() {
  if (existsSync(dbName)) unlinkSync(dbName);

  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const appService = app.get(AppService);
  void appService.seed();

  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();
