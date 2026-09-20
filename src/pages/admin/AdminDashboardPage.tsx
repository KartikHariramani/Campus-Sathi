import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useData } from '../../contexts/DataContext';
import { supabase, isSupabaseConfigured } from '../../lib/supabase';
import { Badge } from '../../components/common/Badge';
import { ListingImage } from '../../components/common/ListingImage';
import { formatPrice, formatDate } from '../../lib/utils';
import {
  ShieldCheck,
  Users,
  Layers,
  Home,
  UtensilsCrossed,
  ShoppingBag,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Eye,
  Clock,
  ArrowRight
} from 'lucide-react';

export const AdminDashboardPage: React.FC = () => {
  const { listings, reports, approveListing, rejectListing } = useData();
  const [totalUsers, setTotalUsers] = useState<number>(0);

  useEffect(() => {
    const fetchUserCount = async () => {
      if (isSupabaseConfigured && supabase) {
        try {
          const { count, error } = await supabase
            .from('profiles')
            .select('*', { count: 'exact', head: true });
          if (!error && count !== null) {
            setTotalUsers(count);
          }
        } catch (err) {
          console.warn('Failed to fetch user count:', err);
        }
      }
    };
    fetchUserCount();
  }, []);

  const activeListings = listings.filter((l) => l.status === 'approved').length;
  const pendingListings = listings.filter((l) => l.status === 'pending');
  const marketplaceCount = listings.filter((l) => l.listing_type === 'marketplace').length;
  const roomCount = listings.filter((l) => l.listing_type === 'room').length;
  const messCount = listings.filter((l) => l.listing_type === 'mess').length;
  const pendingReports = reports.filter((r) => r.status === 'pending');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
          Admin Moderation Dashboard
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          GCOEN Student Marketplace & Campus Services Administration Center
        </p>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold">Total Users</span>
            <Users className="w-4 h-4 text-brand-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">{totalUsers}</div>
          <p className="text-[11px] text-slate-400">Verified Campus Profiles</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold">Active Listings</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-emerald-600">{activeListings}</div>
          <p className="text-[11px] text-emerald-700">Currently Live</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold">Pending Approval</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-black text-amber-600">{pendingListings.length}</div>
          <p className="text-[11px] text-amber-700">Requires Action</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold">Reports</span>
            <AlertTriangle className="w-4 h-4 text-rose-600" />
          </div>
          <div className="text-2xl font-black text-rose-600">{pendingReports.length}</div>
          <p className="text-[11px] text-rose-700">Pending Investigation</p>
        </div>
      </div>

      {/* Category Breakdown */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-blue-50/60 p-4 rounded-2xl border border-blue-100 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center">
            <ShoppingBag className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs text-blue-900 font-semibold block">Marketplace Items</span>
            <strong className="text-lg font-black text-blue-950">{marketplaceCount}</strong>
          </div>
        </div>

        <div className="bg-purple-50/60 p-4 rounded-2xl border border-purple-100 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-600 text-white flex items-center justify-center">
            <Home className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs text-purple-900 font-semibold block">Room & PG Units</span>
            <strong className="text-lg font-black text-purple-950">{roomCount}</strong>
          </div>
        </div>

        <div className="bg-amber-50/60 p-4 rounded-2xl border border-amber-100 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-600 text-white flex items-center justify-center">
            <UtensilsCrossed className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs text-amber-900 font-semibold block">Mess Plans</span>
            <strong className="text-lg font-black text-amber-950">{messCount}</strong>
          </div>
        </div>
      </div>

      {/* Pending Listings Approval Queue */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-slate-900">Pending Approval Queue</h2>
            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
              {pendingListings.length}
            </span>
          </div>
          <Link to="/admin/listings" className="text-xs font-bold text-emerald-700 hover:text-emerald-900">
            View All Listings →
          </Link>
        </div>

        {pendingListings.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-400 bg-slate-50/50 rounded-2xl border border-slate-100">
            ✨ All listings have been reviewed! No pending approvals in queue.
          </div>
        ) : (
          <div className="space-y-3">
            {pendingListings.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3.5">
                  <ListingImage
                    src={item.images[0]}
                    alt={item.title}
                    className="w-16 h-16 rounded-xl object-cover border border-slate-200 shrink-0"
                  />
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-bold text-slate-700 uppercase bg-white px-2 py-0.5 rounded border border-slate-200">
                        {item.listing_type}
                      </span>
                      <span className="text-xs text-slate-500 font-medium">By {item.owner_name}</span>
                    </div>
                    <h4 className="text-xs font-bold text-slate-900">{item.title}</h4>
                    <p className="text-xs font-bold text-emerald-700">{formatPrice(item.price)}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center">
                  <button
                    onClick={() => approveListing(item.id)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs transition-all"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Approve</span>
                  </button>
                  <button
                    onClick={() => rejectListing(item.id)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold rounded-xl transition-all"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Reject</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Reports Quick View */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-slate-900">Recent User Reports</h2>
            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-800">
              {pendingReports.length}
            </span>
          </div>
          <Link to="/admin/reports" className="text-xs font-bold text-emerald-700 hover:text-emerald-900">
            View All Reports →
          </Link>
        </div>

        {pendingReports.length === 0 ? (
          <p className="text-xs text-slate-400 py-4">No active user reports.</p>
        ) : (
          <div className="space-y-2">
            {pendingReports.slice(0, 3).map((r) => (
              <div
                key={r.id}
                className="p-3 bg-rose-50/50 rounded-xl border border-rose-100 flex items-center justify-between text-xs"
              >
                <div>
                  <span className="font-bold text-rose-950">Listing: {r.listing_title}</span>
                  <p className="text-slate-600 line-clamp-1 mt-0.5">
                    Reason: <strong className="capitalize">{r.reason.replace('_', ' ')}</strong> — {r.description}
                  </p>
                </div>
                <Link
                  to="/admin/reports"
                  className="px-3 py-1 bg-white border border-rose-200 text-rose-700 font-bold rounded-lg hover:bg-rose-50"
                >
                  Investigate
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
