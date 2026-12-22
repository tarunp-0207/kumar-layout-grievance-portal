import React, { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { fetchSystemSettings } from '../../services/grievanceService';
import { saveSystemSetting } from '../../services/adminService';
import { ASSOCIATION_FALLBACK } from '../../utils/constants';
import { PageHeader } from '../../components/dashboard/StatCard';
import { ErrorAlert, LoadingSpinner } from '../../components/common/FeedbackStates';

export default function AdminSettings() {
  const { user } = useAuth();
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const [assoc, setAssoc] = useState({
    name: ASSOCIATION_FALLBACK.name,
    short_name: ASSOCIATION_FALLBACK.short_name,
    area: ASSOCIATION_FALLBACK.area,
  });
  const [contact, setContact] = useState({
    email: ASSOCIATION_FALLBACK.email,
    phone: ASSOCIATION_FALLBACK.phone,
    office_hours: ASSOCIATION_FALLBACK.office_hours,
  });
  const [guidelinesText, setGuidelinesText] = useState('');

  useEffect(() => {
    fetchSystemSettings()
      .then((settings) => {
        if (settings.association_info) setAssoc((prev) => ({ ...prev, ...settings.association_info }));
        if (settings.contact_info) setContact((prev) => ({ ...prev, ...settings.contact_info }));
        if (settings.guidelines?.items) setGuidelinesText(settings.guidelines.items.join('\n'));
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleSaveAll = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      await Promise.all([
        saveSystemSetting('association_info', assoc, 'General association details.', user.id),
        saveSystemSetting('contact_info', contact, 'Public contact details.', user.id),
        saveSystemSetting(
          'guidelines',
          { items: guidelinesText.split('\n').map((s) => s.trim()).filter(Boolean) },
          'Complaint handling guidelines.',
          user.id
        ),
      ]);
      toast.success('System settings saved to database.');
    } catch (err) {
      toast.error(err.message || 'Failed to save settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="System Settings"
        description="Configure association details, contact information, and complaint handling guidelines."
      />
      <ErrorAlert message={error} />

      {loading ? (
        <LoadingSpinner label="Loading settings..." />
      ) : (
        <form onSubmit={handleSaveAll} className="space-y-6">
          <section className="card space-y-4 p-6">
            <h2 className="text-base font-semibold text-navy-900">Association Information</h2>
            <div>
              <label className="label-text">Full Association Name</label>
              <input value={assoc.name} onChange={(e) => setAssoc({ ...assoc, name: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="label-text">Short Name</label>
              <input value={assoc.short_name} onChange={(e) => setAssoc({ ...assoc, short_name: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="label-text">Locality / Address</label>
              <input value={assoc.area} onChange={(e) => setAssoc({ ...assoc, area: e.target.value })} className="input-field" />
            </div>
          </section>

          <section className="card space-y-4 p-6">
            <h2 className="text-base font-semibold text-navy-900">Contact Information</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label-text">Office Email</label>
                <input type="email" value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} className="input-field" />
              </div>
              <div>
                <label className="label-text">Office Phone</label>
                <input value={contact.phone} onChange={(e) => setContact({ ...contact, phone: e.target.value })} className="input-field" />
              </div>
            </div>
            <div>
              <label className="label-text">Office Hours</label>
              <input value={contact.office_hours} onChange={(e) => setContact({ ...contact, office_hours: e.target.value })} className="input-field" />
            </div>
          </section>

          <section className="card space-y-4 p-6">
            <h2 className="text-base font-semibold text-navy-900">Complaint Handling Guidelines</h2>
            <p className="text-xs text-slate-500">Enter one guideline per line.</p>
            <textarea
              rows={5}
              value={guidelinesText}
              onChange={(e) => setGuidelinesText(e.target.value)}
              className="input-field"
            />
          </section>

          <div className="flex justify-end">
            <button type="submit" disabled={saving} className="btn-primary px-6">
              <Save className="h-4 w-4" />
              {saving ? 'Saving Settings...' : 'Save Settings'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
