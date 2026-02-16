import fs from 'fs';
import path from 'path';
import type { Logger } from '../utils/logger.js';
import type { ScoredLead } from '../types/lead.js';
import type { CheckpointState } from '../types/checkpoint.js';

export function exportLeadsJson(leads: ScoredLead[], outputDir: string, logger: Logger): string {
  fs.mkdirSync(outputDir, { recursive: true });
  const fp = path.join(outputDir, 'leads.json');
  const data = leads.map((l) => ({
    id: l.id,
    name: l.name,
    brokerage: l.brokerage,
    phone: l.phone,
    email: l.email,
    linkedIn: l.linkedIn,
    website: l.website,
    score: l.score,
    totalListings: l.totalListings,
    zipCodes: l.zipCodes,
    yearsExperience: l.yearsExperience,
    designations: l.designations,
    recentSalesVolume: l.recentSalesVolume,
    reviewCount: l.reviewCount,
    averageRating: l.averageRating,
    socialProfiles: l.socialProfiles,
  }));
  fs.writeFileSync(fp, JSON.stringify(data, null, 2));
  logger.info({ path: fp, count: leads.length }, 'Exported leads.json');
  return fp;
}

export function exportSummaryJson(
  leads: ScoredLead[],
  state: CheckpointState,
  outputDir: string,
  logger: Logger,
): string {
  fs.mkdirSync(outputDir, { recursive: true });
  const fp = path.join(outputDir, 'summary.json');

  const tierCounts = { A: 0, B: 0, C: 0, D: 0 };
  for (const lead of leads) {
    tierCounts[lead.score.tier]++;
  }

  const avgScore = leads.length > 0
    ? Math.round(leads.reduce((sum, l) => sum + l.score.total, 0) / leads.length)
    : 0;

  const summary = {
    runDate: new Date().toISOString(),
    startedAt: state.startedAt,
    completedAt: new Date().toISOString(),
    stats: {
      totalZipsProcessed: state.scrape.completedZips.length,
      failedZips: state.scrape.failedZips.length,
      totalListings: state.stats.totalListingsScraped,
      uniqueAgents: state.stats.uniqueAgents,
      enrichedAgents: state.stats.enrichedAgents,
      scoredLeads: leads.length,
    },
    scoring: {
      averageScore: avgScore,
      tierDistribution: tierCounts,
      topLeads: leads.slice(0, 10).map((l) => ({
        name: l.name,
        brokerage: l.brokerage,
        score: l.score.total,
        tier: l.score.tier,
      })),
    },
  };

  fs.writeFileSync(fp, JSON.stringify(summary, null, 2));
  logger.info({ path: fp }, 'Exported summary.json');
  return fp;
}
