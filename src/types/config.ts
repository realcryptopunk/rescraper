export interface AppConfig {
  browserbase: {
    apiKey: string;
    projectId: string;
  };
  perplexity: {
    apiKey: string;
  };
  scraper: ScraperConfig;
  enrichment: EnrichmentConfig;
  scoring: ScoringConfig;
  paths: PathsConfig;
  logLevel: string;
}

export interface ScraperConfig {
  poolSize: number;
  minDelay: number;
  maxDelay: number;
  maxPagesPerZip: number;
  sessionRecycleAfter: number;
  blockAds: boolean;
  circuitBreakerThreshold: number;
  circuitBreakerPauseMs: number;
}

export interface EnrichmentConfig {
  rpm: number;
  model: string;
  maxTokens: number;
  batchSize: number;
}

export interface ScoringConfig {
  weights: ScoringWeights;
  tiers: TierThresholds;
}

export interface ScoringWeights {
  activityVolume: number;
  marketPresence: number;
  experience: number;
  contactability: number;
  onlinePresence: number;
  marketActivity: number;
}

export interface TierThresholds {
  A: number;
  B: number;
  C: number;
}

export interface PathsConfig {
  checkpoints: string;
  output: string;
}
