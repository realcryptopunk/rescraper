import type { Logger } from './logger.js';

export class ProgressTracker {
  private label: string;
  private total: number;
  private current: number = 0;
  private startTime: number;
  private logger: Logger;
  private lastLogAt: number = 0;
  private logIntervalMs: number;

  constructor(label: string, total: number, logger: Logger, logIntervalMs: number = 5000) {
    this.label = label;
    this.total = total;
    this.logger = logger;
    this.startTime = Date.now();
    this.logIntervalMs = logIntervalMs;
    this.logger.info({ total }, `${this.label}: starting`);
  }

  increment(count: number = 1): void {
    this.current += count;
    const now = Date.now();
    if (now - this.lastLogAt >= this.logIntervalMs || this.current >= this.total) {
      this.lastLogAt = now;
      const pct = Math.round((this.current / this.total) * 100);
      const elapsed = (now - this.startTime) / 1000;
      const rate = this.current / elapsed;
      const remaining = rate > 0 ? Math.round((this.total - this.current) / rate) : 0;
      this.logger.info(
        { progress: `${this.current}/${this.total}`, pct: `${pct}%`, elapsed: `${Math.round(elapsed)}s`, eta: `${remaining}s` },
        `${this.label}: ${pct}% complete`,
      );
    }
  }

  finish(): void {
    const elapsed = ((Date.now() - this.startTime) / 1000).toFixed(1);
    this.logger.info({ total: this.current, elapsed: `${elapsed}s` }, `${this.label}: done`);
  }
}
