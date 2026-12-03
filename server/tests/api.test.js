import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { connectDatabase, disconnectDatabase } from '../src/config/db.js';
import { DiscoveryRequest } from '../src/models/DiscoveryRequest.js';

const testEnv = {
  NODE_ENV: 'test',
  PORT: 3000,
  MONGODB_URI: 'mongodb://127.0.0.1:27017/test',
  GEMINI_API_KEY: 'test-key',
  GEMINI_MODEL: 'gemini-3.5-flash-lite',
  ADMIN_PASSWORD: 'super-secret-admin-pass',
  SESSION_SECRET: 'test-session-secret-32-characters-long',
};

const validSubmission = {
  goal: 'add_ai',
  description:
    'We process 400 customer support tickets daily and want an AI triage system that drafts replies.',
  hasExistingSystem: true,
  existingSystemDetails: 'Freshdesk and Node.js backend',
  companySize: '11-50',
  timeline: '1-3-months',
  name: 'Rohan Sharma',
  email: 'rohan@supportflow.in',
  company: 'SupportFlow',
  phone: '+91 9988776655',
  website: '',
  idempotencyKey: 'req-unique-key-1001',
};

describe('Discovery & Admin API integration', () => {
  let mongoServer;

  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    await connectDatabase(mongoServer.getUri());
  }, 120_000);

  afterAll(async () => {
    await disconnectDatabase();
    if (mongoServer) {
      await mongoServer.stop();
    }
  });

  beforeEach(async () => {
    await DiscoveryRequest.deleteMany({});
  });

  it('GET /api/health returns 200 when DB is connected', async () => {
    const app = createApp({ env: testEnv, aiProvider: null });
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.dbConnected).toBe(true);
  });

  it('POST /api/discovery succeeds with AI provider and persists record', async () => {
    const mockAiProvider = {
      async generateBrief() {
        return {
          summary: 'SupportFlow wants AI-assisted ticket triage on top of Freshdesk.',
          recommendedService: 'AI Automation Suite',
          reasoning: 'High daily ticket volume is suited for structured LLM classification.',
          suggestedApproach: [
            'Sample historical tickets to define triage categories.',
            'Build a Freshdesk webhook handler with confidence thresholds.',
            'Route low-confidence tickets to human agents for review.',
          ],
          nextStep: 'Export 20 anonymized ticket examples for evaluation.',
        };
      },
    };

    const app = createApp({ env: testEnv, aiProvider: mockAiProvider });
    const res = await request(app).post('/api/discovery').send(validSubmission);

    expect(res.status).toBe(201);
    expect(res.body.aiGenerated).toBe(true);
    expect(res.body.recommendedService).toBe('AI Automation Suite');

    const stored = await DiscoveryRequest.findById(res.body.id).lean();
    expect(stored).not.toBeNull();
    expect(stored.email).toBe('rohan@supportflow.in');
    expect(stored.status).toBe('new');
  });

  it('POST /api/discovery falls back cleanly when AI provider throws', async () => {
    const failingAiProvider = {
      async generateBrief() {
        throw new Error('Upstream 503');
      },
    };

    const app = createApp({ env: testEnv, aiProvider: failingAiProvider });
    const res = await request(app).post('/api/discovery').send({
      ...validSubmission,
      idempotencyKey: 'req-unique-key-1002',
    });

    expect(res.status).toBe(201);
    expect(res.body.aiGenerated).toBe(false);
    expect(res.body.brief.suggestedApproach.length).toBeGreaterThanOrEqual(3);
  });

  it('POST /api/discovery rejects invalid payloads and honeypot submissions', async () => {
    const app = createApp({ env: testEnv, aiProvider: null });

    const invalidRes = await request(app).post('/api/discovery').send({
      ...validSubmission,
      email: 'bad-email',
      description: 'too short',
    });
    expect(invalidRes.status).toBe(400);
    expect(invalidRes.body.code).toBe('VALIDATION_ERROR');
    expect(invalidRes.body.fieldErrors.email).toBeDefined();

    const botRes = await request(app).post('/api/discovery').send({
      ...validSubmission,
      website: 'https://spam.example.com',
      idempotencyKey: 'req-unique-key-1003',
    });
    expect(botRes.status).toBe(400);
  });

  it('POST /api/discovery blocks duplicate submissions via idempotency key', async () => {
    const app = createApp({ env: testEnv, aiProvider: null });

    const first = await request(app).post('/api/discovery').send(validSubmission);
    expect(first.status).toBe(201);

    const second = await request(app).post('/api/discovery').send(validSubmission);
    expect(second.status).toBe(409);
    expect(second.body.code).toBe('DUPLICATE_SUBMISSION');
  });

  it('POST /api/discovery enforces rate limiting', async () => {
    const app = createApp({
      env: testEnv,
      aiProvider: null,
      discoveryRateLimitOptions: { max: 2, windowMs: 60_000 },
    });

    await request(app).post('/api/discovery').send({
      ...validSubmission,
      idempotencyKey: 'rate-1',
      email: 'one@example.com',
    });
    await request(app).post('/api/discovery').send({
      ...validSubmission,
      idempotencyKey: 'rate-2',
      email: 'two@example.com',
    });
    const blocked = await request(app).post('/api/discovery').send({
      ...validSubmission,
      idempotencyKey: 'rate-3',
      email: 'three@example.com',
    });

    expect(blocked.status).toBe(429);
    expect(blocked.body.code).toBe('RATE_LIMITED');
  });

  it('admin auth protects requests, supports filtering, status patch, and CSV export', async () => {
    const app = createApp({ env: testEnv, aiProvider: null });

    const unauthRes = await request(app).get('/api/admin/requests');
    expect(unauthRes.status).toBe(401);

    const badLogin = await request(app)
      .post('/api/admin/login')
      .send({ password: 'wrong-password' });
    expect(badLogin.status).toBe(401);

    const created = await request(app).post('/api/discovery').send({
      ...validSubmission,
      idempotencyKey: 'admin-test-1',
    });
    expect(created.status).toBe(201);

    const loginRes = await request(app)
      .post('/api/admin/login')
      .send({ password: testEnv.ADMIN_PASSWORD });
    expect(loginRes.status).toBe(200);
    const { token } = loginRes.body;

    const listRes = await request(app)
      .get('/api/admin/requests?search=SupportFlow&status=new')
      .set('Authorization', `Bearer ${token}`);
    expect(listRes.status).toBe(200);
    expect(listRes.body.total).toBe(1);

    const patchRes = await request(app)
      .patch(`/api/admin/requests/${created.body.id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'reviewing' });
    expect(patchRes.status).toBe(200);
    expect(patchRes.body.item.status).toBe('reviewing');

    const csvRes = await request(app)
      .get('/api/admin/requests/export')
      .set('Authorization', `Bearer ${token}`);
    expect(csvRes.status).toBe(200);
    expect(csvRes.headers['content-type']).toContain('text/csv');
    expect(csvRes.text).toContain('SupportFlow');
  });

  it('returns 503 gracefully when database is disconnected', async () => {
    const app = createApp({ env: testEnv, aiProvider: null });
    await disconnectDatabase();

    const healthRes = await request(app).get('/api/health');
    expect(healthRes.status).toBe(503);
    expect(healthRes.body.dbConnected).toBe(false);

    const submitRes = await request(app).post('/api/discovery').send({
      ...validSubmission,
      idempotencyKey: 'db-down-1',
    });
    expect(submitRes.status).toBe(503);
    expect(submitRes.body.code).toBe('DB_UNAVAILABLE');

    await connectDatabase(mongoServer.getUri());
  });
});
