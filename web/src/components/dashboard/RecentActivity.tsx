import type { SSEEvent } from '../../hooks/useSSE';

const typeLabels: Record<string, { label: string; color: string }> = {
  'pipeline:started': { label: 'Started', color: 'text-blue-400' },
  'pipeline:complete': { label: 'Complete', color: 'text-emerald-400' },
  'pipeline:error': { label: 'Error', color: 'text-red-400' },
  'pipeline:stopping': { label: 'Stopping', color: 'text-yellow-400' },
  'pipeline:aborted': { label: 'Aborted', color: 'text-yellow-400' },
  'phase:start': { label: 'Phase Start', color: 'text-blue-400' },
  'phase:complete': { label: 'Phase Done', color: 'text-emerald-400' },
  'zip:complete': { label: 'ZIP', color: 'text-gray-300' },
  'zip:failed': { label: 'ZIP Failed', color: 'text-red-400' },
  'agent:enriched': { label: 'Enriched', color: 'text-purple-400' },
  'agent:enrichFailed': { label: 'Enrich Fail', color: 'text-red-400' },
  'stats:update': { label: 'Stats', color: 'text-gray-400' },
};

function formatTime(ts: string) {
  return new Date(ts).toLocaleTimeString();
}

function eventSummary(event: SSEEvent): string {
  const d = event.data || {};
  switch (event.type) {
    case 'phase:start':
    case 'phase:complete':
      return String(d.phase || '');
    case 'zip:complete':
      return `${d.zip} — ${d.listings} listings (${d.completedZips}/${d.totalZips})`;
    case 'zip:failed':
      return `${d.zip}: ${d.error}`;
    case 'agent:enriched':
      return `${d.name} (${d.enriched}/${d.total})`;
    case 'agent:enrichFailed':
      return `${d.name}: ${d.error}`;
    case 'pipeline:error':
      return String(d.error || '');
    default:
      return '';
  }
}

export default function RecentActivity({ events }: { events: SSEEvent[] }) {
  return (
    <div className="rounded-xl border border-gray-800 bg-gray-900 p-5">
      <h2 className="font-semibold text-white mb-3">Recent Activity</h2>
      <div className="space-y-1.5 max-h-64 overflow-y-auto pr-1">
        {events.length === 0 ? (
          <p className="text-sm text-gray-500 py-4 text-center">No events yet</p>
        ) : (
          events.slice(0, 50).map((e, i) => {
            const meta = typeLabels[e.type] || { label: e.type, color: 'text-gray-400' };
            return (
              <div key={`${e.timestamp}-${i}`} className="flex items-start gap-2 text-xs py-1">
                <span className="text-gray-600 shrink-0 w-16">{formatTime(e.timestamp)}</span>
                <span className={`font-medium shrink-0 w-20 ${meta.color}`}>{meta.label}</span>
                <span className="text-gray-400 truncate">{eventSummary(e)}</span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
