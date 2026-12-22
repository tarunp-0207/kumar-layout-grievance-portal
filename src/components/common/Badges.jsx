import React from 'react';
import { STATUS_BADGE_STYLES, PRIORITY_BADGE_STYLES, VERIFICATION_BADGE_STYLES } from '../../utils/constants';

export function StatusBadge({ status }) {
  const style = STATUS_BADGE_STYLES[status] || 'bg-slate-100 text-slate-700 ring-slate-200';
  return (
    <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${style}`}>
      {status}
    </span>
  );
}

export function PriorityBadge({ priority }) {
  const style = PRIORITY_BADGE_STYLES[priority] || 'bg-slate-100 text-slate-700';
  return (
    <span className={`inline-flex items-center whitespace-nowrap rounded-md px-2 py-0.5 text-xs font-medium ${style}`}>
      {priority}
    </span>
  );
}

export function VerificationBadge({ status }) {
  const style = VERIFICATION_BADGE_STYLES[status] || 'bg-slate-100 text-slate-700 ring-slate-200';
  const label = status ? status.charAt(0).toUpperCase() + status.slice(1) : 'Unknown';
  return (
    <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${style}`}>
      {label}
    </span>
  );
}
