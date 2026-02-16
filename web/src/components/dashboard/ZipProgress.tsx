import ProgressRing from '../shared/ProgressRing';

export default function ZipProgress({
  completed,
  total,
  failed,
}: {
  completed: number;
  total: number;
  failed: number;
}) {
  return (
    <div className="rounded-xl border border-gray-800 bg-gray-900 p-5 flex flex-col items-center">
      <h2 className="font-semibold text-white mb-4 self-start">ZIP Progress</h2>
      <ProgressRing value={completed} max={total} label="ZIPs completed" />
      {failed > 0 && (
        <div className="text-xs text-red-400 mt-2">{failed} failed</div>
      )}
    </div>
  );
}
