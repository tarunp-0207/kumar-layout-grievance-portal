import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Droplets,
  FileText,
  Lightbulb,
  Megaphone,
  PawPrint,
  Route,
  Search,
  ShieldCheck,
  Trash2,
  Trees,
  Users,
  Wrench,
} from 'lucide-react';
import { fetchCategories, fetchPublicNotices } from '../../services/grievanceService';
import { isSupabaseConfigured } from '../../services/supabase';
import { formatDate } from '../../utils/formatters';

const CATEGORY_ICONS = {
  'roads-infrastructure': Route,
  'water-supply': Droplets,
  'drainage-sewage': Wrench,
  'garbage-collection': Trash2,
  'streetlight-electricity': Lightbulb,
  'public-park-maintenance': Trees,
  'stray-animal-concerns': PawPrint,
  'community-facilities': Building2,
  'general-issues': FileText,
};

const FALLBACK_CATEGORY_LABELS = [
  { name: 'Roads and Infrastructure', slug: 'roads-infrastructure', description: 'Potholes, footpaths, resurfacing, and signage.' },
  { name: 'Water Supply', slug: 'water-supply', description: 'Pressure issues, leaks, and water quality.' },
  { name: 'Drainage and Sewage', slug: 'drainage-sewage', description: 'Blocked drains, overflow, and waterlogging.' },
  { name: 'Garbage Collection', slug: 'garbage-collection', description: 'Missed pickup, dumping, and waste bins.' },
  { name: 'Streetlight and Electricity', slug: 'streetlight-electricity', description: 'Outages, flickering bulbs, and wiring safety.' },
  { name: 'Public Park Maintenance', slug: 'public-park-maintenance', description: 'Cleanliness, benches, and park equipment.' },
  { name: 'Stray Animal Concerns', slug: 'stray-animal-concerns', description: 'Civic safety and vaccination coordination.' },
  { name: 'Community Facilities', slug: 'community-facilities', description: 'Shared amenities, gate security, and halls.' },
  { name: 'General Issues', slug: 'general-issues', description: 'Noise concerns and miscellaneous layout requests.' },
];

const PROCESS_STEPS = [
  { step: '01', title: 'Submit Grievance', desc: 'Register your issue with category, location, priority, and optional photographs.' },
  { step: '02', title: 'Unique ID Generated', desc: 'Receive a tracking ID (KLG-2026-XXXX) and instant confirmation in your portal.' },
  { step: '03', title: 'Review & Assignment', desc: 'Association administrators review, acknowledge, and assign staff with a target SLA.' },
  { step: '04', title: 'Resolution & Feedback', desc: 'Track updates in real time, verify resolution evidence, and share feedback.' },
];

export default function HomePage() {
  const [categories, setCategories] = useState(FALLBACK_CATEGORY_LABELS);
  const [notices, setNotices] = useState([]);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    fetchCategories()
      .then((data) => { if (data.length > 0) setCategories(data); })
      .catch(() => {});
    fetchPublicNotices({ limit: 3 })
      .then(setNotices)
      .catch(() => {});
  }, []);

  return (
    <div>
      {/* Hero Section */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-20">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-navy-100 bg-navy-50 px-3 py-1 text-xs font-semibold text-navy-800">
              <ShieldCheck className="h-3.5 w-3.5 text-civic-green" />
              Official Digital Civic Portal
            </div>
            <h1 className="mt-5 text-3xl font-bold tracking-tight text-navy-900 sm:text-4xl lg:text-5xl">
              Kumar Layout (Thalaghattapura) Grievance Management System
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              A transparent, community-first platform enabling residents to report civic issues, track
              resolution progress with unique complaint IDs, and stay informed through official
              association notices.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/resident/submit" className="btn-primary px-5 py-3 text-sm">
                Submit Grievance
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/track" className="btn-secondary px-5 py-3 text-sm">
                <Search className="h-4 w-4" />
                Track Complaint
              </Link>
              <Link to="/login" className="btn-secondary px-5 py-3 text-sm">
                Resident Login
              </Link>
              <Link to="/register" className="btn-accent px-5 py-3 text-sm">
                Register
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="card border-navy-100 bg-navy-900 p-6 text-white sm:p-8">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-emerald-400">
                  <Users className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-navy-200">
                    Serving Our Neighbourhood
                  </p>
                  <h2 className="text-lg font-bold">Fast, Accountable & Private</h2>
                </div>
              </div>
              <ul className="mt-6 space-y-3.5 text-sm text-navy-100">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  Role-secured access for Residents, Staff, and Administrators with strict access controls.
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  Privacy-safe public tracking with unique <code className="rounded bg-white/10 px-1.5 py-0.5 text-xs">KLG-2026-XXXX</code> complaint IDs.
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  Private image evidence storage with secure signed viewing links.
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  Full audit timeline from submission to resolution, reopening, and feedback.
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Supported Categories */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-navy-900">
              Supported Complaint Categories
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Submit issues across 9 dedicated civic and community maintenance categories.
            </p>
          </div>
          <Link to="/resident/submit" className="text-sm font-semibold text-civic-blue hover:underline">
            Report an issue →
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => {
            const Icon = CATEGORY_ICONS[cat.slug] || FileText;
            return (
              <div key={cat.slug} className="card flex gap-4 p-5 transition-shadow hover:shadow-card-hover">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-navy-50 text-navy-800">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-navy-900">{cat.name}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">{cat.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* How It Works */}
      <section className="border-y border-slate-200 bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 text-center">
            <h2 className="text-2xl font-bold tracking-tight text-navy-900">
              How the Grievance Process Works
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Structured workflow with internal target response times for accountable resolution.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {PROCESS_STEPS.map((item) => (
              <div key={item.step} className="rounded-xl border border-slate-200 bg-slate-50/70 p-5">
                <span className="inline-flex rounded-md bg-navy-800 px-2.5 py-1 text-xs font-bold text-white">
                  Step {item.step}
                </span>
                <h3 className="mt-3 text-base font-semibold text-navy-900">{item.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Community Notices Preview */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-navy-900">
              Community Notices & Announcements
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Latest updates from the Kumar Layout Association office.
            </p>
          </div>
          <Link to="/notices" className="text-sm font-semibold text-civic-blue hover:underline">
            View all notices →
          </Link>
        </div>

        {notices.length === 0 ? (
          <div className="card flex flex-col items-center justify-center p-10 text-center">
            <Megaphone className="h-8 w-8 text-navy-400" />
            <p className="mt-3 text-sm font-medium text-slate-700">
              No published announcements at this time.
            </p>
            <Link to="/notices" className="btn-secondary mt-4">
              Visit Notices Page
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-3">
            {notices.map((notice) => (
              <article key={notice.id} className="card flex flex-col justify-between p-5">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-navy-50 px-2.5 py-0.5 text-xs font-medium text-navy-800">
                      {notice.notice_type}
                    </span>
                    {notice.is_important && (
                      <span className="rounded-full bg-red-50 px-2 py-0.5 text-xs font-semibold text-red-700">
                        Important
                      </span>
                    )}
                  </div>
                  <h3 className="mt-3 text-base font-semibold text-navy-900">{notice.title}</h3>
                  <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600">
                    {notice.description}
                  </p>
                </div>
                <p className="mt-4 text-xs text-slate-400">
                  Published: {formatDate(notice.publish_date || notice.created_at)}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
