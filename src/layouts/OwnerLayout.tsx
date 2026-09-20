import React from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { UserAvatar } from '../components/common/UserAvatar';
import {
  Building,
  PlusCircle,
  MessageSquare,
  Home,
  User,
  LogOut,
  UtensilsCrossed,
  ArrowLeft
} from 'lucide-react';

export const OwnerLayout: React.FC = () => {
  const { user, role, logout } = useAuth();
  const { inquiries, listings } = useData();
  const location = useLocation();
  const navigate = useNavigate();

  const isMessOwner = role === 'mess_owner';
  const myInquiriesCount = inquiries.filter(
    (inq) => inq.receiver_id === user?.id && inq.status === 'new'
  ).length;

  const ownerLinks = isMessOwner
    ? [
        { label: 'Mess Dashboard', path: '/mess-owner/dashboard', icon: UtensilsCrossed },
        { label: 'Mess Profile & Menu', path: '/mess-owner/profile', icon: PlusCircle },
        { label: 'Inquiries', path: '/inquiries', icon: MessageSquare, badge: myInquiriesCount },
        { label: 'My Account', path: '/profile', icon: User },
      ]
    : [
        { label: 'PG / Flat Dashboard', path: '/owner/dashboard', icon: Building },
        { label: 'My Room Listings', path: '/owner/listings', icon: Home },
        { label: '+ Add New Room / PG', path: '/owner/listings/new', icon: PlusCircle },
        { label: 'Student Inquiries', path: '/inquiries', icon: MessageSquare, badge: myInquiriesCount },
        { label: 'Owner Profile', path: '/profile', icon: User },
      ];

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      <header className="bg-white border-b border-slate-200/80 h-16 flex items-center justify-between px-4 sm:px-6 sticky top-0 z-30 shadow-xs">
        <div className="flex items-center gap-4">
          <Link to="/home" className="flex items-center gap-2 text-slate-500 hover:text-slate-900 transition-colors">
            <ArrowLeft className="w-4 h-4" />
            <span className="text-xs font-semibold hidden sm:inline">Campus Sathi</span>
          </Link>
          <div className="h-4 w-px bg-slate-200 hidden sm:block" />
          <div className="flex items-center gap-2">
            <div
              className={`w-8 h-8 rounded-lg flex items-center justify-center text-white ${
                isMessOwner ? 'bg-amber-600' : 'bg-purple-600'
              }`}
            >
              {isMessOwner ? <UtensilsCrossed className="w-5 h-5" /> : <Building className="w-5 h-5" />}
            </div>
            <div>
              <span className="text-sm font-bold text-slate-900 leading-none block">
                {isMessOwner ? 'Mess Owner Portal' : 'PG / Landlord Portal'}
              </span>
              <span className="text-[10px] text-slate-400 font-medium">GCOEN Accommodation Cell</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <UserAvatar
              name={user?.full_name}
              avatarUrl={user?.avatar_url}
              size="xs"
            />
            <span className="text-xs font-bold text-slate-800 hidden sm:inline">{user?.full_name}</span>
          </div>
          <button
            onClick={() => {
              logout();
              navigate('/login');
            }}
            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-slate-100 rounded-lg transition-colors"
            title="Sign out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      <div className="flex-1 flex max-w-7xl w-full mx-auto p-4 sm:p-6 gap-6">
        <aside className="w-60 bg-white rounded-2xl border border-slate-200/80 p-4 shadow-sm h-fit hidden md:block shrink-0 sticky top-22">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-3 px-3">
            Owner Management
          </div>
          <nav className="space-y-1">
            {ownerLinks.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                    isActive
                      ? isMessOwner
                        ? 'bg-amber-50 text-amber-900 font-bold border border-amber-200'
                        : 'bg-purple-50 text-purple-900 font-bold border border-purple-200'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </div>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-brand-600 text-white">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </aside>

        <main className="flex-1 min-w-0">
          <div className="md:hidden flex items-center gap-1.5 overflow-x-auto pb-3 mb-2">
            {ownerLinks.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap ${
                    isActive
                      ? 'bg-brand-600 text-white font-bold'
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
