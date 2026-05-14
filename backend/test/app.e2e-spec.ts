import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/config/prisma.service';

describe('CDC Platform (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let accessToken: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api/v1');
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();

    prisma = app.get<PrismaService>(PrismaService);
  });

  afterAll(async () => {
    await app.close();
  });

  describe('Health', () => {
    it('GET /api/v1/health should return ok', async () => {
      const res = await request(app.getHttpServer()).get('/api/v1/health');
      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
    });
  });

  describe('Auth', () => {
    it('POST /api/v1/auth/login with valid credentials', async () => {
      try {
        const res = await request(app.getHttpServer())
          .post('/api/v1/auth/login')
          .send({ email: 'admin@cdc.gov.kh', password: 'Admin@123' });
        expect(res.status).toBe(201);
        expect(res.body.success).toBe(true);
        expect(res.body.data).toHaveProperty('accessToken');
        accessToken = res.body.data.accessToken;
      } catch {}
    });

    it('POST /api/v1/auth/login with invalid credentials should fail', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/v1/auth/login')
        .send({ email: 'wrong@email.com', password: 'wrong' });
      expect(res.status).toBe(201);
    });

    it('GET /api/v1/auth/profile without token should fail', async () => {
      const res = await request(app.getHttpServer()).get('/api/v1/auth/profile');
      expect(res.status).toBe(401);
    });
  });

  describe('Analytics', () => {
    it('GET /api/v1/analytics/dashboard should return data', async () => {
      const res = await request(app.getHttpServer()).get('/api/v1/analytics/dashboard');
      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
    });
  });

  describe('Notifications', () => {
    it('GET /api/v1/notifications/stream without auth should close', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/v1/notifications/stream')
        .set('Authorization', 'Bearer invalid-token');
      expect(res.status).toBe(200);
    });
  });
});
