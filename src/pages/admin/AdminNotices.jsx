import React, { useEffect, useState } from 'react';
import { Bell, Megaphone, Pencil, Plus, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  broadcastNotice,
  deleteNotice,
  fetchAllNoticesAdmin,
  saveNotice,
} from '../../services/adminService';
import { NOTICE_TYPES } from '../../utils/constants';
import { formatDate } from '../../utils/formatters';
import { EmptyState, ErrorAlert, LoadingSpinner } from '../../components/common/FeedbackStates';
import { PageHeader } from '../../components/dashboard/StatCard';
import { ConfirmDialog, Modal } from '../../components/common/Modal';

export default function AdminNotices() {
  const { user } = useAuth();
  const toast = useToast();
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState({
    title: '',
    description: '',
    notice_type: 'Announcement',
    is_important: false,
    is_published: true,
    publish_date: new Date().toISOString().slice(0, 10),
  });

  const load = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await fetchAllNoticesAdmin();
      setNotices(data);
    } catch (err) {
      setError(err.message || 'Failed to load notices.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setForm({
      title: '',
      description: '',
      notice_type: 'Announcement',
      is_important: false,
      is_published: true,
      publish_date: new Date().toISOString().slice(0, 10),
    });
    setModalOpen(true);
  };

  const openEdit = (n) => {
    setForm({
      id: n.id,
      title: n.title,
      description: n.description,
      notice_type: n.notice_type,
      is_important: n.is_important,
      is_published: n.is_published,
      publish_date: n.publish_date || new Date().toISOString().slice(0, 10),
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      await saveNotice(form, user.id);
      toast.success(form.id ? 'Notice updated.' : 'Notice created.');
      setModalOpen(false);
      await load();
    } catch (err) {
      toast.error(err.message || 'Failed to save notice.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteNotice(deleteTarget.id);
      toast.success('Notice deleted.');
      setDeleteTarget(null);
      await load();
    } catch (err) {
      toast.error(err.message || 'Failed to delete notice.');
    }
  };

  const handleBroadcast = async (notice) => {
    try {
      const count = await broadcastNotice(notice.id);
      toast.success(`Announcement notification sent to ${count} active users.`);
    } catch (err) {
      toast.error(err.message || 'Failed to broadcast notification.');
    }
  };

  return (
    <div>
      <PageHeader
        title="Community Notices"
        description="Create, edit, publish, and broadcast official association announcements."
        actions={
          <button type="button" onClick={openCreate} className="btn-primary">
            <Plus className="h-4 w-4" /> New Notice
          </button>
        }
      />

      <ErrorAlert message={error} onRetry={load} />

      {loading ? (
        <LoadingSpinner label="Loading notices..." />
      ) : notices.length === 0 ? (
        <EmptyState icon={Megaphone} title="No notices created yet" description="Publish announcements to keep residents informed." />
      ) : (
        <div className="space-y-4">
          {notices.map((n) => (
            <div key={n.id} className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-navy-50 px-2.5 py-0.5 text-xs font-semibold text-navy-800">
                    {n.notice_type}
                  </span>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${n.is_published ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                    {n.is_published ? 'Published' : 'Draft'}
                  </span>
                  {n.is_important && (
                    <span className="rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-semibold text-red-700">
                      Important
                    </span>
                  )}
                  <span className="text-xs text-slate-400">{formatDate(n.publish_date)}</span>
                </div>
                <h3 className="mt-2 text-base font-semibold text-navy-900">{n.title}</h3>
                <p className="mt-1 text-sm text-slate-600">{n.description}</p>
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-2">
                {n.is_published && (
                  <button
                    type="button"
                    onClick={() => handleBroadcast(n)}
                    className="btn-secondary px-2.5 py-1.5 text-xs"
                    title="Send in-app notification to all active users"
                  >
                    <Bell className="h-3.5 w-3.5" /> Broadcast
                  </button>
                )}
                <button type="button" onClick={() => openEdit(n)} className="rounded-lg border border-slate-200 p-2 text-navy-700 hover:bg-slate-50">
                  <Pencil className="h-4 w-4" />
                </button>
                <button type="button" onClick={() => setDeleteTarget(n)} className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={form.id ? 'Edit Notice' : 'Create Notice'}>
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="label-text">Title *</label>
            <input
              required
              minLength={4}
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="input-field"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Type</label>
              <select
                value={form.notice_type}
                onChange={(e) => setForm({ ...form, notice_type: e.target.value })}
                className="input-field"
              >
                {NOTICE_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="label-text">Publish Date</label>
              <input
                type="date"
                value={form.publish_date}
                onChange={(e) => setForm({ ...form, publish_date: e.target.value })}
                className="input-field"
              />
            </div>
          </div>
          <div>
            <label className="label-text">Description *</label>
            <textarea
              required
              minLength={10}
              rows={4}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="input-field"
            />
          </div>
          <div className="flex flex-wrap gap-5">
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={form.is_published}
                onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
                className="rounded border-slate-300"
              />
              Published
            </label>
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={form.is_important}
                onChange={(e) => setForm({ ...form, is_important: e.target.checked })}
                className="rounded border-slate-300"
              />
              Mark as Important
            </label>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Saving...' : 'Save Notice'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Notice"
        message={`Are you sure you want to delete "${deleteTarget?.title}"?`}
        confirmLabel="Delete"
        danger
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
