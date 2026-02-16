import type { Logger } from '../utils/logger.js';
import type { EnrichmentConfig } from '../types/config.js';
import type { AgentProfile, EnrichedAgent } from '../types/agent.js';
import type { CheckpointState } from '../types/checkpoint.js';
import { PerplexityClient } from './perplexity-client.js';
import { SYSTEM_PROMPT, buildUserPrompt } from './prompt-templates.js';
import { SlidingWindowRateLimiter } from '../utils/rate-limiter.js';
import { CheckpointManager } from '../utils/checkpoint.js';
import { ProgressTracker } from '../utils/progress.js';
import { emitPipelineEvent } from '../pipeline-events.js';

interface EnrichmentData {
  phone?: string | null;
  email?: string | null;
  linkedIn?: string | null;
  website?: string | null;
  yearsExperience?: number | null;
  designations?: string[];
  recentSalesVolume?: number | null;
  reviewCount?: number | null;
  averageRating?: number | null;
  socialProfiles?: string[];
}

export async function runEnrichPhase(
  agents: AgentProfile[],
  config: EnrichmentConfig,
  apiKey: string,
  checkpoint: CheckpointManager,
  state: CheckpointState,
  logger: Logger,
): Promise<EnrichedAgent[]> {
  const completedSet = new Set(state.enrich.completedAgentIds);
  const pendingAgents = agents.filter((a) => !completedSet.has(a.id));

  if (pendingAgents.length === 0) {
    logger.info('All agents already enriched, loading from checkpoint');
    return checkpoint.loadEnrichedAgents();
  }

  logger.info({ total: agents.length, pending: pendingAgents.length, completed: completedSet.size }, 'Starting enrichment phase');

  const client = new PerplexityClient(apiKey, config, logger);
  const rateLimiter = new SlidingWindowRateLimiter(config.rpm);
  const progress = new ProgressTracker('Enrich', pendingAgents.length, logger);
  const enriched = checkpoint.loadEnrichedAgents();

  for (const agent of pendingAgents) {
    try {
      await rateLimiter.acquire();

      const prompt = buildUserPrompt(agent.name, agent.brokerage, agent.zipCodes);
      const raw = await client.chat(SYSTEM_PROMPT, prompt);
      const data = parseEnrichmentResponse(raw, logger);

      const enrichedAgent: EnrichedAgent = {
        ...agent,
        enrichedAt: new Date().toISOString(),
        phone: data.phone ?? agent.phone,
        email: data.email ?? agent.email,
        linkedIn: data.linkedIn ?? null,
        website: data.website ?? null,
        yearsExperience: data.yearsExperience ?? null,
        designations: data.designations ?? [],
        recentSalesVolume: data.recentSalesVolume ?? null,
        reviewCount: data.reviewCount ?? null,
        averageRating: data.averageRating ?? null,
        socialProfiles: data.socialProfiles ?? [],
        enrichmentSource: 'perplexity',
        enrichmentRaw: raw,
      };

      checkpoint.appendEnrichedAgent(enrichedAgent);
      enriched.push(enrichedAgent);
      state.enrich.completedAgentIds.push(agent.id);
      state.stats.enrichedAgents++;
      checkpoint.saveState(state);
      emitPipelineEvent('agent:enriched', {
        agentId: agent.id,
        name: agent.name,
        enriched: state.enrich.completedAgentIds.length,
        total: agents.length,
      });
    } catch (err) {
      logger.error({ agentId: agent.id, name: agent.name, error: (err as Error).message }, 'Enrichment failed');
      state.enrich.failedAgentIds.push(agent.id);
      emitPipelineEvent('agent:enrichFailed', { agentId: agent.id, name: agent.name, error: (err as Error).message });
      checkpoint.saveState(state);
    }

    progress.increment();
  }

  progress.finish();
  logger.info({ enriched: enriched.length, failed: state.enrich.failedAgentIds.length }, 'Enrichment phase complete');
  return enriched;
}

function parseEnrichmentResponse(raw: string, logger: Logger): EnrichmentData {
  try {
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return {};
    return JSON.parse(jsonMatch[0]);
  } catch {
    logger.debug({ raw: raw.substring(0, 200) }, 'Failed to parse enrichment JSON');
    return {};
  }
}
