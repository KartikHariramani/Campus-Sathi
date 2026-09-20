import React from 'react';
import { Link } from 'react-router-dom';
import { useData } from '../../contexts/DataContext';
import { useAuth } from '../../contexts/AuthContext';
import { Badge } from '../../components/common/Badge';
import { ListingImage } from '../../components/common/ListingImage';
import { formatPrice } from '../../lib/utils';
import {
  Building,
  PlusCircle,
  MessageSquare,
  Eye,
  CheckCircle2,
  Clock,
  ShieldCheck,
  ArrowRight
} from 'lucide-react';

export const OwnerDashboardPage: React.FC = () => {
  const { listings, inquiries } = useData();
  const { user } = useAuth();

  const myRooms = listings.filter((l) => l.listing_type === 'room' && l.owner_id === user?.id);
  const myInquiries = inquiries.filter((inq) => inq.receiver_id === user?.id);

  const approvedCount = myRooms.filter((r) => r.status === 'approved').length;
  const pendingCount = myRooms.filter((r) => r.status === 'pending').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">Owner Portal</h1>
            <span className="text-[11px] font-bold text-purple-700 bg-purple-100 px-2 py-0.5 rounded-full">
              PG & Accommodations
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Welcome back, <span className="font-semibold text-slate-800">{user?.full_name}</span>. Manage your rental listings for GCOEN students.
          </p>
        </div>

        <Link
          to="/owner/listings/new"
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold shadow-md transition-all active:scale-95"
        >
          <PlusCircle className="w-4 h-4" />
          <span>+ Add New Room</span>
        </Link>
      </div>

      {/* Verification notice */}
      <div className="p-4 bg-gradient-to-r from-purple-500 to-indigo-600 rounded-2xl text-white shadow-md flex items-center justify-between">
        <div className="space-y-0.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-purple-100 uppercase tracking-wider">
            <ShieldCheck className="w-4 h-4 text-emerald-300" />
            Verified Campus Partner
          </div>
          <h3 className="text-sm sm:text-base font-black">Direct Student Reach in Khapri & Wardha Road</h3>
          <p className="text-xs text-purple-100 max-w-md">
            Your approved rooms appear directly on student searches with zero middleman commissions.
          </p>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
          <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center mb-2">
            <Building className="w-4 h-4" />
          </div>
          <div className="text-xl sm:text-2xl font-black text-slate-900">{myRooms.length}</div>
          <div className="text-[11px] font-semibold text-slate-500 uppercase">Total Rooms</div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
          <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-2">
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <div className="text-xl sm:text-2xl font-black text-slate-900">{approvedCount}</div>
          <div className="text-[11px] font-semibold text-slate-500 uppercase">Approved & Live</div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
          <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center mb-2">
            <Clock className="w-4 h-4" />
          </div>
          <div className="text-xl sm:text-2xl font-black text-slate-900">{pendingCount}</div>
          <div className="text-[11px] font-semibold text-slate-500 uppercase">In Review</div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
          <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center mb-2">
            <MessageSquare className="w-4 h-4" />
          </div>
          <div className="text-xl sm:text-2xl font-black text-slate-900">{myInquiries.length}</div>
          <div className="text-[11px] font-semibold text-slate-500 uppercase">Inquiries</div>
        </div>
      </div>

      {/* My Listings summary */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm sm:text-base font-bold text-slate-900">Your Accommodations</h2>
          <Link to="/owner/listings" className="text-xs font-bold text-purple-700 hover:text-purple-900">
            View All →
          </Link>
        </div>

        {myRooms.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-400">
            No rooms listed yet. Click "+ Add New Room" to publish your first PG or hostel.
          </div>
        ) : (
          <div className="space-y-3">
            {myRooms.map((r) => (
              <div
                key={r.id}
                className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50/70 border border-slate-100 gap-4"
              >
                <div className="flex items-center gap-3">
                  <ListingImage
                    src={r.images[0]}
                    alt={r.title}
                    className="w-12 h-12 rounded-xl object-cover"
                  />
                  <div>
                    <h3 className="text-xs font-bold text-slate-900 line-clamp-1">{r.title}</h3>
                    <p className="text-xs font-extrabold text-purple-700">
                      {formatPrice(r.price)} /month
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Badge variant={r.status}>{r.status.toUpperCase()}</Badge>
                  <Link
                    to={`/rooms/${r.id}`}
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-white border border-slate-200 text-purple-700 hover:bg-purple-50 text-xs font-bold rounded-xl transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>View Public Page</span>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent Student Inquiries */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">Recent Student Inquiries</h2>
          <Link to="/inquiries" className="text-xs font-bold text-purple-700 hover:text-purple-900">
            Open Inquiries Inbox →
          </Link>
        </div>

        {myInquiries.length === 0 ? (
          <div className="py-6 text-center text-xs text-slate-400">
            No inquiries received yet. When students contact you, they will appear here.
          </div>
        ) : (
          <div className="space-y-2">
            {myInquiries.slice(0, 3).map((inq) => (
              <div
                key={inq.id}
                className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between text-xs"
              >
                <div>
                  <span className="font-bold text-slate-900">{inq.sender_name}</span>
                  <p className="text-slate-500 line-clamp-1 mt-0.5">{inq.message}</p>
                </div>
                <Link
                  to="/inquiries"
                  className="px-3 py-1 bg-white border border-slate-200 text-purple-700 font-bold rounded-lg hover:bg-purple-50 flex items-center gap-1"
                >
                  <MessageSquare className="w-3 h-3" />
                  <span>Reply Message</span>
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
