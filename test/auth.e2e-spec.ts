import { UserRoles } from '@auth/users/user/enums/user-roles.enum';
import { HttpStatus, INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { get_app } from './.config';

interface AuthResponse {
  access_token: string;
}

describe('Auth, (e2e)', () => {
  let app: INestApplication<App>;
  const admin = {
    code: 'admin',
    password: 'admin',
    name: 'Administrator',
    role: UserRoles.ADMIN,
  };

  beforeAll(async () => {
    app = await get_app();
  });

  afterAll(async () => {
    await app.close();
  });

  it('/auth/login (POST) - Admin com credenciais inválidas', async () => {
    await request(app.getHttpServer())
      .post('/auth/login')
      .send({ code: admin.code, password: 'abc123' })
      .expect(HttpStatus.UNAUTHORIZED);
  });

  it('/auth/login (POST) - Sem dados de login', async () => {
    await request(app.getHttpServer())
      .post('/auth/login')
      .expect(HttpStatus.BAD_REQUEST);
  });

  let ADMIN_TOKEN = '';

  it('/auth/login (POST) - Admin', async () => {
    const res = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ code: admin.code, password: admin.password })
      .expect(HttpStatus.OK);

    expect(res.body).toHaveProperty('access_token');

    const body = res.body as AuthResponse;

    expect(body.access_token).toBeDefined();
    expect(typeof body.access_token).toBe('string');

    ADMIN_TOKEN = body.access_token;
  });

  it('/auth/login (POST) - Analista sem cadastro', async () => {
    await request(app.getHttpServer())
      .post('/auth/login')
      .send({ code: 'sem_cadastro', password: 'secretpassword' })
      .expect(HttpStatus.UNAUTHORIZED);
  });

  const analyst = {
    code: 'analista04',
    password: 'secure_password',
    name: 'Analista 4',
    role: UserRoles.ANALYST,
  };

  it('/auth/create-user (POST) - Admin criando analista', async () => {
    await request(app.getHttpServer())
      .post('/auth/create-user')
      .set('Authorization', `Bearer ${ADMIN_TOKEN}`)
      .send(analyst)
      .expect(HttpStatus.CREATED);
  });

  it('/auth/create-user (POST) - Admin criando analista já criado', async () => {
    await request(app.getHttpServer())
      .post('/auth/create-user')
      .set('Authorization', `Bearer ${ADMIN_TOKEN}`)
      .send(analyst)
      .expect(HttpStatus.BAD_REQUEST);
  });

  let ANALYST_TOKEN = '';

  it('/auth/login (POST) - Analyst', async () => {
    const res = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ code: analyst.code, password: analyst.password })
      .expect(HttpStatus.OK);

    expect(res.body).toHaveProperty('access_token');

    const body = res.body as AuthResponse;

    expect(body.access_token).toBeDefined();
    expect(typeof body.access_token).toBe('string');

    ANALYST_TOKEN = body.access_token;
  });

  it('/auth/create-user (POST) - Analista tentando criar usuário', async () => {
    await request(app.getHttpServer())
      .post('/auth/create-user')
      .set('Authorization', `Bearer ${ANALYST_TOKEN}`)
      .send(analyst)
      .expect(HttpStatus.FORBIDDEN);
  });
});
