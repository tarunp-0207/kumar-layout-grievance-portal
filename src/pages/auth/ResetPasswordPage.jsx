import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { KeyRound } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { ErrorAlert } from '../../components/common/FeedbackStates';

export default function ResetPasswordPage() {
  const { updatePassword } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    try {
      setLoading(true);
      await updatePassword(password);
      toast.success('Your password has been updated. Please sign in.');
      navigate('/login');
    } catch (err) {
      setError(err.message || 'Unable to reset password. The link may have expired.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-12rem)] items-center justify-center px-4 py-12">
      <div className="card w-full max-w-md p-6 sm:p-8">
        <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-navy-800 text-white">
          <KeyRound className="h-5 w-5" />
        </div>
        <h1 className="text-2xl font-bold text-navy-900">Set New Password</h1>
        <p className="mt-1 text-sm text-slate-600">
          Choose a strong password (minimum 8 characters) for your account.
        </p>
        <div className="mt-4">
          <ErrorAlert message={error} />
        </div>
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label htmlFor="new-pw" className="label-text">New Password</label>
            <input
              id="new-pw"
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input-field"
            />
          </div>
          <div>
            <label htmlFor="confirm-pw" className="label-text">Confirm New Password</label>
            <input
              id="confirm-pw"
              type="password"
              required
              minLength={8}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="input-field"
            />
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Updating...' : 'Update Password'}
          </button>
        </form>
        <Link to="/login" className="mt-4 block text-center text-sm text-civic-blue hover:underline">
          Return to login
        </Link>
      </div>
    </div>
  );
}
