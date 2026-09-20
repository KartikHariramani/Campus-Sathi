import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useData } from '../../contexts/DataContext';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { ListingImage } from '../../components/common/ListingImage';
import { UserAvatar } from '../../components/common/UserAvatar';
import { formatPrice, formatDate } from '../../lib/utils';
import { Listing, ListingStatus } from '../../types';
import {
  Layers,
  CheckCircle2,
  XCircle,
  Trash2,
  Eye,
  Search,
  Clock,
  User,
  Mail,
  Phone,
  Tag,
  MapPin,
  Calendar,
  Sparkles,
  ShieldCheck,
  RefreshCw,
  AlertTriangle
} from 'lucide-react';
import confetti from 'canvas-confetti';

export const AdminListingsPage: React.FC = () => {
  const { listings, approveListing, rejectListing, deleteListing, refreshListings } = useData();

  const [activeTab, setActiveTab] = useState<ListingStatus | 'all'>('pending');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [showRejectInput, setShowRejectInput] = useState(false);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  // Filter listings based on active tab and search query
  const filtered = listings.filter((l) => {
    if (activeTab !== 'all' && l.status !== activeTab) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        l.title.toLowerCase().includes(q) ||
        l.owner_name?.toLowerCase().includes(q) ||
        l.owner_email?.toLowerCase().includes(q) ||
        l.category.toLowerCase().includes(q) ||
        l.description.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const pendingCount = listings.filter((l) => l.status === 'pending').length;
  const approvedCount = listings.filter((l) => l.status === 'approved').length;
  const rejectedCount = listings.filter((l) => l.status === 'rejected').length;
  const soldCount = listings.filter((l) => l.status === 'sold').length;

  const handleApprove = async (id: string) => {
    await approveListing(id);
    confetti({ particleCount: 50, spread: 60, origin: { y: 0.7 } });
    setActionSuccess('Listing approved successfully and is now live on Campus Sathi.');
    setTimeout(() => setActionSuccess(null), 3000);
    if (selectedListing?.id === id) {
      setSelectedListing(prev => prev ? { ...prev, status: 'approved' } : null);
    }
  };

  const handleReject = async (id: string) => {
    await rejectListing(id, rejectionReason || 'Does not meet campus community guidelines');
    setActionSuccess('Listing rejected.');
    setTimeout(() => setActionSuccess(null), 3000);
    setShowRejectInput(false);
    setRejectionReason('');
    if (selectedListing?.id === id) {
      setSelectedListing(prev => prev ? { ...prev, status: 'rejected' } : null);
    }
  };

  const openReviewModal = (listing: Listing) => {
    setSelectedListing(listing);
    setShowRejectInput(false);
    setRejectionReason('');
    setIsReviewModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Layers className="w-6 h-6 text-brand-600" />
            <span>Listing Moderation Center</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Real-time database listings submitted by GCOEN students and property owners
          </p>
        </div>

        {/* Search & Refresh */}
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search title, student name, email..."
              className="w-full pl-9 pr-3 py-2 bg-white rounded-xl border border-slate-200 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 shadow-xs"
            />
          </div>
          <button
            onClick={() => refreshListings()}
            className="p-2 bg-white rounded-xl border border-slate-200 text-slate-600 hover:text-brand-600 hover:bg-slate-50 shadow-xs"
            title="Refresh from Supabase Database"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Success Notification Alert */}
      {actionSuccess && (
        <div className="flex items-center gap-2 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-2xl font-semibold shadow-xs">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{actionSuccess}</span>
        </div>
      )}

      {/* Filter Tabs with Real Counts */}
      <div className="flex flex-wrap items-center gap-2 bg-white p-1.5 rounded-2xl border border-slate-200/80 shadow-xs w-fit text-xs font-bold">
        {[
          { key: 'pending', label: 'Pending Approvals', count: pendingCount, color: 'bg-amber-500' },
          { key: 'approved', label: 'Approved (Live)', count: approvedCount, color: 'bg-emerald-500' },
          { key: 'rejected', label: 'Rejected', count: rejectedCount, color: 'bg-rose-500' },
          { key: 'sold', label: 'Sold / Rented', count: soldCount, color: 'bg-slate-500' },
          { key: 'all', label: 'All Records', count: listings.length, color: 'bg-brand-500' },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key as any)}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl transition-all ${
              activeTab === tab.key
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <span>{tab.label}</span>
            <span
              className={`px-1.5 py-0.2 rounded-full text-[10px] font-extrabold ${
                activeTab === tab.key ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-700'
              }`}
            >
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Real-time Listings List */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-16 text-center space-y-2">
            <Layers className="w-8 h-8 text-slate-300 mx-auto" />
            <h4 className="text-sm font-bold text-slate-700">
              {activeTab === 'pending' ? 'No pending listings.' : 'No listings in this tab.'}
            </h4>
            <p className="text-xs text-slate-400 max-w-xs mx-auto">
              {activeTab === 'pending'
                ? 'All student and owner submissions have been moderated! Great job.'
                : 'No listing records matching your current filter.'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filtered.map((item) => (
              <div
                key={item.id}
                className="p-4 sm:p-5 hover:bg-slate-50/80 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                {/* Left Listing Summary & Seller Info */}
                <div className="flex items-start gap-4 min-w-0">
                  <div className="w-18 h-18 rounded-2xl overflow-hidden border border-slate-200 shrink-0">
                    <ListingImage
                      src={item.images?.[0]}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge variant={item.status}>{item.status.toUpperCase()}</Badge>
                      <span className="text-[11px] font-bold text-slate-700 uppercase bg-slate-100 px-2 py-0.5 rounded">
                        {item.listing_type}
                      </span>
                      {item.marketplace?.condition && (
                        <span className="text-[11px] font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
                          {item.marketplace.condition}
                        </span>
                      )}
                      <span className="text-[11px] text-slate-400">
                        {formatDate(item.created_at)}
                      </span>
                    </div>

                    <h3 className="text-sm font-bold text-slate-900 line-clamp-1">
                      {item.title}
                    </h3>

                    <div className="text-xs font-black text-emerald-700">
                      {formatPrice(item.price)}
                      {item.listing_type === 'room' && ' /month'}
                      {item.listing_type === 'mess' && ' /month'}
                      {item.marketplace?.transaction_type === 'rent' && ' /day'}
                    </div>

                    {/* Student / Seller Metadata */}
                    <div className="flex items-center gap-3 text-xs text-slate-500 pt-0.5">
                      <span className="flex items-center gap-1">
                        <User className="w-3.5 h-3.5 text-slate-400" />
                        <strong className="text-slate-800">{item.owner_name}</strong>
                      </span>
                      {item.owner_email && (
                        <span className="flex items-center gap-1 hidden sm:flex text-slate-400">
                          <Mail className="w-3 h-3" />
                          <span>{item.owner_email}</span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right Actions */}
                <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                  <button
                    onClick={() => openReviewModal(item)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>View & Review</span>
                  </button>

                  {item.status !== 'approved' && (
                    <button
                      onClick={() => handleApprove(item.id)}
                      className="inline-flex items-center gap-1 px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs transition-all active:scale-95"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Approve</span>
                    </button>
                  )}

                  {item.status !== 'rejected' && (
                    <button
                      onClick={() => {
                        setSelectedListing(item);
                        setShowRejectInput(true);
                        setIsReviewModalOpen(true);
                      }}
                      className="inline-flex items-center gap-1 px-3.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold rounded-xl transition-all"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Reject</span>
                    </button>
                  )}

                  <button
                    onClick={() => {
                      if (window.confirm('Delete this listing permanently from the database?')) {
                        deleteListing(item.id);
                      }
                    }}
                    className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                    title="Delete permanently"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* REVIEW & MODERATION DETAILS MODAL */}
      {selectedListing && (
        <Modal
          isOpen={isReviewModalOpen}
          onClose={() => setIsReviewModalOpen(false)}
          title="Listing Moderation Details"
          maxWidth="lg"
        >
          <div className="space-y-6">
            {/* Header / Badges */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Badge variant={selectedListing.status}>
                  {selectedListing.status.toUpperCase()}
                </Badge>
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-brand-50 text-brand-700">
                  {selectedListing.category}
                </span>
              </div>
              <span className="text-xs text-slate-400">
                Created: {formatDate(selectedListing.created_at)}
              </span>
            </div>

            {/* Image Gallery */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {selectedListing.images.map((img, idx) => (
                <div key={idx} className="relative aspect-video rounded-2xl overflow-hidden border border-slate-200">
                  <img src={img} alt="listing" className="w-full h-full object-cover" />
                </div>
              ))}
            </div>

            {/* Listing Details */}
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-3">
              <h3 className="text-base font-bold text-slate-900">
                {selectedListing.title}
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">
                {selectedListing.description}
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-200/60 text-xs">
                <div>
                  <span className="text-slate-400 block text-[10px]">Price</span>
                  <strong className="text-emerald-700 font-bold text-sm">
                    {formatPrice(selectedListing.price)}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Condition</span>
                  <strong className="text-slate-800 font-semibold">
                    {selectedListing.marketplace?.condition || 'Standard'}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Transaction</span>
                  <strong className="text-blue-700 font-semibold uppercase">
                    {selectedListing.marketplace?.transaction_type || selectedListing.listing_type}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Location</span>
                  <strong className="text-slate-800 font-semibold truncate block">
                    {selectedListing.location}
                  </strong>
                </div>
              </div>
            </div>

            {/* Student / Seller Information Box */}
            <div className="p-4 bg-brand-50/50 rounded-2xl border border-brand-100/70 space-y-2">
              <h4 className="text-xs font-bold text-brand-950 uppercase tracking-wider">
                Seller / Student Profile
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                <div>
                  <span className="text-slate-500 block text-[10px]">Name</span>
                  <strong className="text-slate-900 font-bold">{selectedListing.owner_name}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Email</span>
                  <span className="text-slate-700 font-medium">{selectedListing.owner_email || 'student@gcoen.ac.in'}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px]">Phone</span>
                  <span className="text-slate-700 font-medium">{selectedListing.owner_phone || selectedListing.marketplace?.contact_phone || 'Not provided'}</span>
                </div>
              </div>
            </div>

            {/* Rejection input area if triggered */}
            {showRejectInput && (
              <div className="p-4 bg-rose-50 rounded-2xl border border-rose-200 space-y-2">
                <label className="block text-xs font-bold text-rose-900">
                  Reason for Rejection
                </label>
                <input
                  type="text"
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="e.g., Inappropriate item, misleading pricing, duplicate listing..."
                  className="w-full p-2.5 text-xs bg-white rounded-xl border border-rose-300 focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex items-center justify-between pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsReviewModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Close
              </button>

              <div className="flex items-center gap-2">
                {showRejectInput ? (
                  <button
                    onClick={() => handleReject(selectedListing.id)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold rounded-xl shadow-xs"
                  >
                    <XCircle className="w-4 h-4" />
                    <span>Confirm Rejection</span>
                  </button>
                ) : (
                  <>
                    {selectedListing.status !== 'rejected' && (
                      <button
                        onClick={() => setShowRejectInput(true)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold rounded-xl"
                      >
                        <XCircle className="w-4 h-4" />
                        <span>Reject Listing</span>
                      </button>
                    )}
                    {selectedListing.status !== 'approved' && (
                      <button
                        onClick={() => {
                          handleApprove(selectedListing.id);
                          setIsReviewModalOpen(false);
                        }}
                        className="inline-flex items-center gap-1.5 px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-sm"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Approve & Publish</span>
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
