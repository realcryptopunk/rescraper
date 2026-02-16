import fs from 'fs';
import path from 'path';
import { stringify } from 'csv-stringify/sync';
import type { Logger } from '../utils/logger.js';
import type { ScoredLead } from '../types/lead.js';
import type { ListingCard } from '../types/listing.js';

export function exportLeadsCsv(leads: ScoredLead[], outputDir: string, logger: Logger): string {
  const rows = leads.map((l) => ({
    tier: l.score.tier,
    score: l.score.total,
    name: l.name,
    brokerage: l.brokerage ?? '',
    phone: l.phone ?? '',
    email: l.email ?? '',
    linkedIn: l.linkedIn ?? '',
    website: l.website ?? '',
    totalListings: l.totalListings,
    zipCodes: l.zipCodes.join('; '),
    yearsExperience: l.yearsExperience ?? '',
    designations: l.designations.join('; '),
    recentSalesVolume: l.recentSalesVolume ?? '',
    reviewCount: l.reviewCount ?? '',
    averageRating: l.averageRating ?? '',
    activityScore: l.score.breakdown.activityVolume,
    presenceScore: l.score.breakdown.marketPresence,
    experienceScore: l.score.breakdown.experience,
    contactScore: l.score.breakdown.contactability,
    onlineScore: l.score.breakdown.onlinePresence,
    activityVolumeScore: l.score.breakdown.marketActivity,
  }));

  const csv = stringify(rows, { header: true });
  const fp = path.join(outputDir, 'leads.csv');
  fs.mkdirSync(outputDir, { recursive: true });
  fs.writeFileSync(fp, csv);
  logger.info({ path: fp, count: leads.length }, 'Exported leads.csv');
  return fp;
}

export function exportListingsCsv(listings: ListingCard[], outputDir: string, logger: Logger): string {
  const rows = listings.map((l) => ({
    address: l.address,
    city: l.city,
    state: l.state,
    zipCode: l.zipCode,
    price: l.price ?? '',
    beds: l.beds ?? '',
    baths: l.baths ?? '',
    sqft: l.sqft ?? '',
    status: l.status,
    agentName: l.agentName ?? '',
    brokerageName: l.brokerageName ?? '',
    url: l.url,
    scrapedAt: l.scrapedAt,
  }));

  const csv = stringify(rows, { header: true });
  const fp = path.join(outputDir, 'listings.csv');
  fs.mkdirSync(outputDir, { recursive: true });
  fs.writeFileSync(fp, csv);
  logger.info({ path: fp, count: listings.length }, 'Exported listings.csv');
  return fp;
}
