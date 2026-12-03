import { describe, expect, it } from 'vitest';
import { validateEnv } from '../src/config/env.js';
import { formatCsvCell, sanitizePlainText } from '../src/utils/sanitize.js';
import { aiBriefSchema, discoveryInputSchema } from '../src/utils/validation.js';

describe('validation & sanitization', () => {
  const validPayload = {
    goal: 'automate_process',
    description:
      'Our operations team spends three hours daily copying order data between spreadsheets and WhatsApp.',
    hasExistingSystem: true,
    existingSystemDetails: 'Google Sheets and WhatsApp Business',
    companySize: '11-50',
    timeline: '1-3-months',
    name: 'Aarav Mehta',
    email: 'AARAV@ACME.IN',
    company: 'Acme Logistics',
    phone: '+91 9876543210',
    website: '',
  };

  it('accepts a valid discovery payload and normalizes email', () => {
    const result = discoveryInputSchema.safeParse(validPayload);
    expect(result.success).toBe(true);
    expect(result.data.email).toBe('aarav@acme.in');
  });

  it('strips HTML angle brackets and control characters from plain text', () => {
    const cleaned = sanitizePlainText('  <script>alert(1)</script> Hello\u0007   world ');
    expect(cleaned).toBe('scriptalert(1)/script Hello world');
    expect(cleaned).not.toContain('<');
    expect(cleaned).not.toContain('>');
  });

  it('rejects descriptions shorter than 30 characters', () => {
    const result = discoveryInputSchema.safeParse({
      ...validPayload,
      description: 'Need a website fast',
    });
    expect(result.success).toBe(false);
  });

  it('rejects invalid email addresses and unknown goals', () => {
    const badEmail = discoveryInputSchema.safeParse({
      ...validPayload,
      email: 'not-an-email',
    });
    const badGoal = discoveryInputSchema.safeParse({
      ...validPayload,
      goal: 'unknown_goal',
    });
    expect(badEmail.success).toBe(false);
    expect(badGoal.success).toBe(false);
  });

  it('validates AI brief schema strictly for 3 to 5 approach items', () => {
    const validBrief = aiBriefSchema.safeParse({
      summary: 'Acme Logistics needs workflow automation across manual spreadsheet handoffs.',
      recommendedService: 'CRM & Workflow Automation',
      reasoning: 'Manual copy-paste steps between Sheets and messaging tools fit webhook automation.',
      suggestedApproach: [
        'Map source and destination fields.',
        'Build idempotent webhook handlers.',
        'Add sync failure alerts.',
      ],
      nextStep: 'List the tools involved in daily order handoffs.',
    });
    expect(validBrief.success).toBe(true);

    const tooFewSteps = aiBriefSchema.safeParse({
      summary: 'Acme Logistics needs workflow automation across manual spreadsheet handoffs.',
      recommendedService: 'CRM & Workflow Automation',
      reasoning: 'Manual copy-paste steps between Sheets and messaging tools fit webhook automation.',
      suggestedApproach: ['Only one step'],
      nextStep: 'List the tools involved.',
    });
    expect(tooFewSteps.success).toBe(false);
  });

  it('neutralizes CSV formula prefixes cleanly', () => {
    expect(formatCsvCell('=CMD("calc")')).toBe('"\'=CMD(""calc"")"');
    expect(formatCsvCell('+123')).toBe('"\'+123"');
    expect(formatCsvCell('Normal text')).toBe('"Normal text"');
  });

  it('validates required environment variables at startup', () => {
    expect(() =>
      validateEnv({
        NODE_ENV: 'production',
        PORT: '3000',
        MONGODB_URI: 'mongodb://localhost:27017/cynbit',
        GEMINI_API_KEY: 'key-123',
        GEMINI_MODEL: 'gemini-3.5-flash-lite',
        ADMIN_PASSWORD: 'strong-admin-password',
        SESSION_SECRET: 'at-least-sixteen-chars-secret',
      })
    ).not.toThrow();

    expect(() =>
      validateEnv({
        NODE_ENV: 'production',
        PORT: '3000',
        MONGODB_URI: '',
      })
    ).toThrow(/Invalid environment configuration/);
  });
});
