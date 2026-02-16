import fs from 'fs';
import path from 'path';
import type { Logger } from './logger.js';
import { CheckpointState, createEmptyCheckpoint } from '../types/checkpoint.js';
import type { ListingCard } from '../types/listing.js';
import type { AgentProfile, EnrichedAgent } from '../types/agent.js';
import type { ScoredLead } from '../types/lead.js';

export class CheckpointManager {
  private checkpointDir: string;
  private logger: Logger;

  constructor(checkpointDir: string, logger: Logger) {
    this.checkpointDir = checkpointDir;
    this.logger = logger;
    fs.mkdirSync(checkpointDir, { recursive: true });
  }

  private filePath(name: string): string {
    return path.join(this.checkpointDir, name);
  }

  loadState(): CheckpointState {
    const fp = this.filePath('checkpoint.json');
    if (!fs.existsSync(fp)) return createEmptyCheckpoint();
    try {
      return JSON.parse(fs.readFileSync(fp, 'utf-8'));
    } catch {
      this.logger.warn('Corrupt checkpoint.json, starting fresh');
      return createEmptyCheckpoint();
    }
  }

  saveState(state: CheckpointState): void {
    state.updatedAt = new Date().toISOString();
    const fp = this.filePath('checkpoint.json');
    const tmp = fp + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(state, null, 2));
    fs.renameSync(tmp, fp);
  }

  appendListings(listings: ListingCard[]): void {
    const fp = this.filePath('listings.ndjson');
    const lines = listings.map((l) => JSON.stringify(l)).join('\n') + '\n';
    fs.appendFileSync(fp, lines);
  }

  loadListings(): ListingCard[] {
    return this.loadNdjson<ListingCard>('listings.ndjson');
  }

  saveAgents(agents: AgentProfile[]): void {
    const fp = this.filePath('agents.ndjson');
    const lines = agents.map((a) => JSON.stringify(a)).join('\n') + '\n';
    fs.writeFileSync(fp, lines);
  }

  loadAgents(): AgentProfile[] {
    return this.loadNdjson<AgentProfile>('agents.ndjson');
  }

  appendEnrichedAgent(agent: EnrichedAgent): void {
    const fp = this.filePath('enriched.ndjson');
    fs.appendFileSync(fp, JSON.stringify(agent) + '\n');
  }

  loadEnrichedAgents(): EnrichedAgent[] {
    return this.loadNdjson<EnrichedAgent>('enriched.ndjson');
  }

  saveScored(leads: ScoredLead[]): void {
    const fp = this.filePath('scored.ndjson');
    const lines = leads.map((l) => JSON.stringify(l)).join('\n') + '\n';
    fs.writeFileSync(fp, lines);
  }

  loadScored(): ScoredLead[] {
    return this.loadNdjson<ScoredLead>('scored.ndjson');
  }

  private loadNdjson<T>(filename: string): T[] {
    const fp = this.filePath(filename);
    if (!fs.existsSync(fp)) return [];
    const content = fs.readFileSync(fp, 'utf-8').trim();
    if (!content) return [];
    const items: T[] = [];
    for (const line of content.split('\n')) {
      if (!line.trim()) continue;
      try {
        items.push(JSON.parse(line));
      } catch {
        this.logger.warn({ line: line.substring(0, 80) }, 'Skipping corrupt NDJSON line');
      }
    }
    return items;
  }

  clean(): void {
    const files = ['checkpoint.json', 'listings.ndjson', 'agents.ndjson', 'enriched.ndjson', 'scored.ndjson'];
    for (const f of files) {
      const fp = this.filePath(f);
      if (fs.existsSync(fp)) fs.unlinkSync(fp);
    }
    this.logger.info('Checkpoint data cleaned');
  }
}
