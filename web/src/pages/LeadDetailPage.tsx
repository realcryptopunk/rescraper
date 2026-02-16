import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getLead, type LeadSummary } from '../api/client';
import TierBadge from '../components/leads/TierBadge';
import ScoreBar from '../components/leads/ScoreBar';
import ScoreBreakdown from '../components/leads/ScoreBreakdown';

export default function LeadDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [lead, setLead] = useState<LeadSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    getLead(id)
      .then(setLead)
      .catch((err) => setError((err as Error).message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <div className="text-center py-16 text-gray-500">Loading...</div>;
  }

  if (error || !lead) {
    return (
      <div className="text-center py-16">
        <p className="text-red-400 mb-4">{error || 'Lead not found'}</p>
        <button onClick={() => navigate('/leads')} className="text-blue-400 hover:underline text-sm">
          Back to leads
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Back nav */}
      <button onClick={() => navigate('/leads')} className="text-sm text-gray-500 hover:text-white transition-colors">
        &larr; Back to leads
      </button>

      {/* Header */}
      <div className="flex items-start gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-2xl font-bold text-white">{lead.name}</h1>
            <TierBadge tier={lead.score.tier} />
          </div>
          {lead.brokerage && (
            <p className="text-gray-400">{lead.brokerage}</p>
          )}
        </div>
        <div className="text-right">
          <div className="text-3xl font-bold text-white">{lead.score.total}</div>
          <div className="text-xs text-gray-500">Score</div>
        </div>
      </div>

      {/* Contact section */}
      <div className="rounded-xl border border-gray-800 bg-gray-900 p-5">
        <h3 className="font-semibold text-white mb-3">Contact Information</h3>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <ContactRow label="Phone" value={lead.phone} href={lead.phone ? `tel:${lead.phone}` : undefined} />
          <ContactRow label="Email" value={lead.email} href={lead.email ? `mailto:${lead.email}` : undefined} />
          <ContactRow label="LinkedIn" value={lead.linkedIn} href={lead.linkedIn || undefined} />
          <ContactRow label="Website" value={lead.website} href={lead.website || undefined} />
        </div>
      </div>

      {/* Score breakdown */}
      <ScoreBreakdown breakdown={lead.score.breakdown} />

      {/* Agent details */}
      <div className="rounded-xl border border-gray-800 bg-gray-900 p-5">
        <h3 className="font-semibold text-white mb-3">Agent Details</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
          <DetailItem label="Experience" value={lead.yearsExperience != null ? `${lead.yearsExperience} years` : null} />
          <DetailItem label="Designations" value={lead.designations.length > 0 ? lead.designations.join(', ') : null} />
          <DetailItem label="Sales Volume" value={lead.recentSalesVolume != null ? `$${lead.recentSalesVolume.toLocaleString()}` : null} />
          <DetailItem label="Reviews" value={lead.reviewCount != null ? String(lead.reviewCount) : null} />
          <DetailItem label="Rating" value={lead.averageRating != null ? `${lead.averageRating}/5` : null} />
          <DetailItem label="Markets" value={`${lead.zipCodes.length} ZIPs`} />
        </div>
      </div>

      {/* Listings table */}
      {lead.listings && lead.listings.length > 0 && (
        <div className="rounded-xl border border-gray-800 bg-gray-900 p-5">
          <h3 className="font-semibold text-white mb-3">Listings ({lead.listings.length})</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-800 text-xs text-gray-400">
                  <th className="text-left py-2 px-2">Address</th>
                  <th className="text-left py-2 px-2">City</th>
                  <th className="text-right py-2 px-2">Price</th>
                  <th className="text-center py-2 px-2">Beds</th>
                  <th className="text-center py-2 px-2">Baths</th>
                  <th className="text-right py-2 px-2">Sqft</th>
                  <th className="text-left py-2 px-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {lead.listings.map((l, i) => (
                  <tr key={i} className="border-b border-gray-800/50">
                    <td className="py-2 px-2 text-gray-300">{l.address}</td>
                    <td className="py-2 px-2 text-gray-400">{l.city}, {l.state}</td>
                    <td className="py-2 px-2 text-right text-gray-300">
                      {l.price ? `$${l.price.toLocaleString()}` : '—'}
                    </td>
                    <td className="py-2 px-2 text-center text-gray-400">{l.beds ?? '—'}</td>
                    <td className="py-2 px-2 text-center text-gray-400">{l.baths ?? '—'}</td>
                    <td className="py-2 px-2 text-right text-gray-400">
                      {l.sqft ? l.sqft.toLocaleString() : '—'}
                    </td>
                    <td className="py-2 px-2">
                      <span className={`text-xs ${l.status === 'for_sale' ? 'text-emerald-400' : l.status === 'sold' ? 'text-blue-400' : 'text-gray-400'}`}>
                        {l.status.replace('_', ' ')}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

function ContactRow({ label, value, href }: { label: string; value: string | null; href?: string }) {
  return (
    <div>
      <div className="text-xs text-gray-500 mb-0.5">{label}</div>
      {value ? (
        href ? (
          <a href={href} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">
            {value}
          </a>
        ) : (
          <span className="text-gray-200">{value}</span>
        )
      ) : (
        <span className="text-gray-600">—</span>
      )}
    </div>
  );
}

function DetailItem({ label, value }: { label: string; value: string | null }) {
  return (
    <div>
      <div className="text-xs text-gray-500 mb-0.5">{label}</div>
      <div className="text-gray-200">{value || '—'}</div>
    </div>
  );
}
