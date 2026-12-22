import React, { useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { Bell, CheckCheck, ExternalLink } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../../services/notificationService';
import { formatTimeAgo } from '../../utils/formatters';
import { EmptyState, ErrorAlert, LoadingSpinner } from '../common/FeedbackStates';
import { PageHeader } from '../dashboard/StatCard';

export default function NotificationsView({ complaintBasePath }) {
  const { user } = useAuth();
  const toast = useToast();
  const outletCtx = useOutletContext();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await fetchNotifications(user.id);
      setItems(data);
    } catch (err) {
      setError(err.message || 'Failed to load notifications.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [user?.id]);

  const handleMarkRead = async (id) => {
    try {
      await markNotificationRead(id);
      setItems((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
      outletCtx?.refreshUnreadCount?.();
    } catch (err) {
      toast.error(err.message || 'Could not update notification.');
    }
  };

  const handleMarkAll = async () => {
    try {
      await markAllNotificationsRead(user.id);
      setItems((prev) => prev.map((n) => ({ ...n, is_read: true })));
      outletCtx?.refreshUnreadCount?.();
      toast.success('All notifications marked as read.');
    } catch (err) {
      toast.error(err.message || 'Could not mark notifications as read.');
    }
  };

  const unreadCount = items.filter((n) => !n.is_read).length;

  return (
    <div>
      <PageHeader
        title="Notifications"
        description="Updates on complaint submissions, assignments, status changes, and important announcements."
        actions={
          unreadCount > 0 && (
            <button type="button" onClick={handleMarkAll} className="btn-secondary">
              <CheckCheck className="h-4 w-4" />
              Mark all read ({unreadCount})
            </button>
          )
        }
      />

      <ErrorAlert message={error} onRetry={load} />

      {loading ? (
        <LoadingSpinner label="Loading notifications..." />
      ) : items.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No notifications yet"
          description="You will see real-time updates here whenever your grievances are acknowledged, assigned, or updated."
        />
      ) : (
        <div className="space-y-3">
          {items.map((n) => (
            <div
              key={n.id}
              className={`card flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:justify-between ${
                n.is_read ? 'bg-white' : 'border-l-4 border-l-civic-blue bg-blue-50/30'
              }`}
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-semibold text-navy-900">{n.title}</p>
                  {!n.is_read && (
                    <span className="rounded-full bg-civic-blue px-2 py-0.5 text-[10px] font-semibold text-white">
                      New
                    </span>
                  )}
                </div>
                <p className="mt-1 text-sm text-slate-600">{n.message}</p>
                <p className="mt-1.5 text-xs text-slate-400">{formatTimeAgo(n.created_at)}</p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {n.grievance_id && complaintBasePath && (
                  <Link
                    to={`${complaintBasePath}/${n.grievance_id}`}
                    className="btn-secondary px-3 py-1.5 text-xs"
                  >
                    View <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                )}
                {!n.is_read && (
                  <button
                    type="button"
                    onClick={() => handleMarkRead(n.id)}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Mark read
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
