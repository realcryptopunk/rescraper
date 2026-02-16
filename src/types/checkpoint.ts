export type PipelinePhase = 'scrape' | 'deduplicate' | 'enrich' | 'score' | 'export' | 'complete';

export interface CheckpointState {
  phase: PipelinePhase;
  startedAt: string;
  updatedAt: string;
  scrape: {
    completedZips: string[];
    failedZips: string[];
    totalListings: number;
  };
  enrich: {
    completedAgentIds: string[];
    failedAgentIds: string[];
  };
  stats: {
    totalZips: number;
    totalListingsScraped: number;
    uniqueAgents: number;
    enrichedAgents: number;
    scoredLeads: number;
  };
}

export function createEmptyCheckpoint(): CheckpointState {
  const now = new Date().toISOString();
  return {
    phase: 'scrape',
    startedAt: now,
    updatedAt: now,
    scrape: {
      completedZips: [],
      failedZips: [],
      totalListings: 0,
    },
    enrich: {
      completedAgentIds: [],
      failedAgentIds: [],
    },
    stats: {
      totalZips: 0,
      totalListingsScraped: 0,
      uniqueAgents: 0,
      enrichedAgents: 0,
      scoredLeads: 0,
    },
  };
}
