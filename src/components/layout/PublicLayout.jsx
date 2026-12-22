import React, { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { Building2, Menu, X, LogIn, UserPlus, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getRoleDashboardPath } from '../../utils/formatters';
import { ASSOCIATION_FALLBACK } from '../../utils/constants';

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About Us' },
  { to: '/track', label: 'Track Complaint' },
  { to: '/notices', label: 'Notices' },
];

export default function PublicLayout() {
  const { user, profile } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-navy-800 text-white shadow-sm">
              <Building2 className="h-5 w-5" />
            </div>
            <div className="leading-tight">
              <span className="block text-sm font-bold text-navy-900 sm:text-base">
                Kumar Layout Association
              </span>
              <span className="block text-[11px] font-medium text-slate-500">
                Thalaghattapura · Grievance Portal
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Primary Navigation">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-navy-50 text-navy-900'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-navy-900'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden items-center gap-2.5 md:flex">
            {user && profile ? (
              <Link to={getRoleDashboardPath(profile.role)} className="btn-primary">
                <LayoutDashboard className="h-4 w-4" />
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn-secondary">
                  <LogIn className="h-4 w-4" />
                  Login
                </Link>
                <Link to="/register" className="btn-primary">
                  <UserPlus className="h-4 w-4" />
                  Register
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
            <div className="flex flex-col gap-1">
              {navLinks.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `rounded-lg px-3 py-2 text-sm font-medium ${
                      isActive ? 'bg-navy-50 text-navy-900' : 'text-slate-700 hover:bg-slate-100'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <div className="mt-2 flex flex-col gap-2 border-t border-slate-100 pt-3">
                {user && profile ? (
                  <Link
                    to={getRoleDashboardPath(profile.role)}
                    onClick={() => setMobileOpen(false)}
                    className="btn-primary w-full"
                  >
                    Go to Dashboard
                  </Link>
                ) : (
                  <>
                    <Link to="/login" onClick={() => setMobileOpen(false)} className="btn-secondary w-full">
                      Resident Login
                    </Link>
                    <Link to="/register" onClick={() => setMobileOpen(false)} className="btn-primary w-full">
                      Register Account
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 bg-navy-900 text-slate-300">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3 lg:px-8">
          <div>
            <div className="flex items-center gap-2.5 text-white">
              <Building2 className="h-5 w-5 text-emerald-400" />
              <span className="font-semibold">Kumar Layout Association</span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              {ASSOCIATION_FALLBACK.area}. Official digital platform for reporting, tracking, and
              resolving civic grievances transparently.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">Portal Links</h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link to="/" className="hover:text-white">Home</Link></li>
              <li><Link to="/about" className="hover:text-white">About Us</Link></li>
              <li><Link to="/track" className="hover:text-white">Track Complaint</Link></li>
              <li><Link to="/notices" className="hover:text-white">Community Notices</Link></li>
              <li><Link to="/login" className="hover:text-white">Resident / Staff / Admin Login</Link></li>
              <li><Link to="/register" className="hover:text-white">Resident Registration</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">Office Contact</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-400">
              <li>{ASSOCIATION_FALLBACK.office_hours}</li>
              <li>Email: {ASSOCIATION_FALLBACK.email}</li>
              <li>Phone: {ASSOCIATION_FALLBACK.phone}</li>
              <li className="pt-1 text-xs text-slate-500">
                Note: Response and resolution times shown in this portal are internal targets, not guaranteed deadlines.
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-navy-800 px-4 py-4 text-center text-xs text-slate-400">
          © {new Date().getFullYear()} Kumar Layout (Thalaghattapura) Association. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
