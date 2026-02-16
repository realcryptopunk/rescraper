import { Router, type Request, type Response } from 'express';
import { loadConfig } from '../../src/config/index.js';
import { createLogger } from '../../src/utils/logger.js';
import { CheckpointManager } from '../../src/utils/checkpoint.js';
import type { ScoredLead } from '../../src/types/lead.js';

const router = Router();

function getCheckpoint() {
  const config = loadConfig();
  return new CheckpointManager(config.paths.checkpoints, createLogger('silent'));
}

router.get('/', (req: Request, res: Response) => {
  const checkpoint = getCheckpoint();
  let leads: ScoredLead[] = checkpoint.loadScored();

  // Tier filter
  const tierParam = req.query.tier as string | undefined;
  if (tierParam) {
    const tiers = new Set(tierParam.split(',').map((t) => t.trim().toUpperCase()));
    leads = leads.filter((l) => tiers.has(l.score.tier));
  }

  // Min score filter
  const minScore = Number(req.query.minScore);
  if (!isNaN(minScore)) {
    leads = leads.filter((l) => l.score.total >= minScore);
  }

  // Max score filter
  const maxScore = Number(req.query.maxScore);
  if (!isNaN(maxScore)) {
    leads = leads.filter((l) => l.score.total <= maxScore);
  }

  // Text search
  const search = (req.query.search as string || '').toLowerCase();
  if (search) {
    leads = leads.filter(
      (l) =>
        l.name.toLowerCase().includes(search) ||
        (l.brokerage && l.brokerage.toLowerCase().includes(search)) ||
        (l.email && l.email.toLowerCase().includes(search)) ||
        (l.phone && l.phone.toLowerCase().includes(search)),
    );
  }

  // Sort
  const sortField = (req.query.sort as string) || 'score';
  const sortDir = (req.query.dir as string) === 'asc' ? 1 : -1;
  leads.sort((a, b) => {
    switch (sortField) {
      case 'score':
        return (b.score.total - a.score.total) * sortDir;
      case 'name':
        return a.name.localeCompare(b.name) * sortDir;
      case 'listings':
        return (b.totalListings - a.totalListings) * sortDir;
      default:
        return (b.score.total - a.score.total) * sortDir;
    }
  });

  // Pagination
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 50));
  const total = leads.length;
  const totalPages = Math.ceil(total / limit);
  const offset = (page - 1) * limit;
  const paged = leads.slice(offset, offset + limit);

  res.json({
    leads: paged.map(stripRaw),
    pagination: { page, limit, total, totalPages },
  });
});

router.get('/:id', (req: Request, res: Response) => {
  const checkpoint = getCheckpoint();
  const leads = checkpoint.loadScored();
  const lead = leads.find((l) => l.id === req.params.id);

  if (!lead) {
    res.status(404).json({ error: 'Lead not found' });
    return;
  }

  res.json(stripRaw(lead));
});

function stripRaw(lead: ScoredLead): Omit<ScoredLead, 'enrichmentRaw'> & { enrichmentRaw?: undefined } {
  const { enrichmentRaw, ...rest } = lead;
  return rest;
}

export default router;
