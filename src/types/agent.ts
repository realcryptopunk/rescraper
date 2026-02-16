import type { ListingCard } from './listing.js';

export interface AgentProfile {
  id: string;
  name: string;
  normalizedName: string;
  brokerage: string | null;
  phone: string | null;
  email: string | null;
  listings: ListingCard[];
  zipCodes: string[];
  totalListings: number;
  firstSeen: string;
  lastSeen: string;
}

export interface EnrichedAgent extends AgentProfile {
  enrichedAt: string;
  linkedIn: string | null;
  website: string | null;
  yearsExperience: number | null;
  designations: string[];
  recentSalesVolume: number | null;
  reviewCount: number | null;
  averageRating: number | null;
  socialProfiles: string[];
  enrichmentSource: string;
  enrichmentRaw: string;
}
