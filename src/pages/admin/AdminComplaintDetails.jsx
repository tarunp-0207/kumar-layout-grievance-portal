import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, MapPin, Save, Star, Tag, User, UserCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { fetchGrievanceDetails, updateGrievanceStatus } from '../../services/grievanceService';
import { assignGrievanceToStaff, fetchProfilesByRole } from '../../services/adminService';
import { GRIEVANCE_STATUSES } from '../../utils/constants';
import { formatDateTime } from '../../utils/formatters';
import { PriorityBadge, StatusBadge } from '../../components/common/Badges';
import { ComplaintTimeline, SlaIndicator } from '../../components/complaints/ComplaintTimeline';
import { ErrorAlert, LoadingSpinner } from '../../components/common/FeedbackStates';

export default function AdminComplaintDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();

  const [details, setDetails] = useState(null);
  const [staffList, setStaffList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [status, setStatus] = useState('Submitted');
  const [remarks, setRemarks] = useState('');
  const [resolutionSummary, setResolutionSummary] = useState('');
  const [isPublic, setIsPublic] = useState(true);
  const [savingStatus, setSavingStatus] = useState(false);

  const [selectedStaff, setSelectedStaff] = useState('');
  const [assignRemarks, setAssignRemarks] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [assigning, setAssigning] = useState(false);

  const load = async () => {
    try {
      setLoading(true);
      setError('');
      const [data, staff] = await Promise.all([
        fetchGrievanceDetails(id),
        fetchProfilesByRole('staff'),
      ]);
      setDetails(data);
      setStaffList(staff.filter((s) => s.is_active));
      setStatus(data.grievance.status);
      setResolutionSummary(data.grievance.resolution_summary || '');
      setSelectedStaff(data.grievance.assigned_staff_id || '');
      if (data.grievance.target_resolution_date) {
        setTargetDate(data.grievance.target_resolution_date.slice(0, 10));
      }
    } catch (err) {
      setError(err.message || 'Failed to load complaint.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    try {
      setSavingStatus(true);
      await updateGrievanceStatus({
        grievanceId: id,
        oldStatus: details.grievance.status,
        newStatus: status,
        updatedBy: user.id,
        remarks,
        resolutionSummary,
        isPublic,
      });
      toast.success(`Status updated to ${status}.`);
      setRemarks('');
      await load();
    } catch (err) {
      toast.error(err.message || 'Failed to update status.');
    } finally {
      setSavingStatus(false);
    }
  };

  const handleAssign = async (e) => {
    e.preventDefault();
    if (!selectedStaff) {
      toast.error('Please select a staff member.');
      return;
    }
    try {
      setAssigning(true);
      await assignGrievanceToStaff({
        grievanceId: id,
        staffId: selectedStaff,
        assignedBy: user.id,
        remarks: assignRemarks,
        targetDate,
        oldStatus: details.grievance.status,
      });
      toast.success('Grievance assigned to staff.');
      setAssignRemarks('');
      await load();
    } catch (err) {
      toast.error(err.message || 'Could not assign grievance.');
    } finally {
      setAssigning(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading grievance..." />;
  if (error || !details) return <ErrorAlert message={error || 'Complaint not found.'} onRetry={load} />;

  const { grievance, updates, attachments, feedback } = details;

  return (
    <div className="space-y-6">
      <Link
        to="/admin/grievances"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-navy-900"
      >
        <ArrowLeft className="h-4 w-4" /> Back to All Grievances
      </Link>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <div className="card p-6">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold text-navy-800">{grievance.grievance_number}</span>
                  <PriorityBadge priority={grievance.priority} />
                  <SlaIndicator grievance={grievance} />
                </div>
                <h1 className="mt-2 text-xl font-bold text-navy-900">{grievance.title}</h1>
              </div>
              <StatusBadge status={grievance.status} />
            </div>

            <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-700">
              {grievance.description}
            </p>

            <div className="mt-5 grid gap-4 border-t border-slate-100 pt-4 text-sm sm:grid-cols-2">
              <div className="flex items-start gap-2">
                <User className="mt-0.5 h-4 w-4 text-navy-600" />
                <div>
                  <p className="text-xs text-slate-500">Resident</p>
                  <p className="font-medium text-slate-900">{grievance.resident?.full_name}</p>
                  <p className="text-xs text-slate-500">{grievance.resident?.email}</p>
                  {grievance.resident?.phone && (
                    <p className="text-xs text-slate-500">{grievance.resident.phone}</p>
                  )}
                </div>
              </div>
              <div className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 text-navy-600" />
                <div>
                  <p className="text-xs text-slate-500">Location</p>
                  <p className="font-medium text-slate-900">{grievance.location}</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Tag className="mt-0.5 h-4 w-4 text-navy-600" />
                <div>
                  <p className="text-xs text-slate-500">Category</p>
                  <p className="font-medium text-slate-900">{grievance.category?.name}</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Calendar className="mt-0.5 h-4 w-4 text-navy-600" />
                <div>
                  <p className="text-xs text-slate-500">Submitted / SLA Target</p>
                  <p className="font-medium text-slate-900">{formatDateTime(grievance.created_at)}</p>
                  <p className="text-xs text-slate-500">Target: {formatDateTime(grievance.target_resolution_date)}</p>
                </div>
              </div>
            </div>
          </div>

          {attachments.length > 0 && (
            <div className="card p-6">
              <h2 className="mb-4 text-base font-semibold text-navy-900">Attachments</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {attachments.map((att) => (
                  <div key={att.id} className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                    {att.signedUrl ? (
                      <a href={att.signedUrl} target="_blank" rel="noreferrer">
                        <img src={att.signedUrl} alt={att.file_name} className="h-40 w-full object-cover" />
                      </a>
                    ) : (
                      <div className="flex h-40 items-center justify-center text-xs text-slate-400">
                        Preview unavailable
                      </div>
                    )}
                    <div className="flex items-center justify-between px-3 py-2 text-xs">
                      <span className="truncate text-slate-700">{att.file_name}</span>
                      <span className="rounded bg-navy-50 px-1.5 py-0.5 capitalize text-navy-700">
                        {att.attachment_kind}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {feedback && (
            <div className="card p-6">
              <h2 className="text-base font-semibold text-navy-900">Resident Feedback</h2>
              <div className="mt-2 flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star key={s} className={`h-5 w-5 ${s <= feedback.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`} />
                ))}
              </div>
              {feedback.comments && <p className="mt-2 text-sm text-slate-600">{feedback.comments}</p>}
            </div>
          )}

          <div className="card p-6">
            <h2 className="mb-4 text-base font-semibold text-navy-900">Full Audit Timeline</h2>
            <ComplaintTimeline updates={updates} />
          </div>
        </div>

        <div className="space-y-6 lg:col-span-5">
          {/* Assign Staff */}
          <form onSubmit={handleAssign} className="card space-y-4 p-6">
            <h2 className="flex items-center gap-2 text-base font-semibold text-navy-900">
              <UserCheck className="h-5 w-5 text-civic-blue" /> Assign Staff Member
            </h2>
            <div>
              <label htmlFor="assign-staff" className="label-text">Select Active Staff</label>
              <select
                id="assign-staff"
                required
                value={selectedStaff}
                onChange={(e) => setSelectedStaff(e.target.value)}
                className="input-field"
              >
                <option value="">Choose staff member...</option>
                {staffList.map((s) => (
                  <option key={s.id} value={s.id}>{s.full_name} ({s.email})</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="assign-target" className="label-text">Target Resolution Date</label>
              <input
                id="assign-target"
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label htmlFor="assign-remarks" className="label-text">Assignment Remarks</label>
              <textarea
                id="assign-remarks"
                rows={2}
                value={assignRemarks}
                onChange={(e) => setAssignRemarks(e.target.value)}
                placeholder="Instructions for the staff member..."
                className="input-field"
              />
            </div>
            <button type="submit" disabled={assigning} className="btn-secondary w-full">
              {assigning ? 'Assigning...' : 'Confirm Assignment'}
            </button>
          </form>

          {/* Update Status */}
          <form onSubmit={handleStatusUpdate} className="card space-y-4 p-6">
            <h2 className="text-base font-semibold text-navy-900">Update Complaint Status</h2>
            <div>
              <label htmlFor="admin-status" className="label-text">Status</label>
              <select
                id="admin-status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="input-field"
              >
                {GRIEVANCE_STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="admin-remarks" className="label-text">Remarks</label>
              <textarea
                id="admin-remarks"
                rows={3}
                required
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Add status update remarks..."
                className="input-field"
              />
            </div>
            <div>
              <label htmlFor="admin-res" className="label-text">Resolution Summary (Public)</label>
              <textarea
                id="admin-res"
                rows={2}
                value={resolutionSummary}
                onChange={(e) => setResolutionSummary(e.target.value)}
                placeholder="Visible on public tracking when resolved."
                className="input-field"
              />
            </div>
            <label className="flex items-center gap-2 text-xs text-slate-700">
              <input
                type="checkbox"
                checked={isPublic}
                onChange={(e) => setIsPublic(e.target.checked)}
                className="rounded border-slate-300 text-navy-800"
              />
              Show this update publicly
            </label>
            <button type="submit" disabled={savingStatus} className="btn-primary w-full">
              <Save className="h-4 w-4" />
              {savingStatus ? 'Saving...' : 'Update Status'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
