import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, Search } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { fetchStaffGrievances } from '../../services/grievanceService';
import { formatDate } from '../../utils/formatters';
import { PriorityBadge, StatusBadge } from '../../components/common/Badges';
import { EmptyState, ErrorAlert, LoadingSpinner } from '../../components/common/FeedbackStates';
import { PageHeader } from '../../components/dashboard/StatCard';

export default function StaffComplaintList({ title, description, statuses }) {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const load = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await fetchStaffGrievances(user.id);
      setItems(data);
    } catch (err) {
      setError(err.message || 'Failed to load complaints.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [user?.id]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((g) => {
      const matchesStatus = !statuses || statuses.includes(g.status);
      const matchesSearch =
        !q ||
        g.grievance_number.toLowerCase().includes(q) ||
        g.title.toLowerCase().includes(q) ||
        (g.location || '').toLowerCase().includes(q) ||
        (g.category?.name || '').toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [items, statuses, search]);

  return (
    <div>
      <PageHeader title={title} description={description} />
      <ErrorAlert message={error} onRetry={load} />

      <div className="card mb-5 p-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by ID, title, category, or location..."
            className="input-field pl-10"
          />
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading complaints..." />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No complaints in this view"
          description="Only complaints explicitly assigned to your staff account are shown here."
        />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
                <tr>
                  <th className="px-4 py-3">Complaint ID</th>
                  <th className="px-4 py-3">Title</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Location</th>
                  <th className="px-4 py-3">Priority</th>
                  <th className="px-4 py-3">Submitted</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {filtered.map((g) => (
                  <tr key={g.id} className="hover:bg-slate-50/70">
                    <td className="whitespace-nowrap px-4 py-3 font-semibold text-navy-800">
                      {g.grievance_number}
                    </td>
                    <td className="max-w-xs truncate px-4 py-3 font-medium text-slate-900">
                      {g.title}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                      {g.category?.name}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-600">{g.location}</td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <PriorityBadge priority={g.priority} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                      {formatDate(g.created_at)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <StatusBadge status={g.status} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <Link
                        to={`/staff/complaints/${g.id}`}
                        className="font-semibold text-civic-blue hover:underline"
                      >
                        Manage
                      </Link>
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
