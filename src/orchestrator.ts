import type { AppConfig } from './types/config.js';
import type { CheckpointState, PipelinePhase } from './types/checkpoint.js';
import type { Logger } from './utils/logger.js';
import { CheckpointManager } from './utils/checkpoint.js';
import { BrowserPool } from './scraper/browser-pool.js';
import { runScrapePhase } from './scraper/task-queue.js';
import { deduplicateAgents } from './utils/deduplicator.js';
import { runEnrichPhase } from './enrichment/agent-enricher.js';
import { scoreAllAgents } from './scoring/lead-scorer.js';
import { exportLeadsCsv, exportListingsCsv } from './export/csv-exporter.js';
import { exportLeadsJson, exportSummaryJson } from './export/json-exporter.js';
import { emitPipelineEvent } from './pipeline-events.js';

export interface OrchestratorOptions {
  config: AppConfig;
  logger: Logger;
  resume: boolean;
  dryRun: boolean;
  zipFilter?: string[];
  signal?: AbortSignal;
}

const PHASE_ORDER: PipelinePhase[] = ['scrape', 'deduplicate', 'enrich', 'score', 'export'];

export async function runPipeline(options: OrchestratorOptions): Promise<void> {
  const { config, logger, resume, dryRun, zipFilter, signal } = options;
  const checkpoint = new CheckpointManager(config.paths.checkpoints, logger);

  // Load or initialize state
  let state: CheckpointState;
  if (resume) {
    state = checkpoint.loadState();
    logger.info({ phase: state.phase, completedZips: state.scrape.completedZips.length }, 'Resuming from checkpoint');
  } else {
    checkpoint.clean();
    state = checkpoint.loadState();
  }

  // Determine which ZIPs to process
  const { ZIP_CODES } = await import('./config/zip-codes.js');
  const zips = zipFilter && zipFilter.length > 0 ? zipFilter : ZIP_CODES;
  state.stats.totalZips = zips.length;

  if (dryRun) {
    logger.info({
      totalZips: zips.length,
      poolSize: config.scraper.poolSize,
      perplexityRpm: config.enrichment.rpm,
      resuming: resume,
      currentPhase: state.phase,
    }, 'Dry run — config validated, exiting');
    return;
  }

  // Find starting phase
  const startIdx = resume ? PHASE_ORDER.indexOf(state.phase) : 0;

  // Register graceful shutdown (only when not controlled by API server)
  let shuttingDown = false;
  const gracefulShutdown = () => {
    if (shuttingDown) return;
    shuttingDown = true;
    logger.info('Graceful shutdown requested, saving checkpoint...');
    checkpoint.saveState(state);
    if (!signal) process.exit(0);
  };
  if (!signal) {
    process.on('SIGINT', gracefulShutdown);
    process.on('SIGTERM', gracefulShutdown);
  }

  let pool: BrowserPool | null = null;

  try {
    for (let i = startIdx; i < PHASE_ORDER.length; i++) {
      // Check abort signal
      if (signal?.aborted) {
        logger.info('Pipeline aborted by signal');
        emitPipelineEvent('pipeline:aborted');
        checkpoint.saveState(state);
        return;
      }

      const phase = PHASE_ORDER[i]!;
      state.phase = phase;
      checkpoint.saveState(state);
      logger.info({ phase }, `=== Starting phase: ${phase} ===`);
      emitPipelineEvent('phase:start', { phase });

      switch (phase) {
        case 'scrape': {
          pool = new BrowserPool(
            config.browserbase.apiKey,
            config.browserbase.projectId,
            config.scraper,
            logger,
          );
          await pool.initialize(config.scraper.poolSize);
          const listings = await runScrapePhase(zips, pool, config.scraper, checkpoint, state, logger);
          state.stats.totalListingsScraped = listings.length;
          await pool.shutdown();
          pool = null;
          break;
        }

        case 'deduplicate': {
          const listings = checkpoint.loadListings();
          logger.info({ listings: listings.length }, 'Deduplicating agents');
          const agents = deduplicateAgents(listings);
          checkpoint.saveAgents(agents);
          state.stats.uniqueAgents = agents.length;
          logger.info({ uniqueAgents: agents.length }, 'Deduplication complete');
          break;
        }

        case 'enrich': {
          const agents = checkpoint.loadAgents();
          const enriched = await runEnrichPhase(
            agents,
            config.enrichment,
            config.perplexity.apiKey,
            checkpoint,
            state,
            logger,
          );
          state.stats.enrichedAgents = enriched.length;
          break;
        }

        case 'score': {
          const enriched = checkpoint.loadEnrichedAgents();
          logger.info({ agents: enriched.length }, 'Scoring leads');
          const scored = scoreAllAgents(enriched, config.scoring);
          checkpoint.saveScored(scored);
          state.stats.scoredLeads = scored.length;

          const tierCounts = { A: 0, B: 0, C: 0, D: 0 };
          for (const s of scored) tierCounts[s.score.tier]++;
          logger.info({ scored: scored.length, tiers: tierCounts }, 'Scoring complete');
          break;
        }

        case 'export': {
          const scored = checkpoint.loadScored();
          const listings = checkpoint.loadListings();

          exportLeadsCsv(scored, config.paths.output, logger);
          exportListingsCsv(listings, config.paths.output, logger);
          exportLeadsJson(scored, config.paths.output, logger);
          exportSummaryJson(scored, state, config.paths.output, logger);
          break;
        }
      }

      emitPipelineEvent('phase:complete', { phase, stats: { ...state.stats } });
      emitPipelineEvent('stats:update', { ...state.stats });
    }

    state.phase = 'complete';
    checkpoint.saveState(state);
    logger.info(state.stats, 'Pipeline complete');
    emitPipelineEvent('pipeline:complete', { stats: { ...state.stats } });
  } catch (err) {
    emitPipelineEvent('pipeline:error', { error: (err as Error).message });
    throw err;
  } finally {
    if (pool) await pool.shutdown();
    if (!signal) {
      process.removeListener('SIGINT', gracefulShutdown);
      process.removeListener('SIGTERM', gracefulShutdown);
    }
  }
}
