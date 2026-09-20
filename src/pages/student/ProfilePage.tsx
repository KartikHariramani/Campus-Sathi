import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Badge } from '../../components/common/Badge';
import { UserAvatar } from '../../components/common/UserAvatar';
import {
  User,
  Phone,
  Mail,
  GraduationCap,
  ShieldCheck,
  Building,
  UtensilsCrossed,
  Save,
  LogOut,
  CheckCircle2,
  Lock
} from 'lucide-react';
import { PrimaryButton, DangerButton } from '../../components/common/Button';
import confetti from 'canvas-confetti';

export const ProfilePage: React.FC = () => {
  const { user, role, updateProfile, logout } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(user?.full_name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [collegeName, setCollegeName] = useState(
    user?.college_name || 'Government College of Engineering, Nagpur (GCOEN)'
  );
  const [avatarUrl, setAvatarUrl] = useState(user?.avatar_url || '');
  const [isSaved, setIsSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    await updateProfile({
      full_name: fullName.trim(),
      phone: phone.trim(),
      college_name: collegeName.trim(),
      avatar_url: avatarUrl.trim() || undefined,
    });
    setIsSaving(false);
    setIsSaved(true);
    confetti({ particleCount: 40, spread: 60, origin: { y: 0.7 } });
    setTimeout(() => setIsSaved(false), 2500);
  };

  const getRoleDetails = () => {
    switch (role) {
      case 'admin':
        return {
          title: 'Campus Administrator (GCOEN Cell)',
          desc: 'Highest authorization: Platform oversight, listing verification, student report moderation, and campus analytics.',
          icon: ShieldCheck,
          badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-300',
        };
      case 'room_owner':
      case 'owner' as any:
        return {
          title: 'House / PG Owner',
          desc: 'Verified landlord authorization: Manage room & flat listings, tenant inquiries, rent specifications, and property photos.',
          icon: Building,
          badgeColor: 'bg-purple-100 text-purple-800 border-purple-300',
        };
      case 'mess_owner':
        return {
          title: 'Mess / Tiffin Provider',
          desc: 'Verified food partner authorization: Publish daily & weekly menus, meal pricing, delivery areas, and student subscriptions.',
          icon: UtensilsCrossed,
          badgeColor: 'bg-amber-100 text-amber-800 border-amber-300',
        };
      case 'student':
      default:
        return {
          title: 'Verified Student Member',
          desc: 'Campus community authorization: Buy, sell, and rent academic items, message owners, inquire for mess & rooms.',
          icon: GraduationCap,
          badgeColor: 'bg-blue-100 text-blue-800 border-blue-300',
        };
    }
  };

  const roleInfo = getRoleDetails();
  const RoleIcon = roleInfo.icon;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Profile Header Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-center sm:items-start gap-6">
        <UserAvatar
          name={user?.full_name}
          avatarUrl={user?.avatar_url}
          size="xl"
          className="shadow-md"
        />

        <div className="space-y-2 text-center sm:text-left flex-1 min-w-0">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <h1 className="text-2xl font-black text-slate-900">{user?.full_name}</h1>
            {user?.is_verified && (
              <Badge variant="verified" size="sm">
                Verified Campus Member
              </Badge>
            )}
            <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase border ${roleInfo.badgeColor}`}>
              {role?.replace('_', ' ')}
            </span>
          </div>

          <p className="text-xs text-slate-500">{user?.email}</p>
          <p className="text-xs font-semibold text-slate-700">{user?.college_name}</p>
        </div>

        <DangerButton
          onClick={() => {
            logout();
            navigate('/login');
          }}
          size="sm"
          leftIcon={<LogOut className="w-4 h-4" />}
        >
          Sign Out
        </DangerButton>
      </div>

      {/* Account Security & Role Status Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-slate-100 text-slate-700">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">Account Access & Role Security</h2>
            <p className="text-xs text-slate-500">
              Your role is permanently assigned and verified by GCOEN Khapri database security policies.
            </p>
          </div>
        </div>

        <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-white border border-slate-200 text-blue-600 shadow-xs shrink-0">
              <RoleIcon className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-slate-900">{roleInfo.title}</h3>
                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-md">
                  Active
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-1 max-w-xl leading-relaxed">
                {roleInfo.desc}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Profile Edit Form */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Edit Profile Details</h2>
          {isSaved && (
            <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" /> Saved Successfully!
            </span>
          )}
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Full Name
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                className="w-full text-xs sm:text-sm rounded-xl border border-slate-300 p-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Phone Number
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98231 45678"
                required
                className="w-full text-xs sm:text-sm rounded-xl border border-slate-300 p-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              College & Department / Affiliation Info
            </label>
            <input
              type="text"
              value={collegeName}
              onChange={(e) => setCollegeName(e.target.value)}
              required
              className="w-full text-xs sm:text-sm rounded-xl border border-slate-300 p-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Avatar Image URL
            </label>
            <input
              type="url"
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
              placeholder="https://..."
              className="w-full text-xs sm:text-sm rounded-xl border border-slate-300 p-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex justify-end pt-2">
            <PrimaryButton
              type="submit"
              isLoading={isSaving}
              leftIcon={<Save className="w-4 h-4" />}
            >
              Save Profile Changes
            </PrimaryButton>
          </div>
        </form>
      </div>
    </div>
  );
};
