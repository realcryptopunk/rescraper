import Browserbase from '@browserbasehq/sdk';
import { chromium, type Browser, type BrowserContext } from 'playwright-core';
import type { Logger } from '../utils/logger.js';
import type { ScraperConfig } from '../types/config.js';
import { retry } from '../utils/retry.js';

interface PoolSlot {
  sessionId: string;
  browser: Browser;
  context: BrowserContext;
  tasksCompleted: number;
  createdAt: number;
}

export class BrowserPool {
  private bb: Browserbase;
  private projectId: string;
  private config: ScraperConfig;
  private logger: Logger;
  private slots: PoolSlot[] = [];
  private available: PoolSlot[] = [];
  private consecutiveFailures = 0;

  constructor(apiKey: string, projectId: string, config: ScraperConfig, logger: Logger) {
    this.bb = new Browserbase({ apiKey });
    this.projectId = projectId;
    this.config = config;
    this.logger = logger;
  }

  async initialize(size: number): Promise<void> {
    this.logger.info({ size }, 'Initializing browser pool');
    const batchSize = 5;
    for (let i = 0; i < size; i += batchSize) {
      const batch = Math.min(batchSize, size - i);
      const promises = Array.from({ length: batch }, () => this.createSlot());
      const results = await Promise.allSettled(promises);

      for (const result of results) {
        if (result.status === 'fulfilled') {
          this.slots.push(result.value);
          this.available.push(result.value);
          this.consecutiveFailures = 0;
        } else {
          this.consecutiveFailures++;
          this.logger.error({ error: result.reason }, 'Failed to create browser session');
          if (this.consecutiveFailures >= this.config.circuitBreakerThreshold) {
            this.logger.warn('Circuit breaker triggered, pausing session creation');
            await new Promise((r) => setTimeout(r, this.config.circuitBreakerPauseMs));
            this.consecutiveFailures = 0;
          }
        }
      }

      if (i + batchSize < size) {
        await new Promise((r) => setTimeout(r, 2500));
      }
    }
    this.logger.info({ active: this.slots.length }, 'Browser pool ready');
  }

  private async createSlot(): Promise<PoolSlot> {
    return retry(
      async () => {
        const session = await this.bb.sessions.create({
          projectId: this.projectId,
          browserSettings: {
            blockAds: this.config.blockAds,
          },
        });

        const browser = await chromium.connectOverCDP(session.connectUrl);
        const context = browser.contexts()[0]!;

        return {
          sessionId: session.id,
          browser,
          context,
          tasksCompleted: 0,
          createdAt: Date.now(),
        };
      },
      { maxRetries: 2, baseDelay: 3000, logger: this.logger, label: 'createSession' },
    );
  }

  async acquire(): Promise<{ sessionId: string; context: BrowserContext; release: () => void; recycle: () => Promise<void> }> {
    while (this.available.length === 0) {
      await new Promise((r) => setTimeout(r, 500));
    }

    const slot = this.available.shift()!;

    return {
      sessionId: slot.sessionId,
      context: slot.context,
      release: () => {
        slot.tasksCompleted++;
        this.available.push(slot);
      },
      recycle: async () => {
        slot.tasksCompleted++;
        await this.destroySlot(slot);
        try {
          const newSlot = await this.createSlot();
          this.slots.push(newSlot);
          this.available.push(newSlot);
        } catch (err) {
          this.logger.error({ error: err }, 'Failed to recycle session');
        }
      },
    };
  }

  shouldRecycle(slot: { tasksCompleted: number }): boolean {
    return slot.tasksCompleted >= this.config.sessionRecycleAfter;
  }

  private async destroySlot(slot: PoolSlot): Promise<void> {
    const idx = this.slots.indexOf(slot);
    if (idx >= 0) this.slots.splice(idx, 1);
    try {
      await slot.browser.close();
    } catch { /* ignore */ }
  }

  async shutdown(): Promise<void> {
    this.logger.info('Shutting down browser pool');
    await Promise.allSettled(this.slots.map((s) => s.browser.close()));
    this.slots = [];
    this.available = [];
  }

  get activeCount(): number {
    return this.slots.length;
  }

  get availableCount(): number {
    return this.available.length;
  }
}
