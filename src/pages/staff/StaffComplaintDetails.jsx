import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, ImagePlus, MapPin, Save, Tag, User, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  fetchGrievanceDetails,
  updateGrievanceStatus,
  validateAttachmentFiles,
} from '../../services/grievanceService';
import { STAFF_ALLOWED_STATUSES } from '../../utils/constants';
import { formatDateTime } from '../../utils/formatters';
import { PriorityBadge, StatusBadge } from '../../components/common/Badges';
import { ComplaintTimeline, SlaIndicator } from '../../components/complaints/ComplaintTimeline';
import { ErrorAlert, LoadingSpinner } from '../../components/common/FeedbackStates';

export default function StaffComplaintDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();

  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [newStatus, setNewStatus] = useState('In Progress');
  const [remarks, setRemarks] = useState('');
  const [resolutionSummary, setResolutionSummary] = useState('');
  const [isPublic, setIsPublic] = useState(true);
  const [files, setFiles] = useState([]);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await fetchGrievanceDetails(id);
      setDetails(data);
      const current = data.grievance.status;
      setNewStatus(STAFF_ALLOWED_STATUSES.includes(current) ? current : 'Acknowledged');
      setResolutionSummary(data.grievance.resolution_summary || '');
    } catch (err) {
      setError(err.message || 'Could not load complaint details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  const handleFileChange = (e) => {
    const selected = Array.from(e.target.files || []);
    const merged = [...files, ...selected];
    const err = validateAttachmentFiles(merged);
    if (err) {
      toast.error(err);
      return;
    }
    setFiles(merged);
    e.target.value = '';
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      await updateGrievanceStatus({
        grievanceId: id,
        oldStatus: details.grievance.status,
        newStatus,
        updatedBy: user.id,
        remarks,
        resolutionSummary: newStatus === 'Resolved' ? resolutionSummary : undefined,
        isPublic,
        files,
        attachmentKind: 'resolution',
      });
      toast.success(`Complaint updated to ${newStatus}.`);
      setRemarks('');
      setFiles([]);
      await load();
    } catch (err) {
      toast.error(err.message || 'Could not update complaint.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading assigned complaint..." />;
  if (error || !details) return <ErrorAlert message={error || 'Complaint not found.'} onRetry={load} />;

  const { grievance, updates, attachments } = details;

  return (
    <div className="space-y-6">
      <Link
        to="/staff/assigned"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-navy-900"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Assigned Complaints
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
                <Tag className="mt-0.5 h-4 w-4 text-navy-600" />
                <div>
                  <p className="text-xs text-slate-500">Category</p>
                  <p className="font-medium text-slate-900">{grievance.category?.name}</p>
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
                <User className="mt-0.5 h-4 w-4 text-navy-600" />
                <div>
                  <p className="text-xs text-slate-500">Resident (Assigned Work Details)</p>
                  <p className="font-medium text-slate-900">{grievance.resident?.full_name}</p>
                  <p className="text-xs text-slate-500">
                    {[grievance.resident?.house_number, grievance.resident?.street].filter(Boolean).join(', ')}
                    {grievance.resident?.phone ? ` · ${grievance.resident.phone}` : ''}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Calendar className="mt-0.5 h-4 w-4 text-navy-600" />
                <div>
                  <p className="text-xs text-slate-500">Target Resolution Date</p>
                  <p className="font-medium text-slate-900">
                    {formatDateTime(grievance.target_resolution_date)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {attachments.length > 0 && (
            <div className="card p-6">
              <h2 className="mb-4 text-base font-semibold text-navy-900">Evidence & Resolution Photos</h2>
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

          <div className="card p-6">
            <h2 className="mb-4 text-base font-semibold text-navy-900">Complaint History</h2>
            <ComplaintTimeline updates={updates} />
          </div>
        </div>

        {/* Staff Update Form */}
        <div className="lg:col-span-5">
          <form onSubmit={handleUpdate} className="card sticky top-20 space-y-4 p-6">
            <h2 className="text-base font-semibold text-navy-900">Update Work Progress</h2>
            <p className="text-xs text-slate-500">
              Changes are recorded in the permanent audit trail and notify the resident automatically.
            </p>

            <div>
              <label htmlFor="staff-status" className="label-text">Permitted Status</label>
              <select
                id="staff-status"
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
                className="input-field"
              >
                {STAFF_ALLOWED_STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="staff-remarks" className="label-text">Progress Notes / Remarks *</label>
              <textarea
                id="staff-remarks"
                required
                rows={4}
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Describe inspection findings, work completed, or pending external dependency..."
                className="input-field"
              />
            </div>

            {newStatus === 'Resolved' && (
              <div>
                <label htmlFor="res-summary" className="label-text">Resolution Summary</label>
                <textarea
                  id="res-summary"
                  rows={3}
                  value={resolutionSummary}
                  onChange={(e) => setResolutionSummary(e.target.value)}
                  placeholder="Summary visible to the resident and public tracking (non-personal)."
                  className="input-field"
                />
              </div>
            )}

            <label className="flex items-center gap-2 text-xs text-slate-700">
              <input
                type="checkbox"
                checked={isPublic}
                onChange={(e) => setIsPublic(e.target.checked)}
                className="rounded border-slate-300 text-navy-800 focus:ring-navy-500"
              />
              Visible to resident and public timeline
            </label>

            <div>
              <label className="label-text">Upload Resolution Evidence (Optional)</label>
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-xs font-medium text-slate-700 hover:bg-navy-50/40">
                <ImagePlus className="h-4 w-4 text-navy-700" />
                Attach photos (max 5 MB each)
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
              {files.length > 0 && (
                <ul className="mt-2 space-y-1.5">
                  {files.map((f, i) => (
                    <li key={`${f.name}-${i}`} className="flex items-center justify-between rounded bg-slate-100 px-2.5 py-1.5 text-xs">
                      <span className="truncate">{f.name}</span>
                      <button type="button" onClick={() => setFiles((prev) => prev.filter((_, idx) => idx !== i))}>
                        <X className="h-3.5 w-3.5 text-slate-500 hover:text-red-600" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <button type="submit" disabled={saving} className="btn-primary w-full">
              <Save className="h-4 w-4" />
              {saving ? 'Saving Update...' : 'Save Status Update'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
