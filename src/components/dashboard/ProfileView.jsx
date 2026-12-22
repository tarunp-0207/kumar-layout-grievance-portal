import React, { useState } from 'react';
import { Save, ShieldCheck, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { formatDate } from '../../utils/formatters';
import { VerificationBadge } from '../common/Badges';
import { PageHeader } from './StatCard';

export default function ProfileView({ title = 'My Profile' }) {
  const { profile, updateOwnProfile } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState({
    full_name: profile?.full_name || '',
    phone: profile?.phone || '',
    house_number: profile?.house_number || '',
    street: profile?.street || '',
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      await updateOwnProfile(form);
      toast.success('Profile updated successfully.');
    } catch (err) {
      toast.error(err.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl">
      <PageHeader
        title={title}
        description="View your account status and update permitted personal contact details."
      />

      <div className="card mb-6 p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-navy-800 text-white">
              <User className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-navy-900">{profile?.full_name}</h2>
              <p className="text-sm text-slate-500">{profile?.email}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-navy-50 px-3 py-1 text-xs font-semibold capitalize text-navy-800">
              <ShieldCheck className="h-3.5 w-3.5" />
              Role: {profile?.role}
            </span>
            <VerificationBadge status={profile?.verification_status} />
          </div>
        </div>
        <p className="mt-3 text-xs text-slate-500">
          Member since {formatDate(profile?.created_at)}. Role and verification status are strictly controlled by association administrators.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="card space-y-4 p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="full_name" className="label-text">Full Name</label>
            <input
              id="full_name"
              type="text"
              required
              minLength={2}
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label htmlFor="phone" className="label-text">Mobile Number</label>
            <input
              id="phone"
              type="tel"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+91 98XXXXXXXX"
              className="input-field"
            />
          </div>
          <div>
            <label htmlFor="house_number" className="label-text">House / Flat Number</label>
            <input
              id="house_number"
              type="text"
              value={form.house_number}
              onChange={(e) => setForm({ ...form, house_number: e.target.value })}
              placeholder="e.g., #42, 2nd Cross"
              className="input-field"
            />
          </div>
          <div>
            <label htmlFor="street" className="label-text">Street / Block</label>
            <input
              id="street"
              type="text"
              value={form.street}
              onChange={(e) => setForm({ ...form, street: e.target.value })}
              placeholder="e.g., Block B"
              className="input-field"
            />
          </div>
        </div>

        <div>
          <label className="label-text">Email Address (Read-only)</label>
          <input type="email" value={profile?.email || ''} disabled className="input-field" />
        </div>

        <div className="flex justify-end pt-2">
          <button type="submit" disabled={saving} className="btn-primary">
            <Save className="h-4 w-4" />
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
