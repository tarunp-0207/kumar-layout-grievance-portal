import React, { useEffect, useState } from 'react';
import { UserPlus, Users } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { fetchAllGrievances } from '../../services/grievanceService';
import {
  createStaffAccountSecurely,
  fetchProfilesByRole,
  updateStaffAccount,
} from '../../services/adminService';
import { EmptyState, ErrorAlert, LoadingSpinner } from '../../components/common/FeedbackStates';
import { PageHeader } from '../../components/dashboard/StatCard';
import { Modal } from '../../components/common/Modal';

export default function ManageStaff() {
  const toast = useToast();
  const [staff, setStaff] = useState([]);
  const [workload, setWorkload] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    password: '',
    role: 'staff',
  });

  const load = async () => {
    try {
      setLoading(true);
      setError('');
      const [sData, gData] = await Promise.all([fetchProfilesByRole('staff'), fetchAllGrievances()]);
      setStaff(sData);
      const counts = {};
      gData.forEach((g) => {
        if (g.assigned_staff_id && !['Resolved', 'Closed'].includes(g.status)) {
          counts[g.assigned_staff_id] = (counts[g.assigned_staff_id] || 0) + 1;
        }
      });
      setWorkload(counts);
    } catch (err) {
      setError(err.message || 'Failed to load staff members.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleToggleActive = async (member) => {
    try {
      await updateStaffAccount(member.id, { is_active: !member.is_active });
      toast.success(`${member.full_name} ${member.is_active ? 'deactivated' : 'activated'}.`);
      await load();
    } catch (err) {
      toast.error(err.message || 'Failed to update staff status.');
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      setCreating(true);
      await createStaffAccountSecurely(form);
      toast.success(`Account created securely for ${form.full_name}.`);
      setModalOpen(false);
      setForm({ full_name: '', email: '', phone: '', password: '', role: 'staff' });
      await load();
    } catch (err) {
      toast.error(
        err.message ||
          'Unable to create staff account right now. Please try again or contact your system administrator.'
      );
    } finally {
      setCreating(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Manage Staff"
        description="View staff workload, activate or deactivate access, and create authorized staff accounts."
        actions={
          <button type="button" onClick={() => setModalOpen(true)} className="btn-primary">
            <UserPlus className="h-4 w-4" />
            Create Staff Account
          </button>
        }
      />

      <ErrorAlert message={error} onRetry={load} />

      {loading ? (
        <LoadingSpinner label="Loading staff directory..." />
      ) : staff.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No staff members yet"
          description="Create a staff account using the button above to assign and track grievances."
        />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">Active Workload</th>
                  <th className="px-4 py-3">Access</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {staff.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50/70">
                    <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-900">{m.full_name}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-600">{m.email}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-slate-600">{m.phone || '—'}</td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <span className="rounded-full bg-navy-50 px-2.5 py-0.5 text-xs font-semibold text-navy-800">
                        {workload[m.id] || 0} open
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          m.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                        }`}
                      >
                        {m.is_active ? 'Active' : 'Deactivated'}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleToggleActive(m)}
                        className="text-xs font-semibold text-civic-blue hover:underline"
                      >
                        {m.is_active ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create Staff Account">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label htmlFor="ms-name" className="label-text">Full Name *</label>
            <input
              id="ms-name"
              required
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label htmlFor="ms-email" className="label-text">Email *</label>
            <input
              id="ms-email"
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label htmlFor="ms-phone" className="label-text">Phone</label>
            <input
              id="ms-phone"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label htmlFor="ms-pw" className="label-text">Temporary Password *</label>
            <input
              id="ms-pw"
              type="password"
              required
              minLength={8}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label htmlFor="ms-role" className="label-text">Role</label>
            <select
              id="ms-role"
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              className="input-field"
            >
              <option value="staff">Staff</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={creating} className="btn-primary">
              {creating ? 'Creating...' : 'Create Account'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
