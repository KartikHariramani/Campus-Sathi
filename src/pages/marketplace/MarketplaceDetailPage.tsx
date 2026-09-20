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
  CheckCircle,
  Tag,
  RefreshCw,
  Sparkles,
  Calendar,
  Layers
} from 'lucide-react';

export const MarketplaceDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { listings, getListingReviews, isFavorite, toggleFavorite } = useData();
  const { user } = useAuth();

  const listing = listings.find((l) => l.id === id);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);

  if (!listing) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <h2 className="text-2xl font-bold text-slate-800">Item Not Found</h2>
        <p className="text-sm text-slate-500">
          The marketplace item you are looking for might have been sold or removed.
        </p>
        <Link
          to="/marketplace"
          className="inline-flex items-center gap-2 px-4 py-2 bg-brand-600 text-white rounded-xl text-xs font-bold"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Marketplace
        </Link>
      </div>
    );
  }

  const reviews = getListingReviews(listing.id);
  const isSaved = isFavorite(listing.id);
  const isRental = listing.marketplace?.transaction_type === 'rent';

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

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: listing.title,
        text: `Check out ${listing.title} on Campus Sathi (GCOEN)`,
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('Link copied to clipboard!');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Back breadcrumb */}
      <div className="flex items-center justify-between">
        <Link
          to="/marketplace"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-brand-600 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Marketplace</span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            onClick={handleShare}
            className="p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors"
            title="Share item"
          >
            <Share2 className="w-4 h-4" />
          </button>
          <button
            onClick={handleFavoriteClick}
            className={`p-2 rounded-xl transition-colors ${
              isSaved ? 'text-rose-600 bg-rose-50' : 'text-slate-600 hover:bg-slate-100'
            }`}
            title="Save item"
          >
            <Heart className={`w-4 h-4 ${isSaved ? 'fill-rose-500' : ''}`} />
          </button>
          <button
            onClick={handleReportClick}
            className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
            title="Report this listing"
          >
            <AlertTriangle className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Grid: Gallery + Details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Gallery (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="relative aspect-[4/3] bg-slate-100 rounded-3xl overflow-hidden border border-slate-200 shadow-sm">
            <ListingImage
              src={listing.images?.[activeImageIndex]}
              alt={listing.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute top-4 left-4 flex gap-2">
              {isRental ? (
                <Badge variant="rent">Rent</Badge>
              ) : (
                <Badge variant="sell">Buy</Badge>
              )}
              {listing.is_featured && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-400 text-amber-950 shadow">
                  <Sparkles className="w-3 h-3 mr-1" /> Featured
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
                  className={`w-20 h-16 rounded-xl overflow-hidden border-2 transition-all shrink-0 ${
                    activeImageIndex === idx
                      ? 'border-brand-600 shadow-sm scale-95'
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
            <h3 className="text-base font-bold text-slate-900">About This Item</h3>
            <p className="text-sm text-slate-600 whitespace-pre-line leading-relaxed">
              {listing.description}
            </p>

            {/* Specifications */}
            <div className="pt-4 border-t border-slate-100 grid grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-slate-400 block mb-0.5">Category</span>
                <span className="font-semibold text-slate-800">{listing.category}</span>
              </div>
              <div>
                <span className="text-slate-400 block mb-0.5">Condition</span>
                <span className="font-semibold text-slate-800">
                  {listing.marketplace?.condition || 'Used - Good'}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block mb-0.5">Brand / Model</span>
                <span className="font-semibold text-slate-800">
                  {listing.marketplace?.brand_or_model || 'Standard'}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block mb-0.5">Availability</span>
                <span className="font-semibold text-emerald-700">
                  {listing.marketplace?.availability || 'Available Immediately'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Purchase & Seller Info (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-md space-y-5">
            {/* Title & Location */}
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-1">
                <span>Posted {formatTimeAgo(listing.created_at)}</span>
                <span>•</span>
                <span className="text-brand-600">{listing.category}</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 leading-tight">
                {listing.title}
              </h1>
              <div className="flex items-center text-xs text-slate-500 mt-2 gap-1.5">
                <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                <span className="font-bold text-brand-700 bg-brand-50 px-2 py-0.5 rounded">
                  {listing.distance_km} km from GCOEN
                </span>
                <span className="truncate">{listing.location}</span>
              </div>
            </div>

            {/* Price Box */}
            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-2">
              <div className="flex items-baseline justify-between">
                <span className="text-xs font-semibold text-slate-500">
                  {isRental ? 'Rental Rate' : 'Asking Price'}
                </span>
                <div className="text-2xl sm:text-3xl font-black text-slate-900">
                  {formatPrice(listing.price)}
                  {isRental && <span className="text-xs font-normal text-slate-500"> /day</span>}
                </div>
              </div>

              {isRental && (
                <div className="pt-2 border-t border-slate-200/70 grid grid-cols-2 gap-2 text-xs text-slate-600">
                  {listing.marketplace?.rental_weekly_price ? (
                    <div>
                      <span className="text-slate-400 block text-[10px]">Weekly Pass:</span>
                      <strong className="text-slate-800 font-bold">
                        {formatPrice(listing.marketplace.rental_weekly_price)}
                      </strong>
                    </div>
                  ) : null}
                  {listing.marketplace?.security_deposit ? (
                    <div>
                      <span className="text-slate-400 block text-[10px]">Refundable Deposit:</span>
                      <strong className="text-slate-800 font-bold">
                        {formatPrice(listing.marketplace.security_deposit)}
                      </strong>
                    </div>
                  ) : null}
                </div>
              )}
            </div>

            {/* Primary Action Buttons */}
            <div className="space-y-2.5">
              <button
                onClick={handleContactClick}
                className="w-full py-3.5 px-4 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-2xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 active:scale-98"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Contact Seller / Send Inquiry</span>
              </button>

              {listing.marketplace?.contact_phone && (
                <a
                  href={`tel:${listing.marketplace.contact_phone}`}
                  className="w-full py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold rounded-2xl transition-all flex items-center justify-center gap-2 text-xs"
                >
                  <Phone className="w-3.5 h-3.5 text-slate-600" />
                  <span>Call {listing.marketplace.contact_phone}</span>
                </a>
              )}
            </div>

            {/* Seller Profile Box */}
            <div className="pt-5 border-t border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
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
                        Verified
                      </Badge>
                    )}
                  </div>
                  <span className="text-xs text-slate-500">GCOEN Senior Scholar</span>
                </div>
              </div>
            </div>

            {/* Safety Note */}
            <div className="p-3 bg-amber-50/70 border border-amber-200/70 rounded-2xl text-[11px] text-amber-900 flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <strong>Campus Safety Tip:</strong> Meet in public campus areas (Hostel gate, Library, Canteen) to inspect items before handing over money.
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* REVIEWS & RATINGS SECTION */}
      <section className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-bold text-slate-900">Student Reviews & Ratings</h3>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                {reviews.length}
              </span>
            </div>
            {listing.average_rating ? (
              <div className="flex items-center gap-2 mt-1">
                <RatingStars rating={listing.average_rating} size="sm" showText count={reviews.length} />
                <span className="text-xs text-slate-400">• Verified ratings</span>
              </div>
            ) : (
              <p className="text-xs text-slate-400 mt-1">No ratings submitted yet</p>
            )}
          </div>

          <button
            onClick={handleReviewClick}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold bg-slate-900 text-white rounded-xl hover:bg-slate-800 transition-all self-start sm:self-auto"
          >
            <Star className="w-3.5 h-3.5 fill-white" />
            <span>Write a Review</span>
          </button>
        </div>

        {reviews.length === 0 ? (
          <div className="py-6 text-center text-xs text-slate-400">
            No reviews yet for this listing. Be the first to share your experience!
          </div>
        ) : (
          <div className="space-y-4">
            {reviews.map((rev) => (
              <div key={rev.id} className="p-4 bg-slate-50/80 rounded-2xl border border-slate-100 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <UserAvatar
                      name={rev.user_name}
                      avatarUrl={rev.user_avatar}
                      size="xs"
                    />
                    <div>
                      <span className="text-xs font-bold text-slate-800">{rev.user_name}</span>
                      <span className="text-[10px] text-slate-400 ml-2">{formatDate(rev.created_at)}</span>
                    </div>
                  </div>
                  <RatingStars rating={rev.rating} size="sm" />
                </div>
                <p className="text-xs text-slate-600 leading-relaxed pl-9">{rev.comment}</p>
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
