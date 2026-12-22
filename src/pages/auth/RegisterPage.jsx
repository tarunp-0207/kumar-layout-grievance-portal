import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Eye, EyeOff, ShieldCheck, UserPlus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ErrorAlert } from '../../components/common/FeedbackStates';

export default function RegisterPage() {
  const { signUpResident } = useAuth();
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    houseNumber: '',
    street: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    try {
      setLoading(true);
      await signUpResident(form);
      setSuccess(true);
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="flex min-h-[calc(100vh-12rem)] items-center justify-center px-4 py-12">
        <div className="card w-full max-w-md p-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-civic-green">
            <CheckCircle2 className="h-7 w-7" />
          </div>
          <h1 className="text-xl font-bold text-navy-900">Registration Submitted</h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Your resident account has been created with verification status <strong>Pending</strong>.
            Please check your email inbox to confirm your email address before signing in.
          </p>
          <Link to="/login" className="btn-primary mt-6 w-full">
            Proceed to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-[calc(100vh-12rem)] items-center justify-center px-4 py-12">
      <div className="card w-full max-w-xl p-6 sm:p-8">
        <div className="mb-6">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-civic-green">
            <ShieldCheck className="h-3.5 w-3.5" />
            Public Resident Registration
          </div>
          <h1 className="mt-3 text-2xl font-bold text-navy-900">Create Resident Account</h1>
          <p className="mt-1 text-sm text-slate-600">
            All public registrations automatically receive the <strong>Resident</strong> role and are verified by the association office.
          </p>
        </div>

        <ErrorAlert message={error} />

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="fullName" className="label-text">Full Name *</label>
              <input
                id="fullName"
                type="text"
                required
                minLength={2}
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                placeholder="Enter your full name"
                className="input-field"
              />
            </div>

            <div>
              <label htmlFor="reg-email" className="label-text">Email Address *</label>
              <input
                id="reg-email"
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="name@example.com"
                className="input-field"
              />
            </div>

            <div>
              <label htmlFor="phone" className="label-text">Mobile Number *</label>
              <input
                id="phone"
                type="tel"
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+91 98XXXXXXXX"
                className="input-field"
              />
            </div>

            <div>
              <label htmlFor="houseNumber" className="label-text">House / Flat Number *</label>
              <input
                id="houseNumber"
                type="text"
                required
                value={form.houseNumber}
                onChange={(e) => setForm({ ...form, houseNumber: e.target.value })}
                placeholder="e.g., #42 / Flat 201"
                className="input-field"
              />
            </div>

            <div>
              <label htmlFor="street" className="label-text">Street / Block *</label>
              <input
                id="street"
                type="text"
                required
                value={form.street}
                onChange={(e) => setForm({ ...form, street: e.target.value })}
                placeholder="e.g., 3rd Main, Block B"
                className="input-field"
              />
            </div>

            <div>
              <label htmlFor="reg-password" className="label-text">Password *</label>
              <div className="relative">
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Min. 8 characters"
                  className="input-field pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="confirmPassword" className="label-text">Confirm Password *</label>
              <input
                id="confirmPassword"
                type={showPassword ? 'text' : 'password'}
                required
                minLength={8}
                value={form.confirmPassword}
                onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                placeholder="Re-enter password"
                className="input-field"
              />
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full py-2.5">
            <UserPlus className="h-4 w-4" />
            {loading ? 'Creating Account...' : 'Register Resident Account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-civic-blue hover:underline">
            Sign in here
          </Link>
        </p>
      </div>
    </div>
  );
}
