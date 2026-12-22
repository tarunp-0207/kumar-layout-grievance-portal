import React, { useEffect, useState } from 'react';
import { UserCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { fetchAllGrievances } from '../../services/grievanceService';
import { assignGrievanceToStaff, fetchProfilesByRole } from '../../services/adminService';
import { PageHeader } from '../../components/dashboard/StatCard';
import { ErrorAlert, LoadingSpinner } from '../../components/common/FeedbackStates';
import { PriorityBadge, StatusBadge } from '../../components/common/Badges';

export default function AssignComplaints() {
  const { user } = useAuth();
  const toast = useToast();
  const [grievances, setGrievances] = useState([]);
  const [staffList, setStaffList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedGrievance, setSelectedGrievance] = useState('');
  const [selectedStaff, setSelectedStaff] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [remarks, setRemarks] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    try {
      setLoading(true);
      setError('');
      const [gData, sData] = await Promise.all([fetchAllGrievances(), fetchProfilesByRole('staff')]);
      const open = gData.filter((g) => !['Resolved', 'Closed'].includes(g.status));
      setGrievances(open);
      setStaffList(sData.filter((s) => s.is_active));
      if (open.length > 0 && !selectedGrievance) setSelectedGrievance(open[0].id);
    } catch (err) {
      setError(err.message || 'Failed to load assignment data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const g = grievances.find((item) => item.id === selectedGrievance);
    if (!g || !selectedStaff) {
      toast.error('Select both a complaint and a staff member.');
      return;
    }
    try {
      setSubmitting(true);
      await assignGrievanceToStaff({
        grievanceId: g.id,
        staffId: selectedStaff,
        assignedBy: user.id,
        remarks,
        targetDate,
        oldStatus: g.status,
      });
      toast.success(`Assigned ${g.grievance_number} successfully.`);
      setRemarks('');
      setTargetDate('');
      await load();
    } catch (err) {
      toast.error(err.message || 'Failed to assign complaint.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl">
      <PageHeader
        title="Assign Complaints"
        description="Delegate open grievances to active maintenance staff members with target resolution dates."
      />
      <ErrorAlert message={error} onRetry={load} />

      {loading ? (
        <LoadingSpinner label="Loading open grievances..." />
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <form onSubmit={handleSubmit} className="card space-y-4 p-6 lg:col-span-6">
            <h2 className="flex items-center gap-2 text-base font-semibold text-navy-900">
              <UserCheck className="h-5 w-5 text-civic-blue" /> New Assignment
            </h2>

            <div>
              <label htmlFor="ac-g" className="label-text">Select Complaint *</label>
              <select
                id="ac-g"
                required
                value={selectedGrievance}
                onChange={(e) => setSelectedGrievance(e.target.value)}
                className="input-field"
              >
                <option value="">Choose complaint...</option>
                {grievances.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.grievance_number} — {g.title} ({g.status})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="ac-s" className="label-text">Select Staff Member *</label>
              <select
                id="ac-s"
                required
                value={selectedStaff}
                onChange={(e) => setSelectedStaff(e.target.value)}
                className="input-field"
              >
                <option value="">Choose active staff...</option>
                {staffList.map((s) => (
                  <option key={s.id} value={s.id}>{s.full_name} ({s.email})</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="ac-date" className="label-text">Target Resolution Date</label>
              <input
                id="ac-date"
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                className="input-field"
              />
            </div>

            <div>
              <label htmlFor="ac-rem" className="label-text">Assignment Remarks</label>
              <textarea
                id="ac-rem"
                rows={3}
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Instructions or context for staff..."
                className="input-field"
              />
            </div>

            <button type="submit" disabled={submitting} className="btn-primary w-full">
              {submitting ? 'Assigning...' : 'Confirm Assignment'}
            </button>
          </form>

          <div className="card p-6 lg:col-span-6">
            <h2 className="mb-4 text-base font-semibold text-navy-900">
              Unassigned / Open Queue ({grievances.length})
            </h2>
            <div className="max-h-96 space-y-3 overflow-y-auto pr-1">
              {grievances.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setSelectedGrievance(g.id)}
                  className={`w-full rounded-lg border p-3 text-left transition-colors ${
                    selectedGrievance === g.id
                      ? 'border-civic-blue bg-blue-50/40'
                      : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-navy-800">{g.grievance_number}</span>
                    <div className="flex items-center gap-1.5">
                      <PriorityBadge priority={g.priority} />
                      <StatusBadge status={g.status} />
                    </div>
                  </div>
                  <p className="mt-1 truncate text-sm font-medium text-slate-900">{g.title}</p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Assigned: {g.assigned_staff?.full_name || 'Unassigned'}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
