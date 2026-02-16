interface Stats {
  totalZips: number;
  totalListingsScraped: number;
  uniqueAgents: number;
  enrichedAgents: number;
  scoredLeads: number;
}

const cards = [
  { key: 'totalListingsScraped' as const, label: 'Listings', color: 'text-blue-400' },
  { key: 'uniqueAgents' as const, label: 'Agents', color: 'text-purple-400' },
  { key: 'enrichedAgents' as const, label: 'Enriched', color: 'text-amber-400' },
  { key: 'scoredLeads' as const, label: 'Scored', color: 'text-emerald-400' },
];

export default function StatsCards({ stats }: { stats: Stats }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {cards.map((c) => (
        <div key={c.key} className="rounded-xl border border-gray-800 bg-gray-900 p-4">
          <div className="text-xs text-gray-500 mb-1">{c.label}</div>
          <div className={`text-2xl font-bold ${c.color}`}>
            {stats[c.key].toLocaleString()}
          </div>
        </div>
      ))}
    </div>
  );
}
