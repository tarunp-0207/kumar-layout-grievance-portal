import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend,
} from 'recharts';
import {
  CheckCircle2,
  Clock,
  FilePlus2,
  FileText,
  Hourglass,
  RotateCcw,
  UserCheck,
} from 'lucide-react';
import { fetchAllGrievances } from '../../services/grievanceService';
import { PageHeader, StatCard } from '../../components/dashboard/StatCard';
import { ErrorAlert, LoadingSpinner } from '../../components/common/FeedbackStates';

const CHART_COLORS = ['#102a43', '#1d4ed8', '#047857', '#d97706', '#dc2626', '#6366f1', '#0891b2', '#64748b'];

export default function AdminOverview() {
  const [grievances, setGrievances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await fetchAllGrievances();
      setGrievances(data);
    } catch (err) {
      setError(err.message || 'Failed to load admin overview.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const stats = useMemo(() => {
    const total = grievances.length;
    const newCount = grievances.filter((g) => g.status === 'Submitted').length;
    const pending = grievances.filter((g) => ['Submitted', 'Acknowledged'].includes(g.status)).length;
    const assigned = grievances.filter((g) => g.status === 'Assigned').length;
    const inProgress = grievances.filter((g) => ['In Progress', 'Pending External Action'].includes(g.status)).length;
    const resolved = grievances.filter((g) => ['Resolved', 'Closed'].includes(g.status)).length;
    const reopened = grievances.filter((g) => g.status === 'Reopened').length;
    return { total, newCount, pending, assigned, inProgress, resolved, reopened };
  }, [grievances]);

  const byCategory = useMemo(() => {
    const map = {};
    grievances.forEach((g) => {
      const name = g.category?.name || 'Uncategorized';
      map[name] = (map[name] || 0) + 1;
    });
    return Object.entries(map).map(([name, count]) => ({ name, count }));
  }, [grievances]);

  const byStatus = useMemo(() => {
    const map = {};
    grievances.forEach((g) => {
      map[g.status] = (map[g.status] || 0) + 1;
    });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [grievances]);

  const byPriority = useMemo(() => {
    const order = ['Low', 'Medium', 'High', 'Urgent'];
    const map = { Low: 0, Medium: 0, High: 0, Urgent: 0 };
    grievances.forEach((g) => {
      if (map[g.priority] !== undefined) map[g.priority] += 1;
    });
    return order.map((name) => ({ name, count: map[name] }));
  }, [grievances]);

  const monthlyTrend = useMemo(() => {
    const map = {};
    grievances.forEach((g) => {
      const d = new Date(g.created_at);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });
      if (!map[key]) map[key] = { key, month: label, submitted: 0, resolved: 0 };
      map[key].submitted += 1;
      if (['Resolved', 'Closed'].includes(g.status)) map[key].resolved += 1;
    });
    return Object.values(map).sort((a, b) => a.key.localeCompare(b.key));
  }, [grievances]);

  const resolutionPerformance = useMemo(() => {
    const withinSla = grievances.filter((g) => {
      if (!['Resolved', 'Closed'].includes(g.status) || !g.resolved_at || !g.target_resolution_date) return false;
      return new Date(g.resolved_at) <= new Date(g.target_resolution_date);
    }).length;
    const pastSla = grievances.filter((g) => {
      if (!['Resolved', 'Closed'].includes(g.status) || !g.resolved_at || !g.target_resolution_date) return false;
      return new Date(g.resolved_at) > new Date(g.target_resolution_date);
    }).length;
    const open = grievances.filter((g) => !['Resolved', 'Closed'].includes(g.status)).length;
    return [
      { name: 'Within Target SLA', value: withinSla },
      { name: 'Past Target SLA', value: pastSla },
      { name: 'Currently Open', value: open },
    ];
  }, [grievances]);

  return (
    <div>
      <PageHeader
        title="Administration Overview"
        description="Live summary of grievances, SLA targets, and resolution analytics from the database."
        actions={
          <Link to="/admin/analytics" className="btn-secondary">
            View Full Reports
          </Link>
        }
      />

      <ErrorAlert message={error} onRetry={load} />

      {loading ? (
        <LoadingSpinner label="Loading live analytics..." />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard title="Total Grievances" value={stats.total} icon={FileText} tone="navy" />
            <StatCard title="New (Submitted)" value={stats.newCount} icon={FilePlus2} tone="slate" />
            <StatCard title="Pending Review" value={stats.pending} icon={Hourglass} tone="amber" />
            <StatCard title="Assigned" value={stats.assigned} icon={UserCheck} tone="blue" />
            <StatCard title="In Progress" value={stats.inProgress} icon={Clock} tone="blue" />
            <StatCard title="Resolved / Closed" value={stats.resolved} icon={CheckCircle2} tone="green" />
            <StatCard title="Reopened" value={stats.reopened} icon={RotateCcw} tone="red" />
          </div>

          {grievances.length === 0 ? (
            <div className="card mt-6 p-10 text-center">
              <p className="text-sm font-medium text-slate-700">
                No grievances in the database yet. Charts will populate automatically as residents submit complaints.
              </p>
            </div>
          ) : (
            <div className="mt-6 grid gap-6 lg:grid-cols-2">
              {/* Monthly Trend */}
              <div className="card p-5 lg:col-span-2">
                <h2 className="mb-4 text-base font-semibold text-navy-900">Monthly Complaint Trends</h2>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={monthlyTrend}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                      <Tooltip />
                      <Legend />
                      <Line type="monotone" dataKey="submitted" name="Submitted" stroke="#102a43" strokeWidth={2.5} />
                      <Line type="monotone" dataKey="resolved" name="Resolved" stroke="#047857" strokeWidth={2.5} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* By Category */}
              <div className="card p-5">
                <h2 className="mb-4 text-base font-semibold text-navy-900">Complaints by Category</h2>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={byCategory} layout="vertical" margin={{ left: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                      <YAxis type="category" dataKey="name" width={135} tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#1d4ed8" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* By Status */}
              <div className="card p-5">
                <h2 className="mb-4 text-base font-semibold text-navy-900">Status Distribution</h2>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={byStatus} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label>
                        {byStatus.map((_, i) => (
                          <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* By Priority */}
              <div className="card p-5">
                <h2 className="mb-4 text-base font-semibold text-navy-900">Priority Distribution</h2>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={byPriority}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#102a43" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Resolution Performance */}
              <div className="card p-5">
                <h2 className="mb-4 text-base font-semibold text-navy-900">Resolution Performance (Target SLA)</h2>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={resolutionPerformance} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={50} outerRadius={85} label>
                        <Cell fill="#047857" />
                        <Cell fill="#dc2626" />
                        <Cell fill="#1d4ed8" />
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
