import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { ShieldAlert, ArrowLeft, Home, LogOut } from 'lucide-react';
import { Button, PrimaryButton, OutlineButton } from '../components/common/Button';

export const UnauthorizedPage: React.FC = () => {
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();

  const getRoleDashboard = () => {
    if (role === 'admin') return '/admin';
    if (role === 'room_owner') return '/owner/dashboard';
    if (role === 'mess_owner') return '/mess-owner/dashboard';
    return '/home';
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-3xl p-8 border border-slate-200/90 shadow-xl text-center space-y-5">
        <div className="w-18 h-18 bg-rose-50 text-rose-600 rounded-3xl flex items-center justify-center mx-auto border border-rose-100 shadow-inner">
          <ShieldAlert className="w-10 h-10" />
        </div>

        <div className="space-y-1.5">
          <span className="text-xs font-bold uppercase tracking-wider text-rose-600 bg-rose-50 px-3 py-0.5 rounded-full">
            Security Block • 403 Forbidden
          </span>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Access Denied
          </h1>
          <p className="text-xs text-slate-500 leading-relaxed max-w-sm mx-auto">
            Your authenticated account (<strong className="text-slate-800">{user?.email || 'User'}</strong>) with role{' '}
            <strong className="text-slate-800 capitalize">{role?.replace('_', ' ') || 'None'}</strong> does not have permission to access this protected area.
          </p>
        </div>

        <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 text-xs text-slate-600 text-left space-y-1">
          <div className="font-bold text-slate-800">Role-Based Security Policy:</div>
          <ul className="list-disc list-inside space-y-0.5 text-[11px] text-slate-500">
            <li>Admin sections are restricted to the verified GCOEN Admin Cell.</li>
            <li>Owner sections require an authenticated House/PG Owner account.</li>
            <li>Mess sections require an authenticated Mess Owner account.</li>
          </ul>
        </div>

        <div className="flex flex-col sm:flex-row gap-2 pt-2">
          <PrimaryButton
            fullWidth
            onClick={() => navigate(getRoleDashboard())}
            leftIcon={<Home className="w-4 h-4" />}
          >
            Go to My Dashboard
          </PrimaryButton>
          <OutlineButton
            fullWidth
            onClick={() => {
              logout();
              navigate('/login');
            }}
            leftIcon={<LogOut className="w-4 h-4" />}
          >
            Sign Out
          </OutlineButton>
        </div>
      </div>
    </div>
  );
};
