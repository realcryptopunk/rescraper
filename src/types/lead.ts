import type { EnrichedAgent } from './agent.js';

export interface LeadScoreBreakdown {
  activityVolume: number;
  marketPresence: number;
  experience: number;
  contactability: number;
  onlinePresence: number;
  marketActivity: number;
}

export interface LeadScore {
  total: number;
  tier: 'A' | 'B' | 'C' | 'D';
  breakdown: LeadScoreBreakdown;
}

export interface ScoredLead extends EnrichedAgent {
  score: LeadScore;
}
