import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  FilePlus2,
  FileText,
  Hourglass,
  Megaphone,
  ArrowRight,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { fetchPublicNotices, fetchResidentGrievances } from '../../services/grievanceService';
import { formatDate, formatTimeAgo } from '../../utils/formatters';
import { PageHeader, StatCard } from '../../components/dashboard/StatCard';
import { PriorityBadge, StatusBadge } from '../../components/common/Badges';
import { EmptyState, ErrorAlert, LoadingSpinner } from '../../components/common/FeedbackStates';

export default function ResidentOverview() {
  const { user, profile } = useAuth();
  const [grievances, setGrievances] = useState([]);
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    try {
      setLoading(true);
      setError('');
      const [gData, nData] = await Promise.all([
        fetchResidentGrievances(user.id),
        fetchPublicNotices({ limit: 3 }),
      ]);
      setGrievances(gData);
      setNotices(nData);
    } catch (err) {
      setError(err.message || 'Failed to load dashboard overview.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [user?.id]);

  const total = grievances.length;
  const pending = grievances.filter((g) => ['Submitted', 'Acknowledged', 'Reopened'].includes(g.status)).length;
  const inProgress = grievances.filter((g) => ['Assigned', 'In Progress', 'Pending External Action'].includes(g.status)).length;
  const resolved = grievances.filter((g) => ['Resolved', 'Closed'].includes(g.status)).length;

  return (
    <div>
      <PageHeader
        title={`Welcome, ${profile?.full_name || 'Resident'}`}
        description="Overview of your submitted grievances, progress updates, and association notices."
        actions={
          <Link to="/resident/submit" className="btn-primary">
            <FilePlus2 className="h-4 w-4" />
            Submit Grievance
          </Link>
        }
      />

      <ErrorAlert message={error} onRetry={load} />

      {loading ? (
        <LoadingSpinner label="Loading your dashboard..." />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard title="Total Submitted" value={total} icon={FileText} tone="navy" />
            <StatCard title="Pending Review" value={pending} icon={Hourglass} tone="amber" />
            <StatCard title="In Progress" value={inProgress} icon={Clock} tone="blue" />
            <StatCard title="Resolved / Closed" value={resolved} icon={CheckCircle2} tone="green" />
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-12">
            <section className="card lg:col-span-8">
              <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
                <h2 className="text-base font-semibold text-navy-900">Recent Complaint Activity</h2>
                <Link to="/resident/complaints" className="text-xs font-semibold text-civic-blue hover:underline">
                  View all →
                </Link>
              </div>
              <div className="p-5">
                {grievances.length === 0 ? (
                  <EmptyState
                    icon={FileText}
                    title="No grievances submitted yet"
                    description="Report civic issues such as roads, water supply, drainage, or streetlights to get started."
                    action={
                      <Link to="/resident/submit" className="btn-primary">
                        Submit First Grievance
                      </Link>
                    }
                  />
                ) : (
                  <div className="divide-y divide-slate-100">
                    {grievances.slice(0, 5).map((g) => (
                      <Link
                        key={g.id}
                        to={`/resident/complaints/${g.id}`}
                        className="flex flex-col gap-2 py-3.5 transition-colors hover:bg-slate-50/70 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-bold text-navy-700">{g.grievance_number}</span>
                            <PriorityBadge priority={g.priority} />
                          </div>
                          <p className="mt-0.5 truncate text-sm font-medium text-slate-900">{g.title}</p>
                          <p className="text-xs text-slate-500">
                            {g.category?.name} · Updated {formatTimeAgo(g.updated_at)}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <StatusBadge status={g.status} />
                          <ArrowRight className="h-4 w-4 text-slate-400" />
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </section>

            <section className="card lg:col-span-4">
              <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
                <h2 className="text-base font-semibold text-navy-900">Latest Notices</h2>
                <Link to="/resident/notices" className="text-xs font-semibold text-civic-blue hover:underline">
                  All →
                </Link>
              </div>
              <div className="space-y-4 p-5">
                {notices.length === 0 ? (
                  <div className="flex flex-col items-center py-6 text-center text-slate-500">
                    <Megaphone className="h-6 w-6 text-slate-400" />
                    <p className="mt-2 text-xs">No published notices yet.</p>
                  </div>
                ) : (
                  notices.map((n) => (
                    <div key={n.id} className="rounded-lg border border-slate-100 bg-slate-50/70 p-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold text-navy-700">{n.notice_type}</span>
                        <span className="text-[11px] text-slate-400">{formatDate(n.publish_date)}</span>
                      </div>
                      <h3 className="mt-1 text-sm font-semibold text-slate-900">{n.title}</h3>
                      <p className="mt-1 line-clamp-2 text-xs text-slate-600">{n.description}</p>
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>
        </>
      )}
    </div>
  );
}
