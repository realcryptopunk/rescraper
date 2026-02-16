import PQueue from 'p-queue';
import type { Logger } from '../utils/logger.js';
import type { ScraperConfig } from '../types/config.js';
import type { ListingCard } from '../types/listing.js';
import type { CheckpointState } from '../types/checkpoint.js';
import { BrowserPool } from './browser-pool.js';
import { scrapeZip } from './listing-scraper.js';
import { CheckpointManager } from '../utils/checkpoint.js';
import { ProgressTracker } from '../utils/progress.js';
import { emitPipelineEvent } from '../pipeline-events.js';

export interface ScrapeResult {
  zip: string;
  listings: ListingCard[];
  error?: string;
}

export async function runScrapePhase(
  zips: string[],
  pool: BrowserPool,
  config: ScraperConfig,
  checkpoint: CheckpointManager,
  state: CheckpointState,
  logger: Logger,
): Promise<ListingCard[]> {
  const completedSet = new Set(state.scrape.completedZips);
  const pendingZips = zips.filter((z) => !completedSet.has(z));

  if (pendingZips.length === 0) {
    logger.info('All ZIPs already scraped, loading from checkpoint');
    return checkpoint.loadListings();
  }

  logger.info({ total: zips.length, pending: pendingZips.length, completed: completedSet.size }, 'Starting scrape phase');
  const progress = new ProgressTracker('Scrape', pendingZips.length, logger);
  const allListings = checkpoint.loadListings();

  const queue = new PQueue({ concurrency: config.poolSize });

  const tasks = pendingZips.map((zip) =>
    queue.add(async () => {
      const slot = await pool.acquire();
      try {
        const { listings, blocked } = await scrapeZip(slot.context, zip, config, logger);

        if (blocked) {
          logger.warn({ zip, sessionId: slot.sessionId }, 'Session blocked, recycling');
          await slot.recycle();
          state.scrape.failedZips.push(zip);
        } else {
          if (listings.length > 0) {
            checkpoint.appendListings(listings);
            allListings.push(...listings);
          }
          state.scrape.completedZips.push(zip);
          state.scrape.totalListings += listings.length;
          slot.release();
          emitPipelineEvent('zip:complete', {
            zip,
            listings: listings.length,
            completedZips: state.scrape.completedZips.length,
            totalZips: state.stats.totalZips,
          });
        }

        progress.increment();
        checkpoint.saveState(state);
        return { zip, listings, blocked };
      } catch (err) {
        logger.error({ zip, error: (err as Error).message }, 'ZIP scrape failed');
        state.scrape.failedZips.push(zip);
        emitPipelineEvent('zip:failed', { zip, error: (err as Error).message });
        checkpoint.saveState(state);
        progress.increment();

        try { slot.release(); } catch { /* ignore */ }
        return { zip, listings: [], error: (err as Error).message };
      }
    }),
  );

  await Promise.allSettled(tasks);
  progress.finish();

  const failedCount = state.scrape.failedZips.length;
  if (failedCount > 0) {
    logger.warn({ failedCount, failedZips: state.scrape.failedZips }, 'Some ZIPs failed');
  }

  logger.info({
    totalListings: allListings.length,
    completedZips: state.scrape.completedZips.length,
    failedZips: failedCount,
  }, 'Scrape phase complete');

  return allListings;
}
