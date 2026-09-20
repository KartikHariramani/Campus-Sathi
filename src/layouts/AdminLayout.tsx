import React from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { UserAvatar } from '../components/common/UserAvatar';
import {
  ShieldCheck,
  LayoutDashboard,
  Users,
  Layers,
  AlertTriangle,
  Star,
  LogOut,
  ArrowLeft,
  CheckCircle,
  Home
} from 'lucide-react';

export const AdminLayout: React.FC = () => {
  const { user, role, logout } = useAuth();
  const { listings, reports } = useData();
  const location = useLocation();
  const navigate = useNavigate();

  const pendingListingsCount = listings.filter((l) => l.status === 'pending').length;
  const pendingReportsCount = reports.filter((r) => r.status === 'pending').length;

  const adminNavLinks = [
    { label: 'Overview', path: '/admin', icon: LayoutDashboard },
    {
      label: 'Listing Approvals',
      path: '/admin/listings',
      icon: Layers,
      badge: pendingListingsCount,
      badgeColor: 'bg-amber-500 text-white',
    },
    { label: 'User Directory', path: '/admin/users', icon: Users },
    {
      label: 'Violation Reports',
      path: '/admin/reports',
      icon: AlertTriangle,
      badge: pendingReportsCount,
      badgeColor: 'bg-rose-500 text-white',
    },
    { label: 'Reviews & Ratings', path: '/admin/reviews', icon: Star },
  ];

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      {/* Top Admin Bar */}
      <header className="bg-slate-900 text-white h-16 border-b border-slate-800 flex items-center justify-between px-4 sm:px-6 sticky top-0 z-30 shadow-md">
        <div className="flex items-center gap-4">
          <Link to="/home" className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors">
            <ArrowLeft className="w-4 h-4" />
            <span className="text-xs font-semibold hidden sm:inline">Back to Campus Sathi</span>
          </Link>
          <div className="h-4 w-px bg-slate-700 hidden sm:block" />
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <span className="text-sm font-bold tracking-tight text-white block leading-none">
                GCOEN Admin Control
              </span>
              <span className="text-[10px] text-emerald-400 font-medium">Verified Campus Cell</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 bg-slate-800 px-3 py-1.5 rounded-xl border border-slate-700 text-xs">
            <UserAvatar
              name={user?.full_name}
              avatarUrl={user?.avatar_url}
              size="xs"
            />
            <span className="font-semibold text-slate-200">{user?.full_name}</span>
          </div>

          <button
            onClick={() => {
              logout();
              navigate('/login');
            }}
            className="p-2 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-xl transition-colors"
            title="Sign out"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </header>

      <div className="flex-1 flex max-w-7xl w-full mx-auto p-4 sm:p-6 gap-6">
        {/* Sidebar Nav */}
        <aside className="w-64 bg-white rounded-2xl border border-slate-200/80 p-4 shadow-sm h-fit hidden md:block shrink-0 sticky top-22">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-3 px-3">
            Administration
          </div>
          <nav className="space-y-1">
            {adminNavLinks.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                    isActive
                      ? 'bg-emerald-50 text-emerald-800 font-bold border border-emerald-200'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-600' : 'text-slate-400'}`} />
                    <span>{item.label}</span>
                  </div>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${item.badgeColor}`}>
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="mt-8 pt-4 border-t border-slate-100 px-3">
            <p className="text-[11px] text-slate-500">
              Campus Sathi v1.0 MVP
              <br />
              Target: GCOEN Khapri
            </p>
          </div>
        </aside>

        {/* Content Outlet */}
        <main className="flex-1 min-w-0">
          {/* Mobile Admin Navigation Bar */}
          <div className="md:hidden flex items-center gap-1.5 overflow-x-auto pb-3 mb-2">
            {adminNavLinks.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap ${
                    isActive
                      ? 'bg-emerald-600 text-white font-bold'
                      : 'bg-white text-slate-700 border border-slate-200'
                  }`}
                >
                  {item.label} {item.badge ? `(${item.badge})` : ''}
                </Link>
              );
            })}
          </div>

          <Outlet />
        </main>
      </div>
    </div>
  );
};
