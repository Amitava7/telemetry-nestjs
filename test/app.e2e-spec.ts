import { describe, it, beforeAll, afterAll, expect } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';

describe('Telemetry Service (E2E)', () => {
  let app: INestApplication;
  let missionId: string;
  let probeId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('Mission & Probe Creation', () => {
    it('/probes (POST) - Create Probe and Implicit Mission', async () => {
      const res = await request(app.getHttpServer())
        .post('/probes')
        .send({ name: 'Voyager 1' })
        .expect(201);

      expect(res.body).toHaveProperty('id');
      expect(res.body).toHaveProperty('missionId');

      probeId = res.body.id;
      missionId = res.body.missionId;
    });

    it('/missions/:id/status (GET) - Initial Status', async () => {
      const res = await request(app.getHttpServer())
        .get(`/missions/${missionId}/status`)
        .expect(200);

      expect(res.body.aggregated.probeCount).toBe(1);
      expect(res.body.aggregated.probesWithAnomaly).toBe(0);
      expect(res.body.aggregated.averageBattery).toBeNull();
      expect(res.body.probes[0].probeId).toBe(probeId);
    });
  });

  describe('Telemetry Processing', () => {
    it('/telemetry (POST) - Valid Data', async () => {
      await request(app.getHttpServer())
        .post('/telemetry')
        .send({
          probeId,
          metrics: { temperature: 25, battery: 90, signal: 100 }
        })
        .expect(202)
        .expect((res) => {
          expect(res.body.status).toBe('accepted');
        });
    });

    it('/missions/:id/status (GET) - After Normal Data', async () => {
      // Allow event bus to process (synchronous, but good practice to wait if it were async)
      const res = await request(app.getHttpServer())
        .get(`/missions/${missionId}/status`)
        .expect(200);

      expect(res.body.aggregated.averageBattery).toBe(90);
      expect(res.body.aggregated.probesWithAnomaly).toBe(0);
      expect(res.body.probes[0].battery).toBe(90);
    });

    it('/telemetry (POST) - Anomaly Data (Low Battery)', async () => {
      await request(app.getHttpServer())
        .post('/telemetry')
        .send({
          probeId,
          metrics: { battery: 10 } // < 20%
        })
        .expect(202);
    });

    it('/missions/:id/status (GET) - After Anomaly', async () => {
      const res = await request(app.getHttpServer())
        .get(`/missions/${missionId}/status`)
        .expect(200);

      expect(res.body.aggregated.probesWithAnomaly).toBe(1);
      // Average is calculated based on latest state of all probes. 
      // Only 1 probe exists, its battery is now 10.
      expect(res.body.aggregated.averageBattery).toBe(10);
      expect(res.body.probes[0].anomaly).toBe(true);
    });

    it('/telemetry (POST) - Invalid Probe ID', async () => {
      await request(app.getHttpServer())
        .post('/telemetry')
        .send({
          probeId: '00000000-0000-0000-0000-000000000000',
          metrics: { battery: 50 }
        })
        .expect(404);
    });
  });
});
