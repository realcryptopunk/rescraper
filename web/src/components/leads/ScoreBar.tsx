function barColor(score: number) {
  if (score >= 80) return 'bg-emerald-500';
  if (score >= 60) return 'bg-blue-500';
  if (score >= 40) return 'bg-yellow-500';
  return 'bg-gray-500';
}

export default function ScoreBar({ score, showLabel = true }: { score: number; showLabel?: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <div className="w-20 h-2 rounded-full bg-gray-800 overflow-hidden">
        <div className={`h-full rounded-full ${barColor(score)} transition-all`} style={{ width: `${score}%` }} />
      </div>
      {showLabel && <span className="text-xs font-medium text-gray-400 w-6 text-right">{score}</span>}
    </div>
  );
}
