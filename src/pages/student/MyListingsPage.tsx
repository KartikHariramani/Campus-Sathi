import React from 'react';
import { Link } from 'react-router-dom';
import { useData } from '../../contexts/DataContext';
import { useAuth } from '../../contexts/AuthContext';
import { Badge } from '../../components/common/Badge';
import { EmptyState } from '../../components/common/EmptyState';
import { ListingImage } from '../../components/common/ListingImage';
import { formatPrice, formatDate } from '../../lib/utils';
import {
  Layers,
  PlusCircle,
  CheckCircle2,
  Trash2,
  Eye,
  Clock,
  Check,
  AlertCircle
} from 'lucide-react';

export const MyListingsPage: React.FC = () => {
  const { listings, markAsSold, deleteListing } = useData();
  const { user } = useAuth();

  const myListings = listings.filter((l) => l.owner_id === user?.id);

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this listing?')) {
      await deleteListing(id);
    }
  };

  const handleMarkSold = async (id: string) => {
    await markAsSold(id);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Layers className="w-6 h-6 text-brand-600" />
            <span>My Campus Listings</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Track status, inquiries, and manage your posted items or room listings
          </p>
        </div>

        <Link
          to="/sell"
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold shadow-sm transition-all self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Post New Item</span>
        </Link>
      </div>

      {myListings.length === 0 ? (
        <EmptyState
          icon={Layers}
          title="You haven't created any listings yet."
          description="Have a study table, engineering textbook, bicycle, or extra equipment? Post it on Campus Sathi to connect with fellow students."
          actionText="+ Create Your First Listing"
          onAction={() => (window.location.href = '/sell')}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {myListings.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-brand-300 transition-colors"
            >
              {/* Left Item Details */}
              <div className="flex items-start gap-4">
                <div className="w-18 h-18 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border border-slate-200 shrink-0">
                  <ListingImage
                    src={item.images?.[0]}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge variant={item.status}>{item.status.toUpperCase()}</Badge>
                    <span className="text-xs font-semibold text-slate-500 capitalize">
                      {item.listing_type} • {item.category}
                    </span>
                    <span className="text-[11px] text-slate-400">• Posted {formatDate(item.created_at)}</span>
                  </div>

                  <h3 className="text-sm sm:text-base font-bold text-slate-900 line-clamp-1">
                    {item.title}
                  </h3>

                  <div className="text-sm font-extrabold text-brand-600">
                    {formatPrice(item.price)}
                    {item.listing_type === 'room' && ' /month'}
                    {item.listing_type === 'mess' && ' /month'}
                    {item.marketplace?.transaction_type === 'rent' && ' /day'}
                  </div>

                  {item.status === 'pending' && (
                    <p className="text-[11px] text-amber-700 font-medium flex items-center gap-1">
                      <Clock className="w-3 h-3 text-amber-600" />
                      Pending review and verification by GCOEN admin cell.
                    </p>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                {item.status === 'approved' && (
                  <Link
                    to={
                      item.listing_type === 'room'
                        ? `/rooms/${item.id}`
                        : item.listing_type === 'mess'
                        ? `/mess/${item.id}`
                        : `/marketplace/${item.id}`
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-slate-700 bg-slate-100 hover:bg-slate-200 text-xs font-bold rounded-xl transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>View</span>
                  </Link>
                )}

                {item.status !== 'sold' && (
                  <button
                    onClick={() => handleMarkSold(item.id)}
                    className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold rounded-xl border border-emerald-200 transition-colors flex items-center gap-1"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Mark Sold</span>
                  </button>
                )}

                <button
                  onClick={() => handleDelete(item.id)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-rose-700 bg-rose-50 hover:bg-rose-100 text-xs font-bold rounded-xl border border-rose-200 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
