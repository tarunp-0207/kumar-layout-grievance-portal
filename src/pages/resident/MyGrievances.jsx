import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FilePlus2, FileText, Search } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { fetchResidentGrievances } from '../../services/grievanceService';
import { GRIEVANCE_STATUSES } from '../../utils/constants';
import { formatDate } from '../../utils/formatters';
import { PriorityBadge, StatusBadge } from '../../components/common/Badges';
import { EmptyState, ErrorAlert, LoadingSpinner } from '../../components/common/FeedbackStates';
import { PageHeader } from '../../components/dashboard/StatCard';
import { Pagination } from '../../components/common/Pagination';

const PAGE_SIZE = 10;

export default function MyGrievances() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [page, setPage] = useState(1);

  const load = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await fetchResidentGrievances(user.id);
      setItems(data);
    } catch (err) {
      setError(err.message || 'Failed to load your grievances.');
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
      const matchesStatus = statusFilter === 'All' || g.status === statusFilter;
      const matchesSearch =
        !q ||
        g.grievance_number.toLowerCase().includes(q) ||
        g.title.toLowerCase().includes(q) ||
        (g.category?.name || '').toLowerCase().includes(q) ||
        (g.location || '').toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [items, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  useEffect(() => {
    setPage(1);
  }, [search, statusFilter]);

  return (
    <div>
      <PageHeader
        title="My Grievances"
        description="Search, filter, and track every complaint submitted from your account."
        actions={
          <Link to="/resident/submit" className="btn-primary">
            <FilePlus2 className="h-4 w-4" />
            New Grievance
          </Link>
        }
      />

      <ErrorAlert message={error} onRetry={load} />

      <div className="card mb-5 space-y-4 p-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by complaint ID, title, category, or location..."
            className="input-field pl-10"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {['All', ...GRIEVANCE_STATUSES].map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                statusFilter === status
                  ? 'bg-navy-800 text-white'
                  : 'border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading grievances..." />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No matching grievances found"
          description="Try clearing your filters or submit a new grievance."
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
                  <th className="px-4 py-3">Submitted</th>
                  <th className="px-4 py-3">Priority</th>
                  <th className="px-4 py-3">Assigned</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {paginated.map((g) => (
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
                    <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                      {formatDate(g.created_at)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <PriorityBadge priority={g.priority} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                      {g.assigned_staff?.full_name || 'Unassigned'}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <StatusBadge status={g.status} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <Link
                        to={`/resident/complaints/${g.id}`}
                        className="font-semibold text-civic-blue hover:underline"
                      >
                        View details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination
            page={page}
            totalPages={totalPages}
            totalItems={filtered.length}
            pageSize={PAGE_SIZE}
            onPageChange={setPage}
          />
        </div>
      )}
    </div>
  );
}
