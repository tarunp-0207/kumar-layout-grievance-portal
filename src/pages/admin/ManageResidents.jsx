import React, { useEffect, useState } from 'react';
import { CheckCircle2, ShieldAlert, Users, Search } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { fetchProfilesByRole, updateResidentVerification } from '../../services/adminService';
import { formatDate } from '../../utils/formatters';
import { VerificationBadge } from '../../components/common/Badges';
import { EmptyState, ErrorAlert, LoadingSpinner } from '../../components/common/FeedbackStates';
import { PageHeader } from '../../components/dashboard/StatCard';

export default function ManageResidents() {
  const toast = useToast();
  const [residents, setResidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [busyId, setBusyId] = useState(null);

  const load = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await fetchProfilesByRole('resident');
      setResidents(data);
    } catch (err) {
      setError(err.message || 'Failed to load residents.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleStatusChange = async (resident, newStatus) => {
    try {
      setBusyId(resident.id);
      await updateResidentVerification(resident.id, newStatus);
      setResidents((prev) =>
        prev.map((r) =>
          r.id === resident.id
            ? { ...r, verification_status: newStatus, is_active: newStatus !== 'suspended' }
            : r
        )
      );
      toast.success(`${resident.full_name} marked as ${newStatus}.`);
    } catch (err) {
      toast.error(err.message || 'Could not update resident.');
    } finally {
      setBusyId(null);
    }
  };

  const filtered = residents.filter((r) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      r.full_name.toLowerCase().includes(q) ||
      r.email.toLowerCase().includes(q) ||
      (r.house_number || '').toLowerCase().includes(q) ||
      (r.street || '').toLowerCase().includes(q)
    );
  });

  return (
    <div>
      <PageHeader
        title="Manage Residents"
        description="Verify registered residents or suspend unauthorized accounts."
      />
      <ErrorAlert message={error} onRetry={load} />

      <div className="card mb-5 p-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, house number, email, or street..."
            className="input-field pl-10"
          />
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading residents..." />
      ) : filtered.length === 0 ? (
        <EmptyState icon={Users} title="No residents found" description="Registered resident accounts will appear here." />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
                <tr>
                  <th className="px-4 py-3">Resident</th>
                  <th className="px-4 py-3">House / Street</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Mobile</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Registered</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {filtered.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/70">
                    <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-900">{r.full_name}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                      {[r.house_number, r.street].filter(Boolean).join(', ') || '—'}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-600">{r.email}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-600">{r.phone || '—'}</td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <VerificationBadge status={r.verification_status} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-600">{formatDate(r.created_at)}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <div className="inline-flex gap-2">
                        {r.verification_status !== 'verified' && (
                          <button
                            type="button"
                            disabled={busyId === r.id}
                            onClick={() => handleStatusChange(r, 'verified')}
                            className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" /> Verify
                          </button>
                        )}
                        {r.verification_status !== 'suspended' && (
                          <button
                            type="button"
                            disabled={busyId === r.id}
                            onClick={() => handleStatusChange(r, 'suspended')}
                            className="inline-flex items-center gap-1 rounded-md bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700 hover:bg-red-100"
                          >
                            <ShieldAlert className="h-3.5 w-3.5" /> Suspend
                          </button>
                        )}
                      </div>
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
