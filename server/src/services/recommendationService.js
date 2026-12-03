import {
  CAPABILITY_CATALOG,
  COMPANY_SIZE_LABELS,
  GOAL_LABELS,
  TIMELINE_LABELS,
} from '../config/capabilities.js';

function escapeRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function countKeywordScore(text, keywords) {
  const lower = text.toLowerCase();
  let score = 0;
  const matchedTerms = [];

  for (const { term, weight } of keywords) {
    const pattern = new RegExp(`\\b${escapeRegExp(term)}\\b`, 'i');
    if (pattern.test(lower)) {
      score += weight;
      matchedTerms.push(term);
    }
  }

  return { score, matchedTerms };
}

/**
 * Deterministically score Cynbit capability categories using goal selection,
 * problem keywords, and existing system context.
 */
export function recommendCapability(input) {
  const combinedText = `${input.description || ''} ${input.existingSystemDetails || ''}`.trim();
  const scores = [];

  for (const capability of Object.values(CAPABILITY_CATALOG)) {
    let score = 0;
    const reasons = [];

    if (capability.goalMatches.includes(input.goal)) {
      score += 10;
      reasons.push(`goal:${input.goal}`);
    }

    const { score: kwScore, matchedTerms } = countKeywordScore(
      combinedText,
      capability.keywords
    );
    score += kwScore;
    if (matchedTerms.length > 0) {
      reasons.push(`keywords:${matchedTerms.slice(0, 4).join(',')}`);
    }

    if (
      input.hasExistingSystem &&
      (capability.id === 'modernization' ||
        capability.id === 'ai_automation' ||
        capability.id === 'crm_workflow')
    ) {
      score += 1;
    }

    if (!input.hasExistingSystem && capability.id === 'full_stack') {
      score += 1;
    }

    scores.push({
      capability,
      score,
      matchedTerms,
      reasons,
    });
  }

  scores.sort((a, b) => b.score - a.score);
  const top = scores[0];

  // When visitor picks "not_sure" and no keywords matched, default cleanly to Full-Stack Product Engineering.
  const selected =
    top.score === 0
      ? CAPABILITY_CATALOG.full_stack
      : top.capability;

  return {
    capability: selected,
    matchedTerms: top.score === 0 ? [] : top.matchedTerms,
    scoreBreakdown: scores.map((item) => ({
      id: item.capability.id,
      name: item.capability.name,
      score: item.score,
    })),
  };
}

function summarizeDescription(description) {
  const cleaned = description.trim().replace(/\s+/g, ' ');
  if (cleaned.length <= 210) {
    return cleaned;
  }
  const truncated = cleaned.slice(0, 207);
  const lastSpace = truncated.lastIndexOf(' ');
  return `${(lastSpace > 120 ? truncated.slice(0, lastSpace) : truncated).trim()}...`;
}

/**
 * Build a complete, structured fallback brief purely from Layer 1 rules.
 */
export function buildDeterministicBrief(input, recommendation = recommendCapability(input)) {
  const { capability, matchedTerms } = recommendation;
  const goalLabel = GOAL_LABELS[input.goal] || 'Clarify technical scope';
  const timelineLabel = TIMELINE_LABELS[input.timeline] || input.timeline;
  const sizeLabel = COMPANY_SIZE_LABELS[input.companySize] || input.companySize;
  const systemNote = input.hasExistingSystem
    ? input.existingSystemDetails
      ? `building around an existing system (${input.existingSystemDetails})`
      : 'integrating with an existing system'
    : 'starting without a legacy system';

  const summary = `${input.company} (${sizeLabel}) wants to ${goalLabel.toLowerCase()} on a ${timelineLabel.toLowerCase()} timeline, ${systemNote}. Core need: ${summarizeDescription(input.description)}`;

  const keywordContext =
    matchedTerms.length > 0
      ? ` Signals detected in your description (${matchedTerms.slice(0, 3).join(', ')}) further reinforce this fit.`
      : '';

  const reasoning = `${capability.defaultReasoning}${keywordContext}`;

  return {
    summary,
    recommendedService: capability.name,
    reasoning,
    suggestedApproach: capability.approachTemplates.slice(0, 4),
    nextStep: capability.nextStep,
  };
}
