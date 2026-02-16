const tierStyles: Record<string, string> = {
  A: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  B: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
  C: 'bg-yellow-500/15 text-yellow-400 border-yellow-500/30',
  D: 'bg-gray-500/15 text-gray-400 border-gray-500/30',
};

export default function TierBadge({ tier }: { tier: string }) {
  return (
    <span
      className={`inline-flex items-center justify-center w-7 h-7 rounded-md text-xs font-bold border ${tierStyles[tier] || tierStyles.D}`}
    >
      {tier}
    </span>
  );
}
