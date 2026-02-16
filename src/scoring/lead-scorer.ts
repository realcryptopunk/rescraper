import type { EnrichedAgent } from '../types/agent.js';
import type { ScoredLead, LeadScore, LeadScoreBreakdown } from '../types/lead.js';
import type { ScoringConfig } from '../types/config.js';
import {
  scoreActivityVolume,
  scoreMarketPresence,
  scoreExperience,
  scoreContactability,
  scoreOnlinePresence,
  scoreMarketActivity,
} from './score-functions.js';

export function scoreAgent(agent: EnrichedAgent, config: ScoringConfig): ScoredLead {
  const breakdown: LeadScoreBreakdown = {
    activityVolume: scoreActivityVolume(agent),
    marketPresence: scoreMarketPresence(agent),
    experience: scoreExperience(agent),
    contactability: scoreContactability(agent),
    onlinePresence: scoreOnlinePresence(agent),
    marketActivity: scoreMarketActivity(agent),
  };

  const total = Math.round(
    breakdown.activityVolume * config.weights.activityVolume +
    breakdown.marketPresence * config.weights.marketPresence +
    breakdown.experience * config.weights.experience +
    breakdown.contactability * config.weights.contactability +
    breakdown.onlinePresence * config.weights.onlinePresence +
    breakdown.marketActivity * config.weights.marketActivity,
  );

  const tier = total >= config.tiers.A ? 'A'
    : total >= config.tiers.B ? 'B'
    : total >= config.tiers.C ? 'C'
    : 'D';

  const score: LeadScore = { total, tier, breakdown };

  return { ...agent, score };
}

export function scoreAllAgents(agents: EnrichedAgent[], config: ScoringConfig): ScoredLead[] {
  return agents
    .map((a) => scoreAgent(a, config))
    .sort((a, b) => b.score.total - a.score.total);
}
