import React from 'react';
import { Clock, AlertCircle, CheckCircle2 } from 'lucide-react';
import { StatusBadge } from '../common/Badges';
import { formatDateTime, isOverdue, formatDuration } from '../../utils/formatters';

export function ComplaintTimeline({ updates = [] }) {
  if (!updates.length) {
    return <p className="text-sm text-slate-500">No timeline entries recorded yet.</p>;
  }

  return (
    <ol className="relative space-y-5 border-l-2 border-slate-200 pl-6">
      {updates.map((u, idx) => (
        <li key={u.id || idx} className="relative">
          <span className="absolute -left-[31px] top-1 flex h-4 w-4 items-center justify-center rounded-full border-2 border-white bg-navy-700 ring-2 ring-navy-100" />
          <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={u.new_status} />
                {u.old_status && (
                  <span className="text-xs text-slate-500">from {u.old_status}</span>
                )}
              </div>
              <span className="text-xs text-slate-500">{formatDateTime(u.created_at)}</span>
            </div>
            {u.remarks && (
              <p className="mt-2 text-sm leading-relaxed text-slate-700">{u.remarks}</p>
            )}
            {u.author?.full_name && (
              <p className="mt-1.5 text-xs text-slate-500">
                Updated by {u.author.full_name} ({u.author.role})
              </p>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}

export function SlaIndicator({ grievance }) {
  const overdue = isOverdue(grievance);
  const resolved = ['Resolved', 'Closed'].includes(grievance.status);

  if (resolved) {
    return (
      <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
        <CheckCircle2 className="h-3.5 w-3.5" />
        Resolved in {formatDuration(grievance.created_at, grievance.resolved_at || grievance.updated_at)}
      </div>
    );
  }

  if (overdue) {
    return (
      <div className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700">
        <AlertCircle className="h-3.5 w-3.5" />
        Past Target SLA
      </div>
    );
  }

  return (
    <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700">
      <Clock className="h-3.5 w-3.5" />
      Within Target SLA
    </div>
  );
}
