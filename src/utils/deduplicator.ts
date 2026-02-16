import type { ListingCard } from '../types/listing.js';
import type { AgentProfile } from '../types/agent.js';

function normalizeName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeBrokerage(brokerage: string | null): string {
  if (!brokerage) return '';
  return brokerage
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function makeAgentKey(name: string, brokerage: string | null): string {
  return `${normalizeName(name)}|${normalizeBrokerage(brokerage)}`;
}

export function deduplicateAgents(listings: ListingCard[]): AgentProfile[] {
  const agentMap = new Map<string, {
    name: string;
    brokerage: string | null;
    phone: string | null;
    email: string | null;
    listings: ListingCard[];
    zipCodes: Set<string>;
    firstSeen: string;
    lastSeen: string;
  }>();

  for (const listing of listings) {
    if (!listing.agentName) continue;

    const key = makeAgentKey(listing.agentName, listing.brokerageName);
    const existing = agentMap.get(key);

    if (existing) {
      existing.listings.push(listing);
      existing.zipCodes.add(listing.zipCode);
      if (listing.scrapedAt < existing.firstSeen) existing.firstSeen = listing.scrapedAt;
      if (listing.scrapedAt > existing.lastSeen) existing.lastSeen = listing.scrapedAt;
    } else {
      agentMap.set(key, {
        name: listing.agentName,
        brokerage: listing.brokerageName,
        phone: null,
        email: null,
        listings: [listing],
        zipCodes: new Set([listing.zipCode]),
        firstSeen: listing.scrapedAt,
        lastSeen: listing.scrapedAt,
      });
    }
  }

  return Array.from(agentMap.entries()).map(([key, data]) => ({
    id: key.replace(/[^a-z0-9]/g, '_'),
    name: data.name,
    normalizedName: normalizeName(data.name),
    brokerage: data.brokerage,
    phone: data.phone,
    email: data.email,
    listings: data.listings,
    zipCodes: Array.from(data.zipCodes),
    totalListings: data.listings.length,
    firstSeen: data.firstSeen,
    lastSeen: data.lastSeen,
  }));
}
