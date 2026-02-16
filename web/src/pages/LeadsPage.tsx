import { useState } from 'react';
import { useLeads, type LeadFilters as Filters } from '../hooks/useLeads';
import LeadTable from '../components/leads/LeadTable';
import LeadFiltersComponent from '../components/leads/LeadFilters';
import EmptyState from '../components/shared/EmptyState';

export default function LeadsPage() {
  const [filters, setFilters] = useState<Filters>({
    sort: 'score',
    dir: 'desc',
    page: 1,
    limit: 50,
  });

  const { data, loading, error } = useLeads(filters);

  function handleSort(field: string) {
    setFilters((prev) => ({
      ...prev,
      sort: field,
      dir: prev.sort === field && prev.dir === 'desc' ? 'asc' : 'desc',
      page: 1,
    }));
  }

  return (
    <div className="space-y-4 max-w-7xl">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Leads</h1>
        {data && (
          <span className="text-sm text-gray-500">{data.pagination.total} total</span>
        )}
      </div>

      <LeadFiltersComponent filters={filters} onChange={setFilters} />

      {loading && !data ? (
        <div className="text-center py-16 text-gray-500">Loading leads...</div>
      ) : error ? (
        <div className="text-center py-16 text-red-400">{error}</div>
      ) : !data || data.leads.length === 0 ? (
        <EmptyState
          title="No leads found"
          description="Run the pipeline to generate scored leads, or adjust your filters."
        />
      ) : (
        <>
          <LeadTable
            leads={data.leads}
            onSort={handleSort}
            sortField={filters.sort || 'score'}
            sortDir={filters.dir || 'desc'}
          />

          {/* Pagination */}
          {data.pagination.totalPages > 1 && (
            <div className="flex items-center justify-between pt-2">
              <span className="text-xs text-gray-500">
                Page {data.pagination.page} of {data.pagination.totalPages}
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => setFilters((p) => ({ ...p, page: (p.page || 1) - 1 }))}
                  disabled={data.pagination.page <= 1}
                  className="px-3 py-1.5 text-xs bg-gray-800 border border-gray-700 rounded-md text-white disabled:opacity-30 hover:bg-gray-700 transition-colors"
                >
                  Previous
                </button>
                <button
                  onClick={() => setFilters((p) => ({ ...p, page: (p.page || 1) + 1 }))}
                  disabled={data.pagination.page >= data.pagination.totalPages}
                  className="px-3 py-1.5 text-xs bg-gray-800 border border-gray-700 rounded-md text-white disabled:opacity-30 hover:bg-gray-700 transition-colors"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
