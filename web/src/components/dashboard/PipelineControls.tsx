import { useState, useEffect } from 'react';
import { startPipeline, stopPipeline, getZipConfig, type ZipConfig } from '../../api/client';
import StatusDot from '../shared/StatusDot';

export default function PipelineControls({
  isRunning,
  onAction,
}: {
  isRunning: boolean;
  onAction: () => void;
}) {
  const [zipConfig, setZipConfig] = useState<ZipConfig | null>(null);
  const [selectedMarkets, setSelectedMarkets] = useState<string[]>([]);
  const [poolSize, setPoolSize] = useState(10);
  const [resume, setResume] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getZipConfig().then(setZipConfig).catch(() => {});
  }, []);

  const selectedZips = selectedMarkets.length > 0 && zipConfig
    ? selectedMarkets.flatMap((m) => zipConfig.markets[m] || [])
    : undefined;

  async function handleStart() {
    setBusy(true);
    setError(null);
    try {
      await startPipeline({ resume, zipFilter: selectedZips, poolSize });
      onAction();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function handleStop() {
    setBusy(true);
    setError(null);
    try {
      await stopPipeline();
      onAction();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  function toggleMarket(market: string) {
    setSelectedMarkets((prev) =>
      prev.includes(market) ? prev.filter((m) => m !== market) : [...prev, market],
    );
  }

  return (
    <div className="rounded-xl border border-gray-800 bg-gray-900 p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <StatusDot color={isRunning ? 'green' : 'gray'} pulse={isRunning} />
          <h2 className="font-semibold text-white">Pipeline Control</h2>
        </div>
        {isRunning ? (
          <button
            onClick={handleStop}
            disabled={busy}
            className="px-4 py-1.5 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-colors"
          >
            {busy ? 'Stopping...' : 'Stop Pipeline'}
          </button>
        ) : (
          <button
            onClick={handleStart}
            disabled={busy}
            className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-colors"
          >
            {busy ? 'Starting...' : 'Start Pipeline'}
          </button>
        )}
      </div>

      {error && (
        <div className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2 mb-4">
          {error}
        </div>
      )}

      {!isRunning && (
        <div className="space-y-4">
          {/* Market selector */}
          {zipConfig && (
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-2">Markets</label>
              <div className="flex flex-wrap gap-1.5">
                {Object.entries(zipConfig.markets).map(([market, zips]) => (
                  <button
                    key={market}
                    onClick={() => toggleMarket(market)}
                    className={`px-2.5 py-1 rounded-md text-xs transition-colors border ${
                      selectedMarkets.includes(market)
                        ? 'bg-blue-600/20 text-blue-400 border-blue-500/30'
                        : 'bg-gray-800 text-gray-400 border-gray-700 hover:border-gray-600'
                    }`}
                  >
                    {market} ({zips.length})
                  </button>
                ))}
              </div>
              {selectedMarkets.length > 0 && (
                <p className="text-xs text-gray-500 mt-1.5">
                  {selectedZips?.length} ZIPs selected
                  <button onClick={() => setSelectedMarkets([])} className="text-blue-400 ml-2 hover:underline">
                    Clear
                  </button>
                </p>
              )}
            </div>
          )}

          {/* Pool size */}
          <div>
            <label className="block text-xs font-medium text-gray-400 mb-1.5">
              Pool Size: {poolSize}
            </label>
            <input
              type="range"
              min={1}
              max={50}
              value={poolSize}
              onChange={(e) => setPoolSize(Number(e.target.value))}
              className="w-full accent-blue-500"
            />
          </div>

          {/* Resume toggle */}
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={resume}
              onChange={(e) => setResume(e.target.checked)}
              className="rounded border-gray-700 bg-gray-800 text-blue-500 accent-blue-500"
            />
            <span className="text-sm text-gray-400">Resume from last checkpoint</span>
          </label>
        </div>
      )}
    </div>
  );
}
