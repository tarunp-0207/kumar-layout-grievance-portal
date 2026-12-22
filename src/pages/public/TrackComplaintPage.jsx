import React, { useState } from 'react';
import { Search, ShieldCheck, Calendar, Tag, Clock } from 'lucide-react';
import { trackGrievancePublic } from '../../services/grievanceService';
import { StatusBadge } from '../../components/common/Badges';
import { ComplaintTimeline } from '../../components/complaints/ComplaintTimeline';
import { ErrorAlert } from '../../components/common/FeedbackStates';
import { formatDateTime } from '../../utils/formatters';

export default function TrackComplaintPage() {
  const [complaintId, setComplaintId] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (e) => {
    e.preventDefault();
    const cleaned = complaintId.trim().toUpperCase();
    if (!cleaned) return;
    try {
      setLoading(true);
      setError('');
      setSearched(true);
      const data = await trackGrievancePublic(cleaned);
      setResult(data);
    } catch (err) {
      setError(err.message || 'Unable to track complaint right now.');
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-civic-green">
          <ShieldCheck className="h-3.5 w-3.5" />
          Privacy-Safe Public Tracking
        </span>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-navy-900">
          Track Your Complaint
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Enter your unique Grievance ID (for example, <code className="rounded bg-slate-200 px-1.5 py-0.5 text-xs">KLG-2026-0001</code>) to check live status.
        </p>
      </div>

      <form onSubmit={handleSearch} className="card mb-6 flex flex-col gap-3 p-4 sm:flex-row sm:p-5">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={complaintId}
            onChange={(e) => setComplaintId(e.target.value)}
            placeholder="Enter Grievance ID (e.g., KLG-2026-0001)"
            className="input-field pl-10 uppercase"
            required
          />
        </div>
        <button type="submit" disabled={loading} className="btn-primary shrink-0 px-6">
          {loading ? 'Searching...' : 'Track Status'}
        </button>
      </form>

      <ErrorAlert message={error} />

      {searched && !loading && !result && !error && (
        <div className="card p-8 text-center">
          <p className="text-sm font-semibold text-slate-800">No complaint found with that ID.</p>
          <p className="mt-1 text-xs text-slate-500">
            Double-check the grievance number format (KLG-YYYY-XXXX) and try again.
          </p>
        </div>
      )}

      {result && (
        <div className="space-y-6">
          <div className="card p-6">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Complaint ID
                </p>
                <h2 className="mt-1 text-xl font-bold text-navy-900">{result.grievance_number}</h2>
              </div>
              <StatusBadge status={result.status} />
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <div className="flex items-start gap-2.5">
                <Tag className="mt-0.5 h-4 w-4 text-navy-600" />
                <div>
                  <p className="text-xs text-slate-500">Category</p>
                  <p className="text-sm font-medium text-slate-900">{result.category}</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Calendar className="mt-0.5 h-4 w-4 text-navy-600" />
                <div>
                  <p className="text-xs text-slate-500">Submitted On</p>
                  <p className="text-sm font-medium text-slate-900">{formatDateTime(result.submitted_at)}</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 text-navy-600" />
                <div>
                  <p className="text-xs text-slate-500">Last Updated</p>
                  <p className="text-sm font-medium text-slate-900">{formatDateTime(result.last_updated_at)}</p>
                </div>
              </div>
            </div>

            {result.resolution_summary && (
              <div className="mt-5 rounded-lg border border-emerald-200 bg-emerald-50 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-emerald-800">
                  Resolution Summary
                </p>
                <p className="mt-1 text-sm text-emerald-900">{result.resolution_summary}</p>
              </div>
            )}
          </div>

          <div className="card p-6">
            <h3 className="mb-4 text-base font-semibold text-navy-900">Public Progress Timeline</h3>
            <ComplaintTimeline updates={result.timeline || []} />
          </div>

          <p className="text-center text-xs text-slate-500">
            For resident privacy, personal contact details, addresses, and private photographs are never displayed on the public tracking page.
          </p>
        </div>
      )}
    </div>
  );
}
