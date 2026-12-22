import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { MailCheck, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ErrorAlert } from '../../components/common/FeedbackStates';

export default function ForgotPasswordPage() {
  const { sendPasswordReset } = useAuth();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError('');
      await sendPasswordReset(email);
      setSent(true);
    } catch (err) {
      setError(err.message || 'Could not send password recovery email.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-12rem)] items-center justify-center px-4 py-12">
      <div className="card w-full max-w-md p-6 sm:p-8">
        {sent ? (
          <div className="text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-civic-green">
              <MailCheck className="h-6 w-6" />
            </div>
            <h1 className="text-xl font-bold text-navy-900">Recovery Link Sent</h1>
            <p className="mt-2 text-sm text-slate-600">
              If an account exists for <strong>{email}</strong>, a password reset link has been sent. Check your inbox and follow the instructions.
            </p>
            <Link to="/login" className="btn-primary mt-6 w-full">
              Back to Login
            </Link>
          </div>
        ) : (
          <>
            <h1 className="text-2xl font-bold text-navy-900">Forgot Password</h1>
            <p className="mt-1 text-sm text-slate-600">
              Enter your registered email address to receive a password reset link.
            </p>
            <div className="mt-4">
              <ErrorAlert message={error} />
            </div>
            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <label htmlFor="reset-email" className="label-text">Email Address</label>
                <input
                  id="reset-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="input-field"
                />
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full">
                {loading ? 'Sending link...' : 'Send Recovery Email'}
              </button>
            </form>
            <Link
              to="/login"
              className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-navy-900"
            >
              <ArrowLeft className="h-4 w-4" /> Back to login
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
