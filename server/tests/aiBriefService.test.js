import { describe, expect, it } from 'vitest';
import { GeminiBriefProvider } from '../src/services/aiBriefService.js';
import { createBriefGenerator } from '../src/services/briefGenerator.js';
import { recommendCapability } from '../src/services/recommendationService.js';

const sampleInput = {
  goal: 'modernize_system',
  description:
    'Our legacy PHP billing monolith crashes during month-end invoicing and lacks proper API boundaries.',
  hasExistingSystem: true,
  existingSystemDetails: 'Legacy PHP 7 + MySQL',
  companySize: '51-200',
  timeline: '1-3-months',
  name: 'Priya Nair',
  email: 'priya@finledger.io',
  company: 'FinLedger',
  phone: '',
};

describe('Layer 2 AI brief service & fallback', () => {
  it('validates valid JSON output from Gemini client and strips HTML', async () => {
    const fakeClient = {
      models: {
        async generateContent() {
          return {
            text: JSON.stringify({
              summary: '<b>FinLedger</b> needs to stabilize and modernize an aging PHP billing monolith.',
              recommendedService: 'System Modernization & Backend Architecture',
              reasoning: 'Month-end invoicing crashes indicate backend bottlenecks requiring API decoupling.',
              suggestedApproach: [
                'Profile slow month-end SQL queries and memory spikes.',
                'Extract invoicing into an isolated service boundary.',
                'Add automated regression tests before incremental cutover.',
              ],
              nextStep: 'Share database schema size and peak batch volume.',
            }),
          };
        },
      },
    };

    const provider = new GeminiBriefProvider({
      apiKey: 'fake-key',
      model: 'gemini-3.5-flash-lite',
      client: fakeClient,
    });

    const generator = createBriefGenerator({ aiProvider: provider });
    const result = await generator.generate(sampleInput);

    expect(result.aiGenerated).toBe(true);
    expect(result.brief.summary).not.toContain('<b>');
    expect(result.brief.suggestedApproach).toHaveLength(3);
  });

  it('falls back to Layer 1 template when AI returns malformed JSON', async () => {
    const brokenClient = {
      models: {
        async generateContent() {
          return { text: '{not-valid-json' };
        },
      },
    };

    const provider = new GeminiBriefProvider({
      apiKey: 'fake-key',
      model: 'gemini-3.5-flash-lite',
      client: brokenClient,
    });

    const generator = createBriefGenerator({ aiProvider: provider });
    const result = await generator.generate(sampleInput);

    expect(result.aiGenerated).toBe(false);
    expect(result.recommendedService).toBe('System Modernization & Backend Architecture');
    expect(result.brief.suggestedApproach.length).toBeGreaterThanOrEqual(3);
  });

  it('falls back to Layer 1 template when AI fails schema validation', async () => {
    const incompleteClient = {
      models: {
        async generateContent() {
          return {
            text: JSON.stringify({
              summary: 'Short',
              recommendedService: 'AI',
              reasoning: 'Short',
              suggestedApproach: ['Only one point'],
              nextStep: 'Call us',
            }),
          };
        },
      },
    };

    const provider = new GeminiBriefProvider({
      apiKey: 'fake-key',
      model: 'gemini-3.5-flash-lite',
      client: incompleteClient,
    });

    const generator = createBriefGenerator({ aiProvider: provider });
    const result = await generator.generate(sampleInput);

    expect(result.aiGenerated).toBe(false);
    expect(result.brief.summary).toContain('FinLedger');
  });

  it('enforces timeout and falls back when Gemini hangs', async () => {
    const slowClient = {
      models: {
        generateContent() {
          return new Promise(() => {});
        },
      },
    };

    const provider = new GeminiBriefProvider({
      apiKey: 'fake-key',
      model: 'gemini-3.5-flash-lite',
      timeoutMs: 40,
      client: slowClient,
    });

    const recommendation = recommendCapability(sampleInput);
    await expect(provider.generateBrief(sampleInput, recommendation)).rejects.toThrow(
      /timed out/i
    );

    const generator = createBriefGenerator({ aiProvider: provider });
    const result = await generator.generate(sampleInput);
    expect(result.aiGenerated).toBe(false);
  });
});
