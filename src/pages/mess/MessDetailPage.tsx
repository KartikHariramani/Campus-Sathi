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
import { formatPrice, formatDate } from '../../lib/utils';
import {
  ArrowLeft,
  Heart,
  Share2,
  MapPin,
  Clock,
  Utensils,
  Phone,
  MessageSquare,
  AlertTriangle,
  Star,
  CheckCircle2,
  Sparkles,
  CalendarDays
} from 'lucide-react';

export const MessDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { listings, getListingReviews, isFavorite, toggleFavorite } = useData();
  const { user } = useAuth();

  const listing = listings.find((l) => l.id === id);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);

  if (!listing || listing.listing_type !== 'mess') {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <h2 className="text-2xl font-bold text-slate-800">Mess Listing Not Found</h2>
        <p className="text-sm text-slate-500">The mess service you are looking for is unavailable.</p>
        <Link
          to="/mess"
          className="inline-flex items-center gap-2 px-4 py-2 bg-brand-600 text-white rounded-xl text-xs font-bold"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Mess Directory
        </Link>
      </div>
    );
  }

  const mess = listing.mess;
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

  const daysOfWeek = [
    { key: 'monday', label: 'Monday' },
    { key: 'tuesday', label: 'Tuesday' },
    { key: 'wednesday', label: 'Wednesday' },
    { key: 'thursday', label: 'Thursday' },
    { key: 'friday', label: 'Friday' },
    { key: 'saturday', label: 'Saturday' },
    { key: 'sunday', label: 'Sunday (Special)' },
  ];

  const currentDayIndex = new Date().getDay();
  const currentDayKey = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'][
    currentDayIndex
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Breadcrumb Header */}
      <div className="flex items-center justify-between">
        <Link
          to="/mess"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-brand-600 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Mess Directory</span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            onClick={handleFavoriteClick}
            className={`p-2 rounded-xl transition-colors ${
              isSaved ? 'text-rose-600 bg-rose-50' : 'text-slate-600 hover:bg-slate-100'
            }`}
            title="Save mess"
          >
            <Heart className={`w-4 h-4 ${isSaved ? 'fill-rose-500' : ''}`} />
          </button>
          <button
            onClick={handleReportClick}
            className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
            title="Report mess"
          >
            <AlertTriangle className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Col: Menu & Photos (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Main Photo */}
          <div className="relative aspect-[16/10] bg-slate-100 rounded-3xl overflow-hidden border border-slate-200 shadow-sm">
            <ListingImage
              src={listing.images?.[activeImageIndex]}
              alt={listing.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute top-4 left-4">
              {mess?.food_type === 'Pure Veg' ? (
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-600 text-white shadow">
                  Pure Veg
                </span>
              ) : (
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-rose-600 text-white shadow">
                  Veg & Non-Veg (Wed & Sun)
                </span>
              )}
            </div>
          </div>

          {/* Description */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-3">
            <h3 className="text-base font-bold text-slate-900">About the Mess</h3>
            <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
              {listing.description}
            </p>
          </div>

          {/* Complete 7-Day Weekly Menu */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
            <div className="flex items-center gap-2">
              <CalendarDays className="w-5 h-5 text-amber-600" />
              <h3 className="text-base font-bold text-slate-900">7-Day Weekly Menu Schedule</h3>
            </div>

            <div className="space-y-2.5">
              {daysOfWeek.map((day) => {
                const isToday = day.key === currentDayKey;
                const menuText = (mess?.menu as any)?.[day.key] || 'Standard Maharashtrian Thali';

                return (
                  <div
                    key={day.key}
                    className={`p-3 rounded-2xl border transition-colors flex items-start gap-3 text-xs ${
                      isToday
                        ? 'bg-amber-50/80 border-amber-300 shadow-xs'
                        : 'bg-slate-50/60 border-slate-100'
                    }`}
                  >
                    <div className="w-24 shrink-0 font-bold flex items-center gap-1.5">
                      {isToday && <span className="w-2 h-2 rounded-full bg-amber-600 animate-pulse" />}
                      <span className={isToday ? 'text-amber-900' : 'text-slate-700'}>
                        {day.label}
                      </span>
                    </div>
                    <div className="flex-1 text-slate-600">
                      {menuText || <span className="text-slate-400 italic">Daily fresh meals</span>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Timings */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-slate-700" />
              <h3 className="text-base font-bold text-slate-900">Meal Timings</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200/60">
                <span className="text-slate-400 block font-semibold text-[11px] mb-1">Breakfast</span>
                <strong className="text-slate-800">{mess?.timings?.breakfast || '7:30 AM - 9:30 AM'}</strong>
              </div>
              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200/60">
                <span className="text-slate-400 block font-semibold text-[11px] mb-1">Lunch</span>
                <strong className="text-slate-800">{mess?.timings?.lunch || '12:30 PM - 2:45 PM'}</strong>
              </div>
              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200/60">
                <span className="text-slate-400 block font-semibold text-[11px] mb-1">Dinner</span>
                <strong className="text-slate-800">{mess?.timings?.dinner || '7:30 PM - 10:15 PM'}</strong>
              </div>
            </div>
          </div>
        </div>

        {/* Right Col: Pricing & Actions */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-md space-y-5">
            <div>
              <span className="text-xs font-bold text-amber-700 uppercase tracking-wider">
                Monthly Student Meal Plan
              </span>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 leading-tight mt-1">
                {listing.title}
              </h1>
              <div className="flex items-center text-xs text-slate-500 mt-2 gap-1.5">
                <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                <span className="font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded">
                  {listing.distance_km} km from GCOEN
                </span>
                <span className="truncate">{listing.location}</span>
              </div>
            </div>

            {/* Price Box */}
            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-2">
              <div className="flex items-baseline justify-between">
                <span className="text-xs font-semibold text-slate-500">Monthly Pass (2 Meals)</span>
                <div className="text-2xl sm:text-3xl font-black text-slate-900">
                  {formatPrice(listing.price)}
                  <span className="text-xs font-normal text-slate-500"> /month</span>
                </div>
              </div>

              {mess?.daily_price && (
                <div className="pt-2 border-t border-slate-200 text-xs flex justify-between text-slate-600">
                  <span>Single Meal / Guest Token:</span>
                  <strong className="font-bold text-slate-900">₹{mess.daily_price} per thali</strong>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="space-y-2.5">
              <button
                onClick={handleContactClick}
                className="w-full py-3.5 px-4 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-2xl shadow-md transition-all flex items-center justify-center gap-2 active:scale-98"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Inquire / Book Tiffin Trial</span>
              </button>

              {mess?.contact_phone && (
                <a
                  href={`tel:${mess.contact_phone}`}
                  className="w-full py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold rounded-2xl transition-all flex items-center justify-center gap-2 text-xs"
                >
                  <Phone className="w-3.5 h-3.5 text-slate-600" />
                  <span>Call Mess Owner ({mess.contact_phone})</span>
                </a>
              )}
            </div>

            {/* Owner Info */}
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
                      Verified Mess
                    </Badge>
                  )}
                </div>
                <span className="text-xs text-slate-500">Khapri Gate Mess Caterer</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews */}
      <section className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Food Reviews ({reviews.length})</h3>
            {listing.average_rating ? (
              <RatingStars rating={listing.average_rating} size="sm" showText count={reviews.length} />
            ) : (
              <p className="text-xs text-slate-400 mt-1">No reviews yet</p>
            )}
          </div>
          <button
            onClick={handleReviewClick}
            className="px-4 py-2 text-xs font-bold bg-slate-900 text-white rounded-xl hover:bg-slate-800"
          >
            Write Review
          </button>
        </div>

        {reviews.length === 0 ? (
          <p className="text-xs text-slate-400">No reviews yet for this mess.</p>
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
