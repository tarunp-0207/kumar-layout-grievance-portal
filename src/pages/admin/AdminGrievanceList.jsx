import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Search, ArrowUpDown } from 'lucide-react';
import { fetchAllGrievances, fetchCategories } from '../../services/grievanceService';
import { GRIEVANCE_STATUSES, PRIORITIES } from '../../utils/constants';
import { formatDate } from '../../utils/formatters';
import { PriorityBadge, StatusBadge } from '../../components/common/Badges';
import { EmptyState, ErrorAlert, LoadingSpinner } from '../../components/common/FeedbackStates';
import { PageHeader } from '../../components/dashboard/StatCard';
import { Pagination } from '../../components/common/Pagination';

const PAGE_SIZE = 10;

export default function AdminGrievanceList({ title, description, lockedStatuses }) {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [sortAsc, setSortAsc] = useState(false);
  const [page, setPage] = useState(1);

  const load = async () => {
    try {
      setLoading(true);
      setError('');
      const [gData, cData] = await Promise.all([fetchAllGrievances(), fetchCategories({ includeInactive: true })]);
      setItems(gData);
      setCategories(cData);
    } catch (err) {
      setError(err.message || 'Failed to load grievances.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = items.filter((g) => {
      const matchesLocked = !lockedStatuses || lockedStatuses.includes(g.status);
      const matchesStatus = lockedStatuses ? true : statusFilter === 'All' || g.status === statusFilter;
      const matchesCategory = categoryFilter === 'All' || g.category_id === categoryFilter;
      const matchesPriority = priorityFilter === 'All' || g.priority === priorityFilter;
      const matchesSearch =
        !q ||
        g.grievance_number.toLowerCase().includes(q) ||
        g.title.toLowerCase().includes(q) ||
        (g.resident?.full_name || '').toLowerCase().includes(q) ||
        (g.location || '').toLowerCase().includes(q) ||
        (g.category?.name || '').toLowerCase().includes(q);
      return matchesLocked && matchesStatus && matchesCategory && matchesPriority && matchesSearch;
    });
    return [...list].sort((a, b) =>
      sortAsc
        ? new Date(a.created_at) - new Date(b.created_at)
        : new Date(b.created_at) - new Date(a.created_at)
    );
  }, [items, lockedStatuses, statusFilter, categoryFilter, priorityFilter, search, sortAsc]);

  useEffect(() => {
    setPage(1);
  }, [search, statusFilter, categoryFilter, priorityFilter, lockedStatuses]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div>
      <PageHeader
        title={title}
        description={description}
        actions={
          <button
            type="button"
            onClick={() => setSortAsc((v) => !v)}
            className="btn-secondary text-xs"
          >
            <ArrowUpDown className="h-3.5 w-3.5" />
            Date: {sortAsc ? 'Oldest first' : 'Newest first'}
          </button>
        }
      />

      <ErrorAlert message={error} onRetry={load} />

      <div className="card mb-5 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative sm:col-span-2 lg:col-span-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search ID, resident, title..."
            className="input-field pl-9"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="input-field"
        >
          <option value="All">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>

        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="input-field"
        >
          <option value="All">All Priorities</option>
          {PRIORITIES.map((p) => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>

        {!lockedStatuses && (
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-field"
          >
            <option value="All">All Statuses</option>
            {GRIEVANCE_STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        )}
      </div>

      {loading ? (
        <LoadingSpinner label="Loading grievances..." />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No grievances match your criteria"
          description="Try adjusting your search or filter selections."
        />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
                <tr>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Resident</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Location</th>
                  <th className="px-4 py-3">Priority</th>
                  <th className="px-4 py-3">Submitted</th>
                  <th className="px-4 py-3">Assigned Staff</th>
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
                    <td className="whitespace-nowrap px-4 py-3 text-slate-900">
                      {g.resident?.full_name || '—'}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                      {g.category?.name}
                    </td>
                    <td className="max-w-[160px] truncate px-4 py-3 text-slate-600">
                      {g.location}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <PriorityBadge priority={g.priority} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                      {formatDate(g.created_at)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                      {g.assigned_staff?.full_name || 'Unassigned'}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <StatusBadge status={g.status} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <Link
                        to={`/admin/complaints/${g.id}`}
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
