import type { LeadFilters as Filters } from '../../hooks/useLeads';

const TIERS = ['A', 'B', 'C', 'D'];

export default function LeadFilters({
  filters,
  onChange,
}: {
  filters: Filters;
  onChange: (f: Filters) => void;
}) {
  const activeTiers = new Set((filters.tier || '').split(',').filter(Boolean));

  function toggleTier(t: string) {
    const next = new Set(activeTiers);
    if (next.has(t)) next.delete(t);
    else next.add(t);
    onChange({ ...filters, tier: [...next].join(',') || undefined, page: 1 });
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      {/* Tier toggles */}
      <div className="flex items-center gap-1.5">
        <span className="text-xs text-gray-500 mr-1">Tier:</span>
        {TIERS.map((t) => (
          <button
            key={t}
            onClick={() => toggleTier(t)}
            className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors border ${
              activeTiers.has(t)
                ? 'bg-blue-600/20 text-blue-400 border-blue-500/30'
                : 'bg-gray-800 text-gray-400 border-gray-700 hover:border-gray-600'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Score range */}
      <div className="flex items-center gap-1.5">
        <span className="text-xs text-gray-500">Score:</span>
        <input
          type="number"
          min={0}
          max={100}
          placeholder="Min"
          value={filters.minScore ?? ''}
          onChange={(e) =>
            onChange({ ...filters, minScore: e.target.value ? Number(e.target.value) : undefined, page: 1 })
          }
          className="w-16 bg-gray-800 border border-gray-700 rounded-md px-2 py-1 text-xs text-white placeholder-gray-500"
        />
        <span className="text-gray-600">-</span>
        <input
          type="number"
          min={0}
          max={100}
          placeholder="Max"
          value={filters.maxScore ?? ''}
          onChange={(e) =>
            onChange({ ...filters, maxScore: e.target.value ? Number(e.target.value) : undefined, page: 1 })
          }
          className="w-16 bg-gray-800 border border-gray-700 rounded-md px-2 py-1 text-xs text-white placeholder-gray-500"
        />
      </div>

      {/* Search */}
      <input
        type="text"
        placeholder="Search name, brokerage, email..."
        value={filters.search || ''}
        onChange={(e) => onChange({ ...filters, search: e.target.value || undefined, page: 1 })}
        className="flex-1 min-w-48 bg-gray-800 border border-gray-700 rounded-md px-3 py-1.5 text-sm text-white placeholder-gray-500"
      />

      {/* Per page */}
      <select
        value={filters.limit || 50}
        onChange={(e) => onChange({ ...filters, limit: Number(e.target.value), page: 1 })}
        className="bg-gray-800 border border-gray-700 rounded-md px-2 py-1.5 text-xs text-white"
      >
        <option value={25}>25</option>
        <option value={50}>50</option>
        <option value={100}>100</option>
      </select>
    </div>
  );
}
