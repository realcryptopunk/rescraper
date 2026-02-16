import type { EnrichedAgent } from '../types/agent.js';

/**
 * Each scorer returns 0-100 for its dimension.
 */

export function scoreActivityVolume(agent: EnrichedAgent): number {
  const count = agent.totalListings;
  if (count >= 20) return 100;
  if (count >= 10) return 80;
  if (count >= 5) return 60;
  if (count >= 3) return 40;
  if (count >= 1) return 20;
  return 0;
}

export function scoreMarketPresence(agent: EnrichedAgent): number {
  const zipCount = agent.zipCodes.length;
  if (zipCount >= 10) return 100;
  if (zipCount >= 5) return 75;
  if (zipCount >= 3) return 50;
  if (zipCount >= 2) return 30;
  return 10;
}

export function scoreExperience(agent: EnrichedAgent): number {
  let score = 0;

  if (agent.yearsExperience !== null) {
    if (agent.yearsExperience >= 15) score += 60;
    else if (agent.yearsExperience >= 10) score += 50;
    else if (agent.yearsExperience >= 5) score += 35;
    else if (agent.yearsExperience >= 2) score += 20;
    else score += 10;
  }

  const designationCount = agent.designations.length;
  if (designationCount >= 3) score += 40;
  else if (designationCount >= 2) score += 30;
  else if (designationCount >= 1) score += 20;

  return Math.min(100, score);
}

export function scoreContactability(agent: EnrichedAgent): number {
  let score = 0;
  if (agent.phone) score += 30;
  if (agent.email) score += 30;
  if (agent.linkedIn) score += 20;
  if (agent.website) score += 20;
  return score;
}

export function scoreOnlinePresence(agent: EnrichedAgent): number {
  let score = 0;

  if (agent.website) score += 25;
  if (agent.socialProfiles.length > 0) score += Math.min(25, agent.socialProfiles.length * 10);

  if (agent.reviewCount !== null && agent.reviewCount > 0) {
    if (agent.reviewCount >= 50) score += 25;
    else if (agent.reviewCount >= 20) score += 20;
    else if (agent.reviewCount >= 5) score += 10;
    else score += 5;
  }

  if (agent.averageRating !== null) {
    if (agent.averageRating >= 4.5) score += 25;
    else if (agent.averageRating >= 4.0) score += 20;
    else if (agent.averageRating >= 3.5) score += 10;
  }

  return Math.min(100, score);
}

export function scoreMarketActivity(agent: EnrichedAgent): number {
  if (agent.recentSalesVolume === null) return 20;

  if (agent.recentSalesVolume >= 50) return 100;
  if (agent.recentSalesVolume >= 30) return 80;
  if (agent.recentSalesVolume >= 15) return 60;
  if (agent.recentSalesVolume >= 5) return 40;
  if (agent.recentSalesVolume >= 1) return 20;
  return 0;
}
