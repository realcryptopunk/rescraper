const files = [
  { name: 'leads.csv', label: 'Leads CSV', desc: 'Scored leads with contact info' },
  { name: 'leads.json', label: 'Leads JSON', desc: 'Full lead data with scores' },
  { name: 'listings.csv', label: 'Listings CSV', desc: 'Raw listing data' },
];

export default function ExportPanel() {
  return (
    <div className="rounded-xl border border-gray-800 bg-gray-900 p-5">
      <h3 className="font-semibold text-white mb-3">Export Data</h3>
      <div className="space-y-2">
        {files.map((f) => (
          <a
            key={f.name}
            href={`/api/export/${f.name}`}
            className="flex items-center justify-between p-3 rounded-lg bg-gray-800/50 border border-gray-700/50 hover:border-gray-600 transition-colors group"
          >
            <div>
              <div className="text-sm font-medium text-gray-200 group-hover:text-white">
                {f.label}
              </div>
              <div className="text-xs text-gray-500">{f.desc}</div>
            </div>
            <span className="text-xs text-gray-500 group-hover:text-blue-400">Download</span>
          </a>
        ))}
      </div>
    </div>
  );
}
