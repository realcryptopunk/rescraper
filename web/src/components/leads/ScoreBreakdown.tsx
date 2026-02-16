import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface Breakdown {
  activityVolume: number;
  marketPresence: number;
  experience: number;
  contactability: number;
  onlinePresence: number;
  marketActivity: number;
}

const labels: Record<string, string> = {
  activityVolume: 'Activity',
  marketPresence: 'Market',
  experience: 'Experience',
  contactability: 'Contact',
  onlinePresence: 'Online',
  marketActivity: 'Sales',
};

function barColor(score: number) {
  if (score >= 80) return '#10b981';
  if (score >= 60) return '#3b82f6';
  if (score >= 40) return '#eab308';
  return '#6b7280';
}

export default function ScoreBreakdown({ breakdown }: { breakdown: Breakdown }) {
  const data = Object.entries(breakdown).map(([key, value]) => ({
    name: labels[key] || key,
    value,
  }));

  return (
    <div className="rounded-xl border border-gray-800 bg-gray-900 p-5">
      <h3 className="font-semibold text-white mb-3">Score Breakdown</h3>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data} layout="vertical" margin={{ left: 10, right: 10 }}>
          <XAxis type="number" domain={[0, 100]} tick={{ fill: '#6b7280', fontSize: 11 }} />
          <YAxis
            type="category"
            dataKey="name"
            width={70}
            tick={{ fill: '#9ca3af', fontSize: 12 }}
          />
          <Tooltip
            contentStyle={{ background: '#1f2937', border: '1px solid #374151', borderRadius: '8px', color: '#fff' }}
            formatter={(value: number) => [`${value}/100`, 'Score']}
          />
          <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={16}>
            {data.map((entry, i) => (
              <Cell key={i} fill={barColor(entry.value)} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
