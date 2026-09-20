import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useData } from '../../contexts/DataContext';
import { useAuth } from '../../contexts/AuthContext';
import { Badge } from '../../components/common/Badge';
import { RatingStars } from '../../components/common/RatingStars';
import { ListingImage } from '../../components/common/ListingImage';
import { UserAvatar } from '../../components/common/UserAvatar';
import { ContactSellerModal } from '../../components/inquiry/ContactSellerModal';
import { ReviewModal } from '../../components/forms/ReviewModal';
import { ReportModal } from '../../components/forms/ReportModal';
import { formatPrice, formatDate, formatTimeAgo } from '../../lib/utils';
import {
  ArrowLeft,
  Heart,
  Share2,
  MapPin,
  ShieldCheck,
  Phone,
  MessageSquare,
  AlertTriangle,
  Star,
  Users,
  Check,
  Sparkles,
  Calendar,
  Home,
  Wifi,
  Droplets,
  Zap,
  Lock,
  Tv
} from 'lucide-react';

export const RoomDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { listings, getListingReviews, isFavorite, toggleFavorite } = useData();
  const { user } = useAuth();

  const listing = listings.find((l) => l.id === id);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);

  if (!listing || listing.listing_type !== 'room') {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <h2 className="text-2xl font-bold text-slate-800">Accommodation Not Found</h2>
        <p className="text-sm text-slate-500">
          The room listing you are looking for is unavailable.
        </p>
        <Link
          to="/rooms"
          className="inline-flex items-center gap-2 px-4 py-2 bg-brand-600 text-white rounded-xl text-xs font-bold"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Rooms & PGs
        </Link>
      </div>
    );
  }

  const room = listing.room;
  const reviews = getListingReviews(listing.id);
  const isSaved = isFavorite(listing.id);

  const handleFavoriteClick = () => {
    if (!user) {
      navigate('/login');
      return;
    }
    toggleFavorite(listing.id);
  };

  const handleContactClick = () => {
    if (!user) {
      navigate('/login');
      return;
    }
    setIsContactModalOpen(true);
  };

  const handleReviewClick = () => {
    if (!user) {
      navigate('/login');
      return;
    }
    setIsReviewModalOpen(true);
  };

  const handleReportClick = () => {
    if (!user) {
      navigate('/login');
      return;
    }
    setIsReportModalOpen(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Breadcrumb Header */}
      <div className="flex items-center justify-between">
        <Link
          to="/rooms"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-brand-600 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Rooms & PG</span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            onClick={handleFavoriteClick}
            className={`p-2 rounded-xl transition-colors ${
              isSaved ? 'text-rose-600 bg-rose-50' : 'text-slate-600 hover:bg-slate-100'
            }`}
            title="Save room"
          >
            <Heart className={`w-4 h-4 ${isSaved ? 'fill-rose-500' : ''}`} />
          </button>
          <button
            onClick={handleReportClick}
            className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
            title="Report listing"
          >
            <AlertTriangle className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Col: Photos & Amenities */}
        <div className="lg:col-span-7 space-y-6">
          {/* Main Photo */}
          <div className="relative aspect-[16/10] bg-slate-100 rounded-3xl overflow-hidden border border-slate-200 shadow-sm">
            <ListingImage
              src={listing.images?.[activeImageIndex]}
              alt={listing.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute top-4 left-4 flex gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-purple-600 text-white shadow">
                {room?.property_type || 'PG'}
              </span>
              {room?.gender_preference && (
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-900/80 backdrop-blur-md text-white">
                  For {room.gender_preference}
                </span>
              )}
            </div>
          </div>

          {/* Thumbnails */}
          {listing.images && listing.images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-2">
              {listing.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImageIndex(idx)}
                  className={`w-24 h-16 rounded-xl overflow-hidden border-2 transition-all shrink-0 ${
                    activeImageIndex === idx
                      ? 'border-purple-600 shadow-sm scale-95'
                      : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt="thumb" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}

          {/* Description */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
            <h3 className="text-base font-bold text-slate-900">Property Overview</h3>
            <p className="text-sm text-slate-600 whitespace-pre-line leading-relaxed">
              {listing.description}
            </p>

            {/* Room Features Grid */}
            <div className="pt-4 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
              <div>
                <span className="text-slate-400 block mb-0.5">Occupancy</span>
                <strong className="text-slate-800 font-bold">{room?.occupants || 1} Sharing</strong>
              </div>
              <div>
                <span className="text-slate-400 block mb-0.5">Furnishing</span>
                <strong className="text-slate-800 font-bold">{room?.furnishing}</strong>
              </div>
              <div>
                <span className="text-slate-400 block mb-0.5">Availability</span>
                <strong className="text-emerald-700 font-bold">{room?.availability}</strong>
              </div>
              <div>
                <span className="text-slate-400 block mb-0.5">Gender</span>
                <strong className="text-purple-700 font-bold">{room?.gender_preference}</strong>
              </div>
            </div>
          </div>

          {/* Facilities & Amenities */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
            <h3 className="text-base font-bold text-slate-900">Facilities & Student Amenities</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {room?.facilities?.map((fac, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-2 p-2.5 rounded-xl bg-purple-50/60 border border-purple-100 text-xs font-semibold text-purple-950"
                >
                  <Check className="w-4 h-4 text-purple-600 shrink-0" />
                  <span>{fac}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Col: Price Card & Owner Contact */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-md space-y-5">
            <div>
              <span className="text-xs font-bold text-purple-700 uppercase tracking-wider">
                {room?.property_type} Accommodation
              </span>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 leading-tight mt-1">
                {listing.title}
              </h1>
              <div className="flex items-center text-xs text-slate-500 mt-2 gap-1.5">
                <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                <span className="font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded">
                  {listing.distance_km} km from GCOEN
                </span>
                <span className="truncate">{listing.location}</span>
              </div>
            </div>

            {/* Price block */}
            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-2">
              <div className="flex items-baseline justify-between">
                <span className="text-xs font-semibold text-slate-500">Monthly Rent</span>
                <div className="text-2xl sm:text-3xl font-black text-slate-900">
                  {formatPrice(listing.price)}
                  <span className="text-xs font-normal text-slate-500"> /month</span>
                </div>
              </div>

              {room?.deposit ? (
                <div className="pt-2 border-t border-slate-200 text-xs flex justify-between text-slate-600">
                  <span>Security Deposit (Refundable):</span>
                  <strong className="font-bold text-slate-900">{formatPrice(room.deposit)}</strong>
                </div>
              ) : null}
            </div>

            {/* Action buttons */}
            <div className="space-y-2.5">
              <button
                onClick={handleContactClick}
                className="w-full py-3.5 px-4 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-2xl shadow-md transition-all flex items-center justify-center gap-2 active:scale-98"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Send Room Inquiry to Landlord</span>
              </button>

              {room?.contact_phone && (
                <a
                  href={`tel:${room.contact_phone}`}
                  className="w-full py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold rounded-2xl transition-all flex items-center justify-center gap-2 text-xs"
                >
                  <Phone className="w-3.5 h-3.5 text-slate-600" />
                  <span>Call Landlord ({room.contact_phone})</span>
                </a>
              )}
            </div>

            {/* Landlord Info */}
            <div className="pt-5 border-t border-slate-100 flex items-center gap-3">
              <UserAvatar
                name={listing.owner_name}
                avatarUrl={listing.owner_avatar}
                size="md"
              />
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-bold text-slate-900">{listing.owner_name}</span>
                  {listing.owner_verified && (
                    <Badge variant="verified" size="sm">
                      Verified Owner
                    </Badge>
                  )}
                </div>
                <span className="text-xs text-slate-500">Khapri PG Resident Landlord</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews */}
      <section className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Student Reviews ({reviews.length})</h3>
            {listing.average_rating ? (
              <RatingStars rating={listing.average_rating} size="sm" showText count={reviews.length} />
            ) : (
              <p className="text-xs text-slate-400 mt-1">No ratings submitted yet</p>
            )}
          </div>
          <button
            onClick={handleReviewClick}
            className="px-4 py-2 text-xs font-bold bg-slate-900 text-white rounded-xl hover:bg-slate-800"
          >
            Review Room
          </button>
        </div>

        {reviews.length === 0 ? (
          <p className="text-xs text-slate-400">No student reviews yet.</p>
        ) : (
          <div className="space-y-3">
            {reviews.map((rev) => (
              <div key={rev.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 text-xs space-y-1">
                <div className="flex justify-between font-bold">
                  <span>{rev.user_name}</span>
                  <RatingStars rating={rev.rating} size="sm" />
                </div>
                <p className="text-slate-600">{rev.comment}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Modals */}
      <ContactSellerModal
        isOpen={isContactModalOpen}
        onClose={() => setIsContactModalOpen(false)}
        listing={listing}
      />
      <ReviewModal
        isOpen={isReviewModalOpen}
        onClose={() => setIsReviewModalOpen(false)}
        listing={listing}
      />
      <ReportModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        listing={listing}
      />
    </div>
  );
};
