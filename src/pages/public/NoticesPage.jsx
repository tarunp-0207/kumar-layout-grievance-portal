import React, { useEffect, useState } from 'react';
import { Megaphone, Calendar } from 'lucide-react';
import { fetchPublicNotices } from '../../services/grievanceService';
import { isSupabaseConfigured } from '../../services/supabase';
import { NOTICE_TYPES } from '../../utils/constants';
import { formatDate } from '../../utils/formatters';
import { EmptyState, ErrorAlert, LoadingSpinner } from '../../components/common/FeedbackStates';

export default function NoticesPage({ embedded = false }) {
  const [notices, setNotices] = useState([]);
  const [filterType, setFilterType] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      setError('');
      const data = await fetchPublicNotices();
      setNotices(data);
    } catch (err) {
      setError(err.message || 'Failed to load community notices.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filtered =
    filterType === 'All'
      ? notices
      : notices.filter((n) => n.notice_type === filterType);

  return (
    <div className={embedded ? '' : 'mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8'}>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className={embedded ? 'text-2xl font-bold text-navy-900' : 'text-3xl font-bold text-navy-900'}>
            Community Notices
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Association announcements, maintenance schedules, water supply updates, and civic alerts.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {['All', ...NOTICE_TYPES].map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setFilterType(type)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                filterType === type
                  ? 'bg-navy-800 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      <ErrorAlert message={error} onRetry={load} />

      {loading ? (
        <LoadingSpinner label="Loading notices..." />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Megaphone}
          title="No notices available"
          description="There are no published notices matching your selected filter."
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((notice) => (
            <article
              key={notice.id}
              className={`card p-6 ${notice.is_important ? 'border-l-4 border-l-red-600' : ''}`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-navy-50 px-2.5 py-0.5 text-xs font-semibold text-navy-800">
                    {notice.notice_type}
                  </span>
                  {notice.is_important && (
                    <span className="rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-semibold text-red-700">
                      Important Announcement
                    </span>
                  )}
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                  <Calendar className="h-3.5 w-3.5" />
                  {formatDate(notice.publish_date || notice.created_at)}
                </span>
              </div>
              <h2 className="mt-3 text-lg font-semibold text-navy-900">{notice.title}</h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                {notice.description}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
