import React from 'react';
import { Link } from 'react-router-dom';
import { Building2, CheckCircle2, Shield, Target, Users } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-navy-50 px-3 py-1 text-xs font-semibold text-navy-800">
          <Building2 className="h-3.5 w-3.5" />
          Residents Welfare Association
        </span>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-navy-900">
          About Kumar Layout Association Grievance Management System
        </h1>
        <p className="mt-3 text-base leading-relaxed text-slate-600">
          Kumar Layout (Thalaghattapura) Residents Welfare Association serves families across the layout
          near Kanakapura Road, Bengaluru. This digital portal modernizes how civic grievances are
          reported, prioritized, assigned, tracked, and resolved.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <section className="card p-6">
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-navy-50 text-navy-800">
            <Target className="h-5 w-5" />
          </div>
          <h2 className="text-lg font-semibold text-navy-900">Project Objectives</h2>
          <ul className="mt-3 space-y-2.5 text-sm text-slate-600">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-civic-green" />
              Replace fragmented phone/chat complaints with structured, traceable grievance records.
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-civic-green" />
              Enable real-time status tracking with unique KLG complaint IDs and audit trails.
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-civic-green" />
              Empower association administrators with SLA visibility, staff workload tracking, and analytics.
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-civic-green" />
              Enforce strong privacy and role-based security for every resident account.
            </li>
          </ul>
        </section>

        <section className="card p-6">
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-civic-green">
            <Users className="h-5 w-5" />
          </div>
          <h2 className="text-lg font-semibold text-navy-900">Community Benefits</h2>
          <ul className="mt-3 space-y-2.5 text-sm text-slate-600">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-civic-blue" />
              Clear visibility into every step from submission to resolution or reopening.
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-civic-blue" />
              Faster coordination between residents, maintenance staff, and association committees.
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-civic-blue" />
              Centralized community notices for water schedules, maintenance, and civic events.
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-civic-blue" />
              Resident feedback collection to continuously improve neighbourhood services.
            </li>
          </ul>
        </section>
      </div>

      <section className="card mt-6 p-6">
        <div className="flex items-start gap-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-civic-blue">
            <Shield className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-navy-900">How Residents Can Participate</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Create a Resident account using your house number and street/block. Submit grievances with
              clear descriptions and photographs when applicable. Once resolved, review the resolution
              notes, provide a rating, or reopen the ticket if the issue persists. Every resident report
              helps make Kumar Layout safer, cleaner, and better maintained.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link to="/register" className="btn-primary">Register as Resident</Link>
              <Link to="/track" className="btn-secondary">Track an Existing Complaint</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
