import type { ScoringConfig } from '../types/config.js';

export const DEFAULT_SCORING: ScoringConfig = {
  weights: {
    activityVolume: 0.20,
    marketPresence: 0.15,
    experience: 0.15,
    contactability: 0.20,
    onlinePresence: 0.15,
    marketActivity: 0.15,
  },
  tiers: {
    A: 80,
    B: 60,
    C: 40,
  },
};
