import { describe, expect, it } from 'vitest';
import {
  buildDeterministicBrief,
  recommendCapability,
} from '../src/services/recommendationService.js';

describe('Layer 1 deterministic recommendation service', () => {
  it('maps AI goals and LLM keywords to AI Automation Suite', () => {
    const rec = recommendCapability({
      goal: 'add_ai',
      description:
        'We want an autonomous agent and LLM triage assistant to summarize inbound support tickets.',
      hasExistingSystem: true,
      existingSystemDetails: 'Zendesk + Node API',
      companySize: '11-50',
      timeline: '1-3-months',
    });

    expect(rec.capability.name).toBe('AI Automation Suite');
    expect(rec.matchedTerms.length).toBeGreaterThan(0);
  });

  it('maps build_product goal to Full-Stack Product Engineering', () => {
    const rec = recommendCapability({
      goal: 'build_product',
      description:
        'Launching a new SaaS customer portal with booking workflows and an operations dashboard.',
      hasExistingSystem: false,
      existingSystemDetails: '',
      companySize: '2-10',
      timeline: '1-3-months',
    });

    expect(rec.capability.name).toBe('Full-Stack Product Engineering');
  });

  it('infers CRM & Workflow Automation when goal is not_sure but integration signals appear', () => {
    const rec = recommendCapability({
      goal: 'not_sure',
      description:
        'Our sales team copies leads manually from Zoho CRM into billing spreadsheets and WhatsApp webhooks.',
      hasExistingSystem: true,
      existingSystemDetails: 'Zoho CRM and Excel',
      companySize: '11-50',
      timeline: 'asap',
    });

    expect(rec.capability.name).toBe('CRM & Workflow Automation');
  });

  it('builds a complete fallback brief with 3-5 suggested approach points', () => {
    const brief = buildDeterministicBrief({
      company: 'Northstar Ops',
      goal: 'cloud_scaling',
      description:
        'Our checkout server experiences high latency and downtime during weekend traffic spikes on AWS.',
      hasExistingSystem: true,
      existingSystemDetails: 'Single EC2 instance',
      companySize: '51-200',
      timeline: 'asap',
    });

    expect(brief.recommendedService).toBe('Cloud Infrastructure & Scaling');
    expect(brief.summary).toContain('Northstar Ops');
    expect(brief.suggestedApproach.length).toBeGreaterThanOrEqual(3);
    expect(brief.suggestedApproach.length).toBeLessThanOrEqual(5);
    expect(brief.nextStep.length).toBeGreaterThan(10);
  });
});
