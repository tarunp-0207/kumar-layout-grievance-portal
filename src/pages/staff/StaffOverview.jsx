import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ClipboardList, Clock, Hourglass } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { fetchStaffGrievances } from '../../services/grievanceService';
import { formatDate } from '../../utils/formatters';
import { PriorityBadge, StatusBadge } from '../../components/common/Badges';
import { PageHeader, StatCard } from '../../components/dashboard/StatCard';
import { EmptyState, ErrorAlert, LoadingSpinner } from '../../components/common/FeedbackStates';

export default function StaffOverview() {
  const { user, profile } = useAuth();
  const [grievances, setGrievances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await fetchStaffGrievances(user.id);
      setGrievances(data);
    } catch (err) {
      setError(err.message || 'Failed to load assigned tasks.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [user?.id]);

  const total = grievances.length;
  const pending = grievances.filter((g) => ['Assigned', 'Acknowledged', 'Reopened'].includes(g.status)).length;
  const inProgress = grievances.filter((g) => ['In Progress', 'Pending External Action'].includes(g.status)).length;
  const completed = grievances.filter((g) => ['Resolved', 'Closed'].includes(g.status)).length;

  return (
    <div>
      <PageHeader
        title={`Staff Workspace — ${profile?.full_name || 'Team Member'}`}
        description="View complaints assigned to you, update work progress, and upload resolution evidence."
      />

      <ErrorAlert message={error} onRetry={load} />

      {loading ? (
        <LoadingSpinner label="Loading assigned tasks..." />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard title="Total Assigned" value={total} icon={ClipboardList} tone="navy" />
            <StatCard title="Pending Tasks" value={pending} icon={Hourglass} tone="amber" />
            <StatCard title="In Progress" value={inProgress} icon={Clock} tone="blue" />
            <StatCard title="Completed" value={completed} icon={CheckCircle2} tone="green" />
          </div>

          <section className="card mt-6">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <h2 className="text-base font-semibold text-navy-900">Recent Assignments</h2>
              <Link to="/staff/assigned" className="text-xs font-semibold text-civic-blue hover:underline">
                View all assigned →
              </Link>
            </div>
            <div className="p-5">
              {grievances.length === 0 ? (
                <EmptyState
                  icon={ClipboardList}
                  title="No complaints assigned yet"
                  description="Complaints assigned to you by association administrators will appear here."
                />
              ) : (
                <div className="divide-y divide-slate-100">
                  {grievances.slice(0, 6).map((g) => (
                    <Link
                      key={g.id}
                      to={`/staff/complaints/${g.id}`}
                      className="flex flex-col gap-2 py-3.5 hover:bg-slate-50/70 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-bold text-navy-800">{g.grievance_number}</span>
                          <PriorityBadge priority={g.priority} />
                        </div>
                        <p className="mt-0.5 truncate text-sm font-medium text-slate-900">{g.title}</p>
                        <p className="text-xs text-slate-500">
                          {g.category?.name} · {g.location} · {formatDate(g.created_at)}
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
        </>
      )}
    </div>
  );
}
