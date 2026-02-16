import { useEffect, useState, useCallback } from 'react';
import { getLeads, type LeadsResponse } from '../api/client';

export interface LeadFilters {
  tier?: string;
  minScore?: number;
  maxScore?: number;
  sort?: string;
  dir?: string;
  page?: number;
  limit?: number;
  search?: string;
}

export function useLeads(filters: LeadFilters) {
  const [data, setData] = useState<LeadsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getLeads(filters);
      setData(res);
      setError(null);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, [JSON.stringify(filters)]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { data, loading, error, refresh: fetch };
}
