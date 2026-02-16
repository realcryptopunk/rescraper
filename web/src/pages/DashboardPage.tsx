import { useEffect, useState } from 'react';
import { usePipelineStatus } from '../hooks/usePipelineStatus';
import { useSSE } from '../hooks/useSSE';
import { getLeads } from '../api/client';
import PipelineControls from '../components/dashboard/PipelineControls';
import PhaseTracker from '../components/dashboard/PhaseTracker';
import StatsCards from '../components/dashboard/StatsCards';
import ZipProgress from '../components/dashboard/ZipProgress';
import TierDistribution from '../components/dashboard/TierDistribution';
import RecentActivity from '../components/dashboard/RecentActivity';
import ExportPanel from '../components/export/ExportPanel';
import StatusDot from '../components/shared/StatusDot';

export default function DashboardPage() {
  const { status, loading, error, refresh } = usePipelineStatus(2000);
  const { events, connected } = useSSE();
  const [tierCounts, setTierCounts] = useState({ A: 0, B: 0, C: 0, D: 0 });

  // Fetch tier distribution when scored leads exist
  const scoredLeads = status?.checkpoint.stats.scoredLeads ?? 0;
  useEffect(() => {
    if (scoredLeads === 0) return;
    getLeads({ limit: 1 }).then((res) => {
      // We need all leads to count tiers — fetch enough for a summary
      return getLeads({ limit: 100 });
    }).then((res) => {
      const counts = { A: 0, B: 0, C: 0, D: 0 };
      for (const lead of res.leads) {
        counts[lead.score.tier]++;
      }
      // If there are more pages, the distribution is approximate
      if (res.pagination.total > 100) {
        const scale = res.pagination.total / res.leads.length;
        counts.A = Math.round(counts.A * scale);
        counts.B = Math.round(counts.B * scale);
        counts.C = Math.round(counts.C * scale);
        counts.D = Math.round(counts.D * scale);
      }
      setTierCounts(counts);
    }).catch(() => {});
  }, [scoredLeads]);

  if (loading && !status) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading...</div>
      </div>
    );
  }

  if (error && !status) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-red-400">Failed to connect to API: {error}</div>
      </div>
    );
  }

  const cp = status!.checkpoint;
  const stats = cp.stats;

  return (
    <div className="space-y-5 max-w-6xl">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <StatusDot color={connected ? 'green' : 'red'} />
          {connected ? 'Live' : 'Disconnected'}
        </div>
      </div>

      <PipelineControls isRunning={status!.isRunning} onAction={refresh} />

      <PhaseTracker currentPhase={cp.phase} />

      <StatsCards stats={stats} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <ZipProgress
          completed={cp.scrape.completedZips.length}
          total={stats.totalZips}
          failed={cp.scrape.failedZips.length}
        />
        <TierDistribution tiers={tierCounts} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <RecentActivity events={events} />
        <ExportPanel />
      </div>

      {status!.error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
          Pipeline error: {status!.error}
        </div>
      )}
    </div>
  );
}
