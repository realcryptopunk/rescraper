import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import type { AppConfig } from '../types/config.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../..');

dotenv.config({ path: path.join(ROOT, '.env') });

function requireEnv(key: string): string {
  const val = process.env[key];
  if (!val) throw new Error(`Missing required environment variable: ${key}`);
  return val;
}

export function loadConfig(): AppConfig {
  return {
    browserbase: {
      apiKey: requireEnv('BROWSERBASE_API_KEY'),
      projectId: requireEnv('BROWSERBASE_PROJECT_ID'),
    },
    perplexity: {
      apiKey: requireEnv('PERPLEXITY_API_KEY'),
    },
    scraper: {
      poolSize: parseInt(process.env.BROWSER_POOL_SIZE || '25', 10),
      minDelay: 3000,
      maxDelay: 10000,
      maxPagesPerZip: 10,
      sessionRecycleAfter: 10,
      blockAds: true,
      circuitBreakerThreshold: 5,
      circuitBreakerPauseMs: 60000,
    },
    enrichment: {
      rpm: parseInt(process.env.PERPLEXITY_RPM || '50', 10),
      model: 'sonar',
      maxTokens: 1024,
      batchSize: 10,
    },
    scoring: {
      weights: {
        activityVolume: 0.20,
        marketPresence: 0.15,
        experience: 0.15,
        contactability: 0.20,
        onlinePresence: 0.15,
        marketActivity: 0.15,
      },
      tiers: { A: 80, B: 60, C: 40 },
    },
    paths: {
      checkpoints: path.join(ROOT, 'data/checkpoints'),
      output: path.join(ROOT, 'data/output'),
    },
    logLevel: process.env.LOG_LEVEL || 'info',
  };
}

export function validateConfig(config: AppConfig): void {
  const weights = Object.values(config.scoring.weights);
  const sum = weights.reduce((a, b) => a + b, 0);
  if (Math.abs(sum - 1.0) > 0.001) {
    throw new Error(`Scoring weights must sum to 1.0, got ${sum}`);
  }
  if (config.scraper.poolSize < 1 || config.scraper.poolSize > 50) {
    throw new Error(`Pool size must be between 1 and 50, got ${config.scraper.poolSize}`);
  }
}
