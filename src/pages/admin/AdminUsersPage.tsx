import React, { useState, useEffect } from 'react';
import { UserProfile, UserRole } from '../../types';
import { Badge } from '../../components/common/Badge';
import { UserAvatar } from '../../components/common/UserAvatar';
import { EmptyState } from '../../components/common/EmptyState';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { formatDate } from '../../lib/utils';
import {
  Users,
  Search,
  ShieldCheck,
  ShieldAlert,
  Ban,
  CheckCircle2,
  Check,
  RefreshCw
} from 'lucide-react';

export const AdminUsersPage: React.FC = () => {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');

  const fetchUsers = async () => {
    setIsLoading(true);
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .order('created_at', { ascending: false });

        if (!error && data) {
          setUsers(data as UserProfile[]);
        }
      } catch (err) {
        console.warn('Error fetching profiles from database:', err);
      }
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const toggleVerify = async (userId: string) => {
    const targetUser = users.find((u) => u.id === userId);
    if (!targetUser) return;
    const nextState = !targetUser.is_verified;

    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, is_verified: nextState } : u))
    );

    if (isSupabaseConfigured && supabase) {
      await supabase.from('profiles').update({ is_verified: nextState }).eq('id', userId);
    }
  };

  const toggleBlock = async (userId: string) => {
    const targetUser = users.find((u) => u.id === userId);
    if (!targetUser) return;
    const nextState = !targetUser.is_blocked;

    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, is_blocked: nextState } : u))
    );

    if (isSupabaseConfigured && supabase) {
      await supabase.from('profiles').update({ is_blocked: nextState }).eq('id', userId);
    }
  };

  const filteredUsers = users.filter((u) => {
    if (roleFilter !== 'all' && u.role !== roleFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        u.full_name?.toLowerCase().includes(q) ||
        u.email?.toLowerCase().includes(q) ||
        u.phone?.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Users className="w-6 h-6 text-emerald-600" />
            <span>User Directory & Verification</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Manage student and vendor accounts, grant verification badges, and block policy violators
          </p>
        </div>

        {/* Search & Refresh */}
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search student or owner..."
              className="w-full pl-9 pr-3 py-2 bg-white rounded-xl border border-slate-200 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow-xs"
            />
          </div>
          <button
            onClick={fetchUsers}
            className="p-2 bg-white rounded-xl border border-slate-200 text-slate-600 hover:text-emerald-600 shadow-xs"
            title="Refresh Users"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Role Tabs */}
      <div className="flex items-center gap-2 bg-white p-1 rounded-2xl border border-slate-200/80 shadow-xs w-fit text-xs font-bold">
        {['all', 'student', 'room_owner', 'mess_owner', 'admin'].map((role) => (
          <button
            key={role}
            onClick={() => setRoleFilter(role)}
            className={`px-3.5 py-2 rounded-xl capitalize transition-all ${
              roleFilter === role
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {role.replace('_', ' ')}
          </button>
        ))}
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        {filteredUsers.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No users found"
            description="No user profiles found in database matching your filter."
            actionText="Refresh Directory"
            onAction={fetchUsers}
          />
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredUsers.map((u) => (
              <div
                key={u.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50 transition-colors"
              >
                <div className="flex items-center gap-3.5">
                  <UserAvatar
                    name={u.full_name}
                    avatarUrl={u.avatar_url}
                    size="md"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-xs sm:text-sm font-bold text-slate-900">{u.full_name}</h3>
                      {u.is_verified && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                          <Check className="w-3 h-3 mr-0.5" /> Verified
                        </span>
                      )}
                      {u.is_blocked && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800">
                          Blocked
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500">{u.email} • {u.phone || 'No phone'}</p>
                    <p className="text-[11px] font-semibold text-slate-400 capitalize">{u.college_name || u.role.replace('_', ' ')}</p>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-2 self-end sm:self-center">
                  <button
                    onClick={() => toggleVerify(u.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                      u.is_verified
                        ? 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200'
                    }`}
                  >
                    {u.is_verified ? 'Revoke Verification' : '✓ Verify Profile'}
                  </button>

                  <button
                    onClick={() => toggleBlock(u.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                      u.is_blocked
                        ? 'bg-slate-900 text-white hover:bg-slate-800'
                        : 'bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200'
                    }`}
                  >
                    {u.is_blocked ? 'Unblock Account' : 'Block User'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
