import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, MapPin, RotateCcw, Star, Tag } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  fetchGrievanceDetails,
  reopenGrievance,
  submitFeedback,
} from '../../services/grievanceService';
import { formatDateTime } from '../../utils/formatters';
import { PriorityBadge, StatusBadge } from '../../components/common/Badges';
import { ComplaintTimeline, SlaIndicator } from '../../components/complaints/ComplaintTimeline';
import { ErrorAlert, LoadingSpinner } from '../../components/common/FeedbackStates';
import { Modal } from '../../components/common/Modal';

export default function ResidentComplaintDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();

  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [reopenOpen, setReopenOpen] = useState(false);
  const [reopenReason, setReopenReason] = useState('');
  const [reopening, setReopening] = useState(false);

  const [rating, setRating] = useState(5);
  const [comments, setComments] = useState('');
  const [savingFeedback, setSavingFeedback] = useState(false);

  const load = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await fetchGrievanceDetails(id);
      setDetails(data);
    } catch (err) {
      setError(err.message || 'Unable to load complaint details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  const handleReopen = async (e) => {
    e.preventDefault();
    if (reopenReason.trim().length < 10) {
      toast.error('Please provide a clear reason (at least 10 characters).');
      return;
    }
    try {
      setReopening(true);
      await reopenGrievance(id, reopenReason);
      toast.success('Complaint reopened and administrators notified.');
      setReopenOpen(false);
      setReopenReason('');
      await load();
    } catch (err) {
      toast.error(err.message || 'Could not reopen complaint.');
    } finally {
      setReopening(false);
    }
  };

  const handleFeedback = async (e) => {
    e.preventDefault();
    try {
      setSavingFeedback(true);
      await submitFeedback({
        grievanceId: id,
        residentId: user.id,
        rating,
        comments,
      });
      toast.success('Thank you for your feedback!');
      await load();
    } catch (err) {
      toast.error(err.message || 'Could not submit feedback.');
    } finally {
      setSavingFeedback(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading complaint details..." />;
  if (error || !details) return <ErrorAlert message={error || 'Complaint not found.'} onRetry={load} />;

  const { grievance, updates, attachments, feedback } = details;
  const canReopen = grievance.status === 'Resolved';
  const canFeedback = ['Resolved', 'Closed'].includes(grievance.status) && !feedback;

  return (
    <div className="space-y-6">
      <Link
        to="/resident/complaints"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-navy-900"
      >
        <ArrowLeft className="h-4 w-4" /> Back to My Grievances
      </Link>

      <div className="card p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-bold text-navy-800">{grievance.grievance_number}</span>
              <PriorityBadge priority={grievance.priority} />
              <SlaIndicator grievance={grievance} />
            </div>
            <h1 className="mt-2 text-xl font-bold text-navy-900 sm:text-2xl">{grievance.title}</h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={grievance.status} />
            {canReopen && (
              <button type="button" onClick={() => setReopenOpen(true)} className="btn-secondary text-xs">
                <RotateCcw className="h-3.5 w-3.5" /> Reopen Complaint
              </button>
            )}
          </div>
        </div>

        <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-700">
          {grievance.description}
        </p>

        <div className="mt-5 grid gap-4 border-t border-slate-100 pt-4 text-sm sm:grid-cols-3">
          <div className="flex items-start gap-2">
            <Tag className="mt-0.5 h-4 w-4 text-navy-600" />
            <div>
              <p className="text-xs text-slate-500">Category</p>
              <p className="font-medium text-slate-900">
                {grievance.category?.name}
                {grievance.subcategory ? ` / ${grievance.subcategory}` : ''}
              </p>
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
            <Calendar className="mt-0.5 h-4 w-4 text-navy-600" />
            <div>
              <p className="text-xs text-slate-500">Submitted / Target SLA</p>
              <p className="font-medium text-slate-900">{formatDateTime(grievance.created_at)}</p>
              {grievance.target_resolution_date && (
                <p className="text-xs text-slate-500">
                  Target: {formatDateTime(grievance.target_resolution_date)}
                </p>
              )}
            </div>
          </div>
        </div>

        {grievance.resolution_summary && (
          <div className="mt-5 rounded-lg border border-emerald-200 bg-emerald-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-800">
              Resolution Notes
            </p>
            <p className="mt-1 text-sm text-emerald-900">{grievance.resolution_summary}</p>
          </div>
        )}
      </div>

      {/* Attachments */}
      {attachments.length > 0 && (
        <div className="card p-6">
          <h2 className="mb-4 text-base font-semibold text-navy-900">Photographs & Evidence</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {attachments.map((att) => (
              <div key={att.id} className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                {att.signedUrl ? (
                  <a href={att.signedUrl} target="_blank" rel="noreferrer">
                    <img
                      src={att.signedUrl}
                      alt={att.file_name}
                      className="h-44 w-full object-cover transition-transform hover:scale-105"
                    />
                  </a>
                ) : (
                  <div className="flex h-44 items-center justify-center text-xs text-slate-400">
                    Preview unavailable
                  </div>
                )}
                <div className="flex items-center justify-between px-3 py-2 text-xs">
                  <span className="truncate font-medium text-slate-700">{att.file_name}</span>
                  <span className="rounded bg-navy-50 px-1.5 py-0.5 capitalize text-navy-700">
                    {att.attachment_kind}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Timeline */}
      <div className="card p-6">
        <h2 className="mb-4 text-base font-semibold text-navy-900">Progress Timeline</h2>
        <ComplaintTimeline updates={updates.filter((u) => u.is_public)} />
      </div>

      {/* Feedback */}
      {feedback ? (
        <div className="card p-6">
          <h2 className="text-base font-semibold text-navy-900">Your Feedback</h2>
          <div className="mt-2 flex items-center gap-1 text-amber-500">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={`h-5 w-5 ${star <= feedback.rating ? 'fill-amber-400' : 'text-slate-300'}`}
              />
            ))}
          </div>
          {feedback.comments && <p className="mt-2 text-sm text-slate-600">{feedback.comments}</p>}
        </div>
      ) : canFeedback ? (
        <form onSubmit={handleFeedback} className="card space-y-4 p-6">
          <h2 className="text-base font-semibold text-navy-900">Rate the Resolution</h2>
          <div className="flex items-center gap-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                className="rounded p-1 hover:bg-amber-50"
                aria-label={`Rate ${star} stars`}
              >
                <Star
                  className={`h-7 w-7 ${star <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`}
                />
              </button>
            ))}
          </div>
          <textarea
            rows={3}
            value={comments}
            onChange={(e) => setComments(e.target.value)}
            placeholder="Share optional comments about how this grievance was handled..."
            className="input-field"
          />
          <button type="submit" disabled={savingFeedback} className="btn-accent">
            {savingFeedback ? 'Submitting...' : 'Submit Feedback'}
          </button>
        </form>
      ) : null}

      <Modal open={reopenOpen} onClose={() => setReopenOpen(false)} title="Reopen Resolved Complaint">
        <form onSubmit={handleReopen} className="space-y-4">
          <p className="text-sm text-slate-600">
            Please explain why the issue remains unresolved. Administrators and assigned staff will be notified immediately.
          </p>
          <textarea
            rows={4}
            required
            minLength={10}
            value={reopenReason}
            onChange={(e) => setReopenReason(e.target.value)}
            placeholder="Describe what still needs attention..."
            className="input-field"
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setReopenOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={reopening} className="btn-danger">
              {reopening ? 'Reopening...' : 'Confirm Reopen'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
