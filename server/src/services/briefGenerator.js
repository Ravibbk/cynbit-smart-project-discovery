import { buildDeterministicBrief, recommendCapability } from './recommendationService.js';

/**
 * Provider-agnostic brief generator orchestrating Layer 1 deterministic mapping
 * and Layer 2 AI enrichment with guaranteed fallback.
 */
export function createBriefGenerator({ aiProvider }) {
  return {
    async generate(input) {
      const recommendation = recommendCapability(input);
      const fallbackBrief = buildDeterministicBrief(input, recommendation);

      if (!aiProvider) {
        return {
          recommendedService: recommendation.capability.name,
          brief: fallbackBrief,
          aiGenerated: false,
        };
      }

      try {
        const aiBrief = await aiProvider.generateBrief(input, recommendation);
        return {
          recommendedService: aiBrief.recommendedService || recommendation.capability.name,
          brief: aiBrief,
          aiGenerated: true,
        };
      } catch (err) {
        console.warn(`[ai-fallback] Falling back to deterministic brief: ${err?.message || 'Unknown error'}`);
        return {
          recommendedService: recommendation.capability.name,
          brief: fallbackBrief,
          aiGenerated: false,
        };
      }
    },
  };
}
