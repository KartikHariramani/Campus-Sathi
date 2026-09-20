import React from 'react';
import { Link } from 'react-router-dom';
import { useData } from '../../contexts/DataContext';
import { useAuth } from '../../contexts/AuthContext';
import { formatPrice } from '../../lib/utils';
import {
  UtensilsCrossed,
  PlusCircle,
  MessageSquare,
  Clock,
  CalendarDays,
  ShieldCheck,
  Eye,
  Star
} from 'lucide-react';

export const MessOwnerDashboardPage: React.FC = () => {
  const { listings, inquiries } = useData();
  const { user } = useAuth();

  const myMess = listings.find((l) => l.listing_type === 'mess' && l.owner_id === user?.id) || listings.find((l) => l.listing_type === 'mess');
  const myInquiries = inquiries.filter((inq) => inq.receiver_id === user?.id || inq.listing_id === myMess?.id);

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="bg-gradient-to-r from-amber-800 to-orange-900 text-white rounded-3xl p-6 sm:p-8 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-200 text-xs font-semibold mb-2">
            <ShieldCheck className="w-3.5 h-3.5" /> GCOEN Registered Mess Provider
          </div>
          <h1 className="text-2xl sm:text-3xl font-black">
            {myMess?.title || 'Mess Management Portal'}
          </h1>
          <p className="text-xs text-amber-200 mt-1">
            Update weekly meal menus, set student token prices, and respond to tiffin requests.
          </p>
        </div>

        <Link
          to="/mess-owner/profile"
          className="inline-flex items-center gap-1.5 px-5 py-3 rounded-2xl text-xs font-bold bg-white text-amber-950 hover:bg-amber-50 shadow transition-all active:scale-95 shrink-0"
        >
          <CalendarDays className="w-4 h-4 text-amber-600" />
          <span>Edit 7-Day Menu</span>
        </Link>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold">Monthly Plan</span>
            <UtensilsCrossed className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">
            {formatPrice(myMess?.price || 2400)}
          </div>
          <p className="text-[11px] text-slate-500">Unlimited 2 meals/day</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold">Daily Token</span>
            <UtensilsCrossed className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-emerald-600">
            ₹{myMess?.mess?.daily_price || 80}
          </div>
          <p className="text-[11px] text-slate-500">Single meal guest price</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold">Student Rating</span>
            <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
          </div>
          <div className="text-2xl font-black text-slate-900">
            {myMess?.average_rating || 4.9}
          </div>
          <p className="text-[11px] text-slate-500">{myMess?.reviews_count || 12} student reviews</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold">Inquiries</span>
            <MessageSquare className="w-4 h-4 text-brand-600" />
          </div>
          <div className="text-2xl font-black text-brand-600">
            {myInquiries.length}
          </div>
          <p className="text-[11px] text-slate-500">Tiffin trial requests</p>
        </div>
      </div>

      {/* Menu Quick View */}
      {myMess && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Current Weekly Menu Snapshot</h2>
            <Link to="/mess-owner/profile" className="text-xs font-bold text-amber-700 hover:text-amber-900">
              Edit Menu & Timings →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            {['monday', 'wednesday', 'sunday'].map((day) => (
              <div key={day} className="p-3 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
                <span className="font-bold text-slate-800 capitalize">{day}:</span>
                <p className="text-slate-600 line-clamp-2">
                  {(myMess.mess?.menu as any)?.[day] || 'Special Thali'}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Inquiries */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">Recent Student Tiffin Requests</h2>
          <Link to="/inquiries" className="text-xs font-bold text-amber-700 hover:text-amber-900">
            View All Inquiries →
          </Link>
        </div>

        {myInquiries.length === 0 ? (
          <p className="text-xs text-slate-400 py-4">No active student inquiries.</p>
        ) : (
          <div className="space-y-2">
            {myInquiries.slice(0, 3).map((inq) => (
              <div
                key={inq.id}
                className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between text-xs"
              >
                <div>
                  <span className="font-bold text-slate-800">{inq.sender_name}</span>
                  <p className="text-slate-500 line-clamp-1 mt-0.5">{inq.message}</p>
                </div>
                <Link
                  to="/inquiries"
                  className="px-3 py-1 bg-white border border-slate-200 text-amber-800 font-bold rounded-lg hover:bg-amber-50"
                >
                  Reply
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
