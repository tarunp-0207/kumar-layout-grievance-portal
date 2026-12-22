import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Bell, Building2, LogOut, Menu, X, ChevronRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { fetchUnreadCount, subscribeToNotifications } from '../../services/notificationService';

export default function DashboardLayout({ roleLabel, navItems, notificationPath }) {
  const { user, profile, signOut, isSupabaseConfigured } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!user?.id || !isSupabaseConfigured) return undefined;

    let active = true;
    fetchUnreadCount(user.id).then((count) => {
      if (active) setUnreadCount(count);
    });

    const unsubscribe = subscribeToNotifications(user.id, (newNotif) => {
      setUnreadCount((c) => c + 1);
      toast.info(newNotif.title);
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [user?.id, isSupabaseConfigured]);

  const handleLogout = async () => {
    await signOut();
    toast.success('You have been logged out securely.');
    navigate('/login');
  };

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center gap-3 border-b border-navy-800 px-5">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-emerald-400">
            <Building2 className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <span className="block text-sm font-bold text-white">Kumar Layout</span>
            <span className="block text-[11px] font-medium text-navy-200">{roleLabel}</span>
          </div>
        </Link>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label={`${roleLabel} Navigation`}>
        {navItems.map((item) => {
          const Icon = item.icon;
          const showBadge = item.to === notificationPath && unreadCount > 0;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={Boolean(item.end)}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `group flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-civic-blue text-white shadow-sm'
                    : 'text-navy-100 hover:bg-navy-800 hover:text-white'
                }`
              }
            >
              <span className="flex items-center gap-3">
                <Icon className="h-4 w-4 shrink-0 opacity-90" />
                <span>{item.label}</span>
              </span>
              {showBadge ? (
                <span className="inline-flex min-w-[20px] items-center justify-center rounded-full bg-emerald-500 px-1.5 py-0.5 text-[11px] font-bold text-white">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              ) : (
                <ChevronRight className="h-3.5 w-3.5 opacity-0 transition-opacity group-hover:opacity-60" />
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-navy-800 p-3">
        <div className="mb-2 rounded-lg bg-navy-800/80 px-3 py-2.5">
          <p className="truncate text-sm font-semibold text-white">{profile?.full_name || 'User'}</p>
          <p className="truncate text-xs text-navy-200">{profile?.email}</p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-red-200 transition-colors hover:bg-red-900/40 hover:text-white"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 bg-navy-900 lg:fixed lg:inset-y-0 lg:flex lg:flex-col">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/60"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative flex w-64 max-w-[80vw] flex-col bg-navy-900 shadow-xl">
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="absolute right-3 top-4 rounded-lg p-1.5 text-navy-200 hover:bg-navy-800 hover:text-white"
              aria-label="Close sidebar"
            >
              <X className="h-5 w-5" />
            </button>
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Open sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Kumar Layout Association
              </p>
              <p className="text-sm font-semibold text-navy-900">{roleLabel}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to={notificationPath}
              className="relative rounded-lg border border-slate-200 bg-white p-2 text-slate-600 transition-colors hover:bg-slate-50 hover:text-navy-900"
              aria-label="Notifications"
            >
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-emerald-600 px-1 text-[10px] font-bold text-white">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </Link>
            <div className="hidden text-right sm:block">
              <p className="text-sm font-medium text-slate-900">{profile?.full_name}</p>
              <p className="text-xs capitalize text-slate-500">{profile?.role}</p>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet context={{ refreshUnreadCount: () => user?.id && fetchUnreadCount(user.id).then(setUnreadCount) }} />
        </main>
      </div>
    </div>
  );
}
