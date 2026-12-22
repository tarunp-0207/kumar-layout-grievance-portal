export const GRIEVANCE_STATUSES = [
  'Submitted',
  'Acknowledged',
  'Assigned',
  'In Progress',
  'Pending External Action',
  'Resolved',
  'Closed',
  'Reopened',
];

export const STAFF_ALLOWED_STATUSES = [
  'Acknowledged',
  'In Progress',
  'Pending External Action',
  'Resolved',
];

export const PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];

export const NOTICE_TYPES = [
  'Announcement',
  'Maintenance',
  'Water Supply',
  'Community Event',
  'Service Alert',
];

export const STATUS_BADGE_STYLES = {
  Submitted: 'bg-slate-100 text-slate-700 ring-slate-300/60',
  Acknowledged: 'bg-blue-50 text-blue-700 ring-blue-200',
  Assigned: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
  'In Progress': 'bg-amber-50 text-amber-800 ring-amber-200',
  'Pending External Action': 'bg-orange-50 text-orange-800 ring-orange-200',
  Resolved: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  Closed: 'bg-navy-50 text-navy-800 ring-navy-200',
  Reopened: 'bg-red-50 text-red-700 ring-red-200',
};

export const PRIORITY_BADGE_STYLES = {
  Low: 'bg-slate-100 text-slate-700',
  Medium: 'bg-blue-50 text-blue-700',
  High: 'bg-amber-50 text-amber-800',
  Urgent: 'bg-red-50 text-red-700',
};

export const VERIFICATION_BADGE_STYLES = {
  pending: 'bg-amber-50 text-amber-800 ring-amber-200',
  verified: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  suspended: 'bg-red-50 text-red-700 ring-red-200',
};

export const MAX_UPLOAD_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const MAX_ATTACHMENTS_PER_UPLOAD = 5;

export const ASSOCIATION_FALLBACK = {
  name: 'Kumar Layout (Thalaghattapura) Residents Welfare Association',
  short_name: 'Kumar Layout Association',
  area: 'Thalaghattapura, Kanakapura Road, Bengaluru – 560062',
  email: 'association@kumarlayout-sample.org',
  phone: '+91 80 0000 0000',
  office_hours: 'Monday – Saturday, 9:30 AM – 6:00 PM IST',
};

export const DEFAULT_SLA_HOURS = {
  Urgent: 24,
  High: 48,
  Medium: 120,
  Low: 168,
};
