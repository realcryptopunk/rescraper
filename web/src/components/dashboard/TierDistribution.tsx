import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

const COLORS: Record<string, string> = {
  A: '#10b981',
  B: '#3b82f6',
  C: '#eab308',
  D: '#6b7280',
};

export default function TierDistribution({
  tiers,
}: {
  tiers: { A: number; B: number; C: number; D: number };
}) {
  const total = tiers.A + tiers.B + tiers.C + tiers.D;
  if (total === 0) return null;

  const data = Object.entries(tiers)
    .filter(([, v]) => v > 0)
    .map(([name, value]) => ({ name: `Tier ${name}`, value }));

  return (
    <div className="rounded-xl border border-gray-800 bg-gray-900 p-5">
      <h2 className="font-semibold text-white mb-2">Tier Distribution</h2>
      <ResponsiveContainer width="100%" height={200}>
        <PieChart>
          <Pie data={data} cx="50%" cy="50%" innerRadius={50} outerRadius={75} dataKey="value" paddingAngle={2}>
            {data.map((entry) => (
              <Cell key={entry.name} fill={COLORS[entry.name.split(' ')[1]!] || '#6b7280'} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{ background: '#1f2937', border: '1px solid #374151', borderRadius: '8px', color: '#fff' }}
          />
          <Legend
            formatter={(value: string) => <span className="text-xs text-gray-300">{value}</span>}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
