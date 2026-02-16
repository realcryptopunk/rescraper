const PHASES = [
  { key: 'scrape', label: 'Scrape' },
  { key: 'deduplicate', label: 'Deduplicate' },
  { key: 'enrich', label: 'Enrich' },
  { key: 'score', label: 'Score' },
  { key: 'export', label: 'Export' },
];

export default function PhaseTracker({ currentPhase }: { currentPhase: string }) {
  const currentIdx = PHASES.findIndex((p) => p.key === currentPhase);
  const isComplete = currentPhase === 'complete';

  return (
    <div className="rounded-xl border border-gray-800 bg-gray-900 p-5">
      <h2 className="font-semibold text-white mb-4">Phase Progress</h2>
      <div className="flex items-center gap-1">
        {PHASES.map((phase, i) => {
          let state: 'done' | 'active' | 'pending';
          if (isComplete || i < currentIdx) state = 'done';
          else if (i === currentIdx) state = 'active';
          else state = 'pending';

          return (
            <div key={phase.key} className="flex items-center flex-1">
              <div className="flex flex-col items-center flex-1">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-colors ${
                    state === 'done'
                      ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400'
                      : state === 'active'
                        ? 'bg-blue-500/20 border-blue-500 text-blue-400 animate-pulse'
                        : 'bg-gray-800 border-gray-700 text-gray-500'
                  }`}
                >
                  {state === 'done' ? '✓' : i + 1}
                </div>
                <span
                  className={`text-xs mt-1.5 ${
                    state === 'done'
                      ? 'text-emerald-400'
                      : state === 'active'
                        ? 'text-blue-400 font-medium'
                        : 'text-gray-500'
                  }`}
                >
                  {phase.label}
                </span>
              </div>
              {i < PHASES.length - 1 && (
                <div
                  className={`h-0.5 flex-1 mx-1 rounded ${
                    isComplete || i < currentIdx ? 'bg-emerald-500/50' : 'bg-gray-800'
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
