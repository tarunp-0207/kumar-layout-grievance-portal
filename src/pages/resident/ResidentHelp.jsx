import React from 'react';
import { Clock, HelpCircle, Mail, Phone, ShieldCheck } from 'lucide-react';
import { ASSOCIATION_FALLBACK } from '../../utils/constants';
import { PageHeader } from '../../components/dashboard/StatCard';

const FAQS = [
  {
    q: 'How long does it take to resolve a grievance?',
    a: 'Response targets depend on priority: Urgent (24h), High (48h), Medium (5 days), and Low (7 days). These are internal targets configured by administrators, not guaranteed deadlines.',
  },
  {
    q: 'What if a resolved complaint is not actually fixed?',
    a: 'Open the complaint details page and click "Reopen Complaint". Provide a brief explanation so the admin team and staff can address it again.',
  },
  {
    q: 'Is my personal information visible on the public tracking page?',
    a: 'No. Public tracking strictly shows non-personal status summaries and timeline events. Phone numbers, email addresses, house numbers, and private photographs are never exposed.',
  },
  {
    q: 'What photo formats can I upload?',
    a: 'JPEG, PNG, and WebP images up to 5 MB each (maximum 5 images per upload).',
  },
];

export default function ResidentHelp() {
  return (
    <div className="max-w-4xl space-y-6">
      <PageHeader
        title="Help & Support"
        description="Frequently asked questions, complaint handling guidelines, and association office contact details."
      />

      <div className="grid gap-4 md:grid-cols-3">
        <div className="card p-5">
          <Phone className="h-5 w-5 text-civic-blue" />
          <h3 className="mt-2 text-sm font-semibold text-navy-900">Office Phone</h3>
          <p className="mt-1 text-sm text-slate-600">{ASSOCIATION_FALLBACK.phone}</p>
        </div>
        <div className="card p-5">
          <Mail className="h-5 w-5 text-civic-green" />
          <h3 className="mt-2 text-sm font-semibold text-navy-900">Email Support</h3>
          <p className="mt-1 text-sm text-slate-600">{ASSOCIATION_FALLBACK.email}</p>
        </div>
        <div className="card p-5">
          <Clock className="h-5 w-5 text-navy-700" />
          <h3 className="mt-2 text-sm font-semibold text-navy-900">Office Hours</h3>
          <p className="mt-1 text-sm text-slate-600">{ASSOCIATION_FALLBACK.office_hours}</p>
        </div>
      </div>

      <div className="card p-6">
        <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-navy-900">
          <HelpCircle className="h-5 w-5 text-navy-700" />
          Frequently Asked Questions
        </h2>
        <div className="divide-y divide-slate-100">
          {FAQS.map((item) => (
            <div key={item.q} className="py-4 first:pt-0 last:pb-0">
              <h3 className="text-sm font-semibold text-slate-900">{item.q}</h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">{item.a}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="card flex items-start gap-3 border-emerald-200 bg-emerald-50/70 p-5">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-civic-green" />
        <p className="text-sm text-emerald-900">
          For urgent civic emergencies involving electrical hazards or major water pipeline bursts,
          select <strong>Urgent</strong> priority when submitting and also call the association office directly.
        </p>
      </div>
    </div>
  );
}
