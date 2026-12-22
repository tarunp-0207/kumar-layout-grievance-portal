import React, { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2, Save } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { fetchCategories, fetchSystemSettings } from '../../services/grievanceService';
import { deleteCategory, saveCategory, saveSystemSetting } from '../../services/adminService';
import { DEFAULT_SLA_HOURS } from '../../utils/constants';
import { PageHeader } from '../../components/dashboard/StatCard';
import { ErrorAlert, LoadingSpinner } from '../../components/common/FeedbackStates';
import { ConfirmDialog, Modal } from '../../components/common/Modal';

export default function CategoriesPriorities() {
  const { user } = useAuth();
  const toast = useToast();
  const [categories, setCategories] = useState([]);
  const [sla, setSla] = useState(DEFAULT_SLA_HOURS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState({ name: '', description: '', subcategories: '', is_active: true, sort_order: 0 });
  const [savingCat, setSavingCat] = useState(false);
  const [savingSla, setSavingSla] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = async () => {
    try {
      setLoading(true);
      setError('');
      const [cData, settings] = await Promise.all([
        fetchCategories({ includeInactive: true }),
        fetchSystemSettings(),
      ]);
      setCategories(cData);
      if (settings.sla_targets) setSla({ ...DEFAULT_SLA_HOURS, ...settings.sla_targets });
    } catch (err) {
      setError(err.message || 'Failed to load categories and SLA settings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditing({ name: '', description: '', subcategories: '', is_active: true, sort_order: categories.length + 1 });
    setModalOpen(true);
  };

  const openEdit = (cat) => {
    setEditing({
      id: cat.id,
      name: cat.name,
      slug: cat.slug,
      description: cat.description || '',
      subcategories: (cat.subcategories || []).join(', '),
      is_active: cat.is_active,
      sort_order: cat.sort_order || 0,
    });
    setModalOpen(true);
  };

  const handleSaveCategory = async (e) => {
    e.preventDefault();
    try {
      setSavingCat(true);
      await saveCategory(editing);
      toast.success(editing.id ? 'Category updated.' : 'Category created.');
      setModalOpen(false);
      await load();
    } catch (err) {
      toast.error(err.message || 'Could not save category.');
    } finally {
      setSavingCat(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteCategory(deleteTarget.id);
      toast.success('Category deleted.');
      setDeleteTarget(null);
      await load();
    } catch (err) {
      toast.error(err.message || 'Cannot delete a category referenced by existing grievances.');
    }
  };

  const handleSaveSla = async (e) => {
    e.preventDefault();
    try {
      setSavingSla(true);
      await saveSystemSetting(
        'sla_targets',
        {
          Urgent: Number(sla.Urgent),
          High: Number(sla.High),
          Medium: Number(sla.Medium),
          Low: Number(sla.Low),
        },
        'Internal target resolution time in hours by priority level.',
        user.id
      );
      toast.success('Priority target SLA hours saved.');
    } catch (err) {
      toast.error(err.message || 'Failed to save SLA settings.');
    } finally {
      setSavingSla(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Categories & Priorities"
        description="Manage complaint categories, subcategories, and internal target SLA resolution hours."
        actions={
          <button type="button" onClick={openCreate} className="btn-primary">
            <Plus className="h-4 w-4" /> Add Category
          </button>
        }
      />

      <ErrorAlert message={error} onRetry={load} />

      {loading ? (
        <LoadingSpinner label="Loading configuration..." />
      ) : (
        <>
          <form onSubmit={handleSaveSla} className="card p-6">
            <h2 className="text-base font-semibold text-navy-900">Configurable Priority Target Times (Hours)</h2>
            <p className="mt-1 text-xs text-slate-500">
              These values are treated as internal association targets, not guaranteed deadlines.
            </p>
            <div className="mt-4 grid gap-4 sm:grid-cols-4">
              {['Urgent', 'High', 'Medium', 'Low'].map((p) => (
                <div key={p}>
                  <label className="label-text">{p} (hours)</label>
                  <input
                    type="number"
                    min={1}
                    max={720}
                    value={sla[p]}
                    onChange={(e) => setSla({ ...sla, [p]: e.target.value })}
                    className="input-field"
                  />
                </div>
              ))}
            </div>
            <div className="mt-4 flex justify-end">
              <button type="submit" disabled={savingSla} className="btn-accent">
                <Save className="h-4 w-4" />
                {savingSla ? 'Saving...' : 'Save SLA Targets'}
              </button>
            </div>
          </form>

          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
                  <tr>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Subcategories</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {categories.map((cat) => (
                    <tr key={cat.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-900">{cat.name}</p>
                        <p className="text-xs text-slate-500">{cat.description}</p>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        {(cat.subcategories || []).join(', ') || '—'}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${cat.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                          {cat.is_active ? 'Active' : 'Hidden'}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <button type="button" onClick={() => openEdit(cat)} className="mr-3 text-navy-700 hover:text-civic-blue">
                          <Pencil className="inline h-4 w-4" />
                        </button>
                        <button type="button" onClick={() => setDeleteTarget(cat)} className="text-red-600 hover:text-red-800">
                          <Trash2 className="inline h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing.id ? 'Edit Category' : 'Add Category'}>
        <form onSubmit={handleSaveCategory} className="space-y-4">
          <div>
            <label className="label-text">Category Name *</label>
            <input
              required
              value={editing.name}
              onChange={(e) => setEditing({ ...editing, name: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Description</label>
            <textarea
              rows={2}
              value={editing.description}
              onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Subcategories (comma-separated)</label>
            <input
              value={editing.subcategories}
              onChange={(e) => setEditing({ ...editing, subcategories: e.target.value })}
              placeholder="e.g., Pothole Repair, Footpath Damage"
              className="input-field"
            />
          </div>
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={editing.is_active}
              onChange={(e) => setEditing({ ...editing, is_active: e.target.checked })}
              className="rounded border-slate-300"
            />
            Active (visible in submission form)
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={savingCat} className="btn-primary">
              {savingCat ? 'Saving...' : 'Save Category'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Category"
        message={`Delete "${deleteTarget?.name}"? Categories referenced by existing grievances cannot be deleted.`}
        confirmLabel="Delete"
        danger
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
