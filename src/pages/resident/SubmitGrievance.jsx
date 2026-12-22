import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ImagePlus, Send, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  fetchCategories,
  submitGrievance,
  validateAttachmentFiles,
} from '../../services/grievanceService';
import { PRIORITIES } from '../../utils/constants';
import { PageHeader } from '../../components/dashboard/StatCard';
import { ErrorAlert, LoadingSpinner } from '../../components/common/FeedbackStates';

export default function SubmitGrievance() {
  const { user, profile } = useAuth();
  const toast = useToast();

  const [categories, setCategories] = useState([]);
  const [loadingCats, setLoadingCats] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedRecord, setSubmittedRecord] = useState(null);

  const [form, setForm] = useState({
    title: '',
    description: '',
    categoryId: '',
    subcategory: '',
    location: [profile?.house_number, profile?.street].filter(Boolean).join(', '),
    priority: 'Medium',
    contactPreference: 'email',
    privacyPreference: 'public_summary',
  });
  const [files, setFiles] = useState([]);

  useEffect(() => {
    fetchCategories()
      .then((data) => {
        setCategories(data);
        if (data.length > 0) {
          setForm((prev) => ({
            ...prev,
            categoryId: prev.categoryId || data[0].id,
            subcategory: prev.subcategory || data[0].subcategories?.[0] || '',
          }));
        }
      })
      .catch((err) => setError(err.message || 'Could not load complaint categories.'))
      .finally(() => setLoadingCats(false));
  }, []);

  const selectedCategory = categories.find((c) => c.id === form.categoryId);

  const handleCategoryChange = (newCatId) => {
    const cat = categories.find((c) => c.id === newCatId);
    setForm((prev) => ({
      ...prev,
      categoryId: newCatId,
      subcategory: cat?.subcategories?.[0] || '',
    }));
  };

  const handleFileChange = (e) => {
    const selected = Array.from(e.target.files || []);
    const merged = [...files, ...selected];
    const validationError = validateAttachmentFiles(merged);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError('');
    setFiles(merged);
    e.target.value = '';
  };

  const removeFile = (index) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.title.trim().length < 5) {
      setError('Complaint title must be at least 5 characters.');
      return;
    }
    if (form.description.trim().length < 10) {
      setError('Please describe the issue in at least 10 characters.');
      return;
    }
    if (!form.categoryId) {
      setError('Please select a complaint category.');
      return;
    }

    try {
      setSubmitting(true);
      const record = await submitGrievance({
        residentId: user.id,
        title: form.title,
        description: form.description,
        categoryId: form.categoryId,
        subcategory: form.subcategory,
        location: form.location,
        priority: form.priority,
        contactPreference: form.contactPreference,
        privacyPreference: form.privacyPreference,
        files,
      });
      setSubmittedRecord(record);
      toast.success(`Grievance ${record.grievance_number} submitted successfully!`);
    } catch (err) {
      setError(err.message || 'Failed to submit grievance.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedRecord) {
    return (
      <div className="mx-auto max-w-2xl py-8">
        <div className="card p-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-civic-green">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h1 className="text-2xl font-bold text-navy-900">Grievance Submitted</h1>
          <p className="mt-2 text-sm text-slate-600">
            Your complaint has been registered with status <strong>Submitted</strong>. Save your unique tracking ID below:
          </p>
          <div className="mx-auto mt-5 max-w-xs rounded-xl border border-navy-200 bg-navy-50 px-6 py-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-navy-600">Complaint ID</p>
            <p className="mt-1 text-2xl font-bold tracking-wider text-navy-900">
              {submittedRecord.grievance_number}
            </p>
          </div>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to={`/resident/complaints/${submittedRecord.id}`} className="btn-primary">
              View Complaint Details
            </Link>
            <button
              type="button"
              onClick={() => {
                setSubmittedRecord(null);
                setFiles([]);
                setForm((prev) => ({ ...prev, title: '', description: '' }));
              }}
              className="btn-secondary"
            >
              Submit Another
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Submit Grievance"
        description="Report a community issue with supporting details and optional photographs (JPEG, PNG, or WebP, max 5 MB each)."
      />

      <ErrorAlert message={error} />

      {loadingCats ? (
        <LoadingSpinner label="Loading categories..." />
      ) : (
        <form onSubmit={handleSubmit} className="card mt-4 space-y-5 p-6">
          <div>
            <label htmlFor="title" className="label-text">Complaint Title *</label>
            <input
              id="title"
              type="text"
              required
              minLength={5}
              maxLength={160}
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g., Streetlight not working near 3rd Cross park gate"
              className="input-field"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="category" className="label-text">Category *</label>
              <select
                id="category"
                required
                value={form.categoryId}
                onChange={(e) => handleCategoryChange(e.target.value)}
                className="input-field"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="subcategory" className="label-text">Subcategory</label>
              <select
                id="subcategory"
                value={form.subcategory}
                onChange={(e) => setForm({ ...form, subcategory: e.target.value })}
                className="input-field"
              >
                <option value="">General</option>
                {(selectedCategory?.subcategories || []).map((sub) => (
                  <option key={sub} value={sub}>{sub}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="description" className="label-text">Detailed Description *</label>
            <textarea
              id="description"
              required
              minLength={10}
              rows={4}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Describe what happened, how long it has been an issue, and any safety impact..."
              className="input-field"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="location" className="label-text">Location / House No. / Street *</label>
              <input
                id="location"
                type="text"
                required
                minLength={3}
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="e.g., Opp. #18, 2nd Main, Block B"
                className="input-field"
              />
            </div>

            <div>
              <label htmlFor="priority" className="label-text">Priority Level *</label>
              <select
                id="priority"
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
                className="input-field"
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
              <p className="mt-1 text-[11px] text-slate-500">
                Use Urgent only for immediate safety hazards or complete utility outages.
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="contactPref" className="label-text">Preferred Contact Method</label>
              <select
                id="contactPref"
                value={form.contactPreference}
                onChange={(e) => setForm({ ...form, contactPreference: e.target.value })}
                className="input-field"
              >
                <option value="email">Email</option>
                <option value="phone">Mobile Phone</option>
                <option value="in_app">In-App Notifications Only</option>
              </select>
            </div>

            <div>
              <label htmlFor="privacyPref" className="label-text">Public Tracking Privacy</label>
              <select
                id="privacyPref"
                value={form.privacyPreference}
                onChange={(e) => setForm({ ...form, privacyPreference: e.target.value })}
                className="input-field"
              >
                <option value="public_summary">Show non-personal status summary</option>
                <option value="private">Minimal status only on public tracker</option>
              </select>
            </div>
          </div>

          <div>
            <label className="label-text">Supporting Photographs (Optional, up to 5)</label>
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-6 py-6 text-center transition-colors hover:border-navy-400 hover:bg-navy-50/40">
              <ImagePlus className="h-7 w-7 text-navy-600" />
              <span className="mt-2 text-sm font-medium text-slate-700">
                Click to attach images (JPEG, PNG, WebP · max 5 MB each)
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={handleFileChange}
                className="hidden"
              />
            </label>

            {files.length > 0 && (
              <ul className="mt-3 space-y-2">
                {files.map((file, idx) => (
                  <li
                    key={`${file.name}-${idx}`}
                    className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                  >
                    <span className="truncate font-medium text-slate-700">
                      {file.name} ({(file.size / 1024).toFixed(0)} KB)
                    </span>
                    <button
                      type="button"
                      onClick={() => removeFile(idx)}
                      className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      aria-label="Remove file"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">
            <Link to="/resident/dashboard" className="btn-secondary">Cancel</Link>
            <button type="submit" disabled={submitting} className="btn-primary px-6">
              <Send className="h-4 w-4" />
              {submitting ? 'Submitting...' : 'Submit Grievance'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
