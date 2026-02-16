export default function ProgressRing({
  value,
  max,
  size = 120,
  strokeWidth = 8,
  label,
}: {
  value: number;
  max: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const pct = max > 0 ? value / max : 0;
  const offset = circumference * (1 - pct);

  return (
    <div className="flex flex-col items-center gap-2">
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-gray-800"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="text-blue-500 transition-all duration-500"
        />
      </svg>
      <div className="text-center -mt-[calc(50%+16px)] mb-[calc(50%-16px)]">
        <div className="text-2xl font-bold text-white">{value}</div>
        <div className="text-xs text-gray-500">/ {max}</div>
      </div>
      {label && <div className="text-xs text-gray-400 mt-1">{label}</div>}
    </div>
  );
}
