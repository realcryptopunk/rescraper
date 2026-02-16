const BASE = '/api';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...init,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(body.error || res.statusText);
  }
  return res.json();
}

// Pipeline
export function startPipeline(opts: { resume?: boolean; zipFilter?: string[]; poolSize?: number }) {
  return request<{ status: string; startedAt: string }>('/pipeline/start', {
    method: 'POST',
    body: JSON.stringify(opts),
  });
}

export function stopPipeline() {
  return request<{ status: string }>('/pipeline/stop', { method: 'POST' });
}

export interface PipelineStatus {
  isRunning: boolean;
  startedAt: string | null;
  error: string | null;
  checkpoint: {
    phase: string;
    startedAt: string;
    updatedAt: string;
    scrape: { completedZips: string[]; failedZips: string[]; totalListings: number };
    enrich: { completedAgentIds: string[]; failedAgentIds: string[] };
    stats: {
      totalZips: number;
      totalListingsScraped: number;
      uniqueAgents: number;
      enrichedAgents: number;
      scoredLeads: number;
    };
  };
}

export function getStatus() {
  return request<PipelineStatus>('/pipeline/status');
}

// Leads
export interface LeadSummary {
  id: string;
  name: string;
  normalizedName: string;
  brokerage: string | null;
  phone: string | null;
  email: string | null;
  linkedIn: string | null;
  website: string | null;
  zipCodes: string[];
  totalListings: number;
  yearsExperience: number | null;
  designations: string[];
  recentSalesVolume: number | null;
  reviewCount: number | null;
  averageRating: number | null;
  score: {
    total: number;
    tier: 'A' | 'B' | 'C' | 'D';
    breakdown: {
      activityVolume: number;
      marketPresence: number;
      experience: number;
      contactability: number;
      onlinePresence: number;
      marketActivity: number;
    };
  };
  listings: Array<{
    url: string;
    address: string;
    city: string;
    state: string;
    zipCode: string;
    price: number | null;
    beds: number | null;
    baths: number | null;
    sqft: number | null;
    status: string;
  }>;
}

export interface LeadsResponse {
  leads: LeadSummary[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}

export function getLeads(params: {
  tier?: string;
  minScore?: number;
  maxScore?: number;
  sort?: string;
  dir?: string;
  page?: number;
  limit?: number;
  search?: string;
}) {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== '') qs.set(k, String(v));
  }
  return request<LeadsResponse>(`/leads?${qs}`);
}

export function getLead(id: string) {
  return request<LeadSummary>(`/leads/${encodeURIComponent(id)}`);
}

// Config
export interface ZipConfig {
  markets: Record<string, string[]>;
  total: number;
}

export function getZipConfig() {
  return request<ZipConfig>('/config/zips');
}
