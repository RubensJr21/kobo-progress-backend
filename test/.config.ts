import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { Response } from 'supertest';
import { App } from 'supertest/types';
import { AppService } from '../src/app.service';
import { AppTestModule } from './app.module.spec';

export async function get_app(): Promise<INestApplication<App>> {
  const moduleRef = await Test.createTestingModule({
    imports: [AppTestModule],
  }).compile();

  const app = moduleRef.createNestApplication();

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  await app.init();

  const appService = app.get<AppService>(AppService);
  await appService.seed();

  return app;
}

export function print_res(res: Response) {
  console.log('STATUS:', res.statusCode);
  console.log('HEADERS:', res.headers);
  console.log('BODY:', res.body);
}
