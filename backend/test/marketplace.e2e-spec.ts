import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';

describe('Marketplace Listings (e2e)', () => {
  let app: INestApplication;
  let token: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    // Register + login to get token
    const email = `mkt_${Date.now()}@obras.com`;
    await request(app.getHttpServer())
      .post('/auth/register')
      .send({ name: 'Seller', email, password: 'Test1234!', actor_type: 'contractor' });

    const loginRes = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email, password: 'Test1234!' });

    token = loginRes.body.access_token;
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /marketplace/listings — should return public active listings', () => {
    return request(app.getHttpServer())
      .get('/marketplace/listings')
      .expect(200)
      .expect((res) => {
        expect(Array.isArray(res.body)).toBe(true);
      });
  });

  it('POST /marketplace/listings — should create a listing (auth required)', () => {
    return request(app.getHttpServer())
      .post('/marketplace/listings')
      .set('Authorization', `Bearer ${token}`)
      .send({ price: 1500, description: 'Cemento gris 50kg' })
      .expect(201);
  });

  it('POST /marketplace/listings — should fail without auth', () => {
    return request(app.getHttpServer())
      .post('/marketplace/listings')
      .send({ price: 1500 })
      .expect(401);
  });
});
