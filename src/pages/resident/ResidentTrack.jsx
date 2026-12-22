import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { fetchResidentGrievances } from '../../services/grievanceService';
import { StatusBadge } from '../../components/common/Badges';
import { SlaIndicator } from '../../components/complaints/ComplaintTimeline';
import { PageHeader } from '../../components/dashboard/StatCard';
import { LoadingSpinner, ErrorAlert } from '../../components/common/FeedbackStates';
import { formatDateTime } from '../../utils/formatters';

export default function ResidentTrack() {
  const { user } = useAuth();
  const [grievances, setGrievances] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchResidentGrievances(user.id)
      .then(setGrievances)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [user?.id]);

  const matches = grievances.filter((g) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      g.grievance_number.toLowerCase().includes(q) ||
      g.title.toLowerCase().includes(q) ||
      g.status.toLowerCase().includes(q)
    );
  });

  return (
    <div>
      <PageHeader
        title="Track Grievance"
        description="Quickly search and monitor live progress across your submitted complaints."
      />

      <div className="card mb-5 p-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by ID (KLG-2026-...), title, or status..."
            className="input-field pl-10"
          />
        </div>
      </div>

      <ErrorAlert message={error} />

      {loading ? (
        <LoadingSpinner label="Loading tracking status..." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {matches.map((g) => (
            <div key={g.id} className="card p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-bold text-navy-800">{g.grievance_number}</span>
                <StatusBadge status={g.status} />
              </div>
              <h3 className="mt-2 text-base font-semibold text-slate-900">{g.title}</h3>
              <p className="mt-1 text-xs text-slate-500">
                {g.category?.name} · Last updated {formatDateTime(g.updated_at)}
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                <SlaIndicator grievance={g} />
                <Link
                  to={`/resident/complaints/${g.id}`}
                  className="text-xs font-semibold text-civic-blue hover:underline"
                >
                  Open timeline →
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
