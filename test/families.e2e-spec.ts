import { UserRoles } from '@auth/users/user/enums/user-roles.enum';
import { HttpStatus, INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { get_app } from './.config';

interface AuthResponse {
  access_token: string;
}

describe('Families, (e2e)', () => {
  let app: INestApplication<App>;
  const admin = {
    code: 'admin',
    password: 'admin',
    name: 'Administrator',
    role: UserRoles.ADMIN,
  };

  const analyst = {
    code: 'analista04',
    password: 'secure_password',
    name: 'Analista 4',
    role: UserRoles.ANALYST,
  };

  beforeAll(async () => {
    app = await get_app();
  });

  afterAll(async () => {
    await app.close();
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

  it('/auth/create-user (POST) - Admin criando analista', async () => {
    await request(app.getHttpServer())
      .post('/auth/create-user')
      .set('Authorization', `Bearer ${ADMIN_TOKEN}`)
      .send(analyst)
      .expect(HttpStatus.CREATED);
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

  const family = {
    id: 'F250001234',
    head_name: 'João da Silva',
  };

  it('/families (POST) - Criar uma família, sem fornecer autenticação', async () => {
    await request(app.getHttpServer())
      .post('/families')
      .send(family)
      .expect(HttpStatus.UNAUTHORIZED);
  });

  it('/families (POST) - Criar uma família, utilizando usuário sem autorização', async () => {
    await request(app.getHttpServer())
      .post('/families')
      .set('Authorization', `Bearer ${ANALYST_TOKEN}`)
      .send(family)
      .expect(HttpStatus.FORBIDDEN);
  });

  it('/families (POST) - Criar uma família sem dados', async () => {
    await request(app.getHttpServer())
      .post('/families')
      .set('Authorization', `Bearer ${ADMIN_TOKEN}`)
      .expect(HttpStatus.BAD_REQUEST);
  });

  it('/families (POST) - Criar uma família com id inválido', async () => {
    await request(app.getHttpServer())
      .post('/families')
      .set('Authorization', `Bearer ${ADMIN_TOKEN}`)
      .send({
        ...family,
        id: 'F20250001234',
      })
      .expect(HttpStatus.BAD_REQUEST);
  });

  it('/families (POST) - Criar uma família', async () => {
    await request(app.getHttpServer())
      .post('/families')
      .set('Authorization', `Bearer ${ADMIN_TOKEN}`)
      .send(family)
      .expect(HttpStatus.CREATED);
  });

  const other_analyst = {
    code: 'analista05',
    password: 'secure_password',
    name: 'Analista 5',
    role: UserRoles.ANALYST,
  };

  it('/auth/create-user (POST) - Admin criando outro analista', async () => {
    await request(app.getHttpServer())
      .post('/auth/create-user')
      .set('Authorization', `Bearer ${ADMIN_TOKEN}`)
      .send(other_analyst)
      .expect(HttpStatus.CREATED);
  });

  let OTHER_ANALYST_TOKEN = '';

  it('/auth/login (POST) - Other Analyst', async () => {
    const res = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ code: other_analyst.code, password: other_analyst.password })
      .expect(HttpStatus.OK);

    expect(res.body).toHaveProperty('access_token');

    const body = res.body as AuthResponse;

    expect(body.access_token).toBeDefined();
    expect(typeof body.access_token).toBe('string');

    OTHER_ANALYST_TOKEN = body.access_token;
  });

  const assign_data = {
    analyst_code: analyst.code,
  };

  it(`/families/assign/${family.id} (POST) - Tentar atribuir família a um analista, sem fornecer autenticação`, async () => {
    await request(app.getHttpServer())
      .post(`/families/assign/${family.id}`)
      .send(assign_data)
      .expect(HttpStatus.UNAUTHORIZED);
  });

  it(`/families/assign/${family.id} (POST) - Tentar atribuir família a um analista, utilizando usuário sem autorização`, async () => {
    await request(app.getHttpServer())
      .post(`/families/assign/${family.id}`)
      .set('Authorization', `Bearer ${OTHER_ANALYST_TOKEN}`)
      .send(assign_data)
      .expect(HttpStatus.FORBIDDEN);
  });

  it(`/families/assign/${family.id} (POST) - Tentar atribuir família a um analista, utilizando usuário com autorização`, async () => {
    await request(app.getHttpServer())
      .post(`/families/assign/${family.id}`)
      .set('Authorization', `Bearer ${ADMIN_TOKEN}`)
      .send(assign_data)
      .expect(HttpStatus.NO_CONTENT);
  });

  it(`/families/${family.id} (GET) - Obter família atribuída, sem fornecer autenticação`, async () => {
    await request(app.getHttpServer())
      .get(`/families/${family.id}`)
      .expect(HttpStatus.UNAUTHORIZED);
  });

  it(`/families/${family.id} (GET) - Obter família atribuída, utilizando analista sem autorização`, async () => {
    await request(app.getHttpServer())
      .get(`/families/${family.id}`)
      .set('Authorization', `Bearer ${OTHER_ANALYST_TOKEN}`)
      .expect(HttpStatus.FORBIDDEN);
  });

  it(`/families/${family.id} (GET) - Obter família atribuída, utilizando analista com autorização`, async () => {
    await request(app.getHttpServer())
      .get(`/families/${family.id}`)
      .set('Authorization', `Bearer ${ANALYST_TOKEN}`)
      .expect(HttpStatus.OK);
  });

  const non_existent_family = 'F260005678';

  it(`/families/${non_existent_family} (GET) - Obter família não existente, utilizando analista com autorização`, async () => {
    await request(app.getHttpServer())
      .get(`/families/${non_existent_family}`)
      .set('Authorization', `Bearer ${ANALYST_TOKEN}`)
      .expect(HttpStatus.NOT_FOUND);
  });

  it(`/families/ (GET) - Obter todas as famílias do analista, sem autenticação`, async () => {
    await request(app.getHttpServer())
      .get(`/families`)
      .expect(HttpStatus.UNAUTHORIZED);
  });

  it(`/families/ (GET) - Obter todas as famílias do analista`, async () => {
    await request(app.getHttpServer())
      .get(`/families`)
      .set('Authorization', `Bearer ${ANALYST_TOKEN}`)
      .expect(HttpStatus.OK);
  });

  it(`/families/assign/${family.id}/request (POST) - Solicitar atribuição da família, sem autenticação`, async () => {
    await request(app.getHttpServer())
      .post(`/families/assign/${family.id}/request`)
      .expect(HttpStatus.UNAUTHORIZED);
  });

  it(`/families/assign/${family.id}/request (POST) - Solicitar atribuição da família, utilizando usuário sem autorização`, async () => {
    await request(app.getHttpServer())
      .post(`/families/assign/${family.id}/request`)
      .set('Authorization', `Bearer ${OTHER_ANALYST_TOKEN}`)
      .expect(HttpStatus.NO_CONTENT);
  });

  it(`/families/assign/${family.id}/request (POST) - Solicitar atribuição da família em processo de atribuição`, async () => {
    await request(app.getHttpServer())
      .post(`/families/assign/${family.id}/request`)
      .set('Authorization', `Bearer ${OTHER_ANALYST_TOKEN}`)
      .expect(HttpStatus.CONFLICT);
  });
});
