import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Listing } from '../../types';
import { Badge } from '../common/Badge';
import { ListingImage } from '../common/ListingImage';
import { UserAvatar } from '../common/UserAvatar';
import { formatPrice } from '../../lib/utils';
import { Heart, MapPin, Sparkles, MessageSquare, ArrowRight } from 'lucide-react';
import { useData } from '../../contexts/DataContext';
import { useAuth } from '../../contexts/AuthContext';

interface MarketplaceCardProps {
  listing: Listing;
  onContact?: (listing: Listing) => void;
}

export const MarketplaceCard: React.FC<MarketplaceCardProps> = ({ listing, onContact }) => {
  const { isFavorite, toggleFavorite } = useData();
  const { user } = useAuth();
  const navigate = useNavigate();

  const isSaved = isFavorite(listing.id);
  const isRental = listing.marketplace?.transaction_type === 'rent';

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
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
    if (onContact) {
      onContact(listing);
    }
  };

  return (
    <div className="group bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-sm hover:shadow-card-hover transition-all duration-300 flex flex-col justify-between hover:-translate-y-1">
      {/* Image Container */}
      <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
        <ListingImage
          src={listing.images?.[0]}
          alt={listing.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />

        {/* Top Badges */}
        <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 flex-wrap">
          {isRental ? (
            <Badge variant="rent">For Rent</Badge>
          ) : (
            <Badge variant="sell">For Sale</Badge>
          )}
          {listing.is_featured && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-400 text-amber-950 shadow-sm">
              <Sparkles className="w-3 h-3 mr-1" /> Featured
            </span>
          )}
        </div>

        {/* Favorite Button with visual label */}
        <button
          onClick={handleFavoriteClick}
          className={`absolute top-2.5 right-2.5 px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1 backdrop-blur-md transition-transform active:scale-90 shadow-sm ${
            isSaved
              ? 'bg-rose-50 text-rose-600 border border-rose-200'
              : 'bg-white/90 text-slate-700 hover:bg-white hover:text-rose-600'
          }`}
          title={isSaved ? 'Saved to Wishlist' : 'Save to Wishlist'}
        >
          <Heart className={`w-3.5 h-3.5 ${isSaved ? 'fill-rose-500 text-rose-500' : ''}`} />
          <span>{isSaved ? 'Saved' : 'Save'}</span>
        </button>

        {/* Condition Tag */}
        {listing.marketplace?.condition && (
          <div className="absolute bottom-2 left-2.5">
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-slate-900/85 backdrop-blur-md text-white">
              {listing.marketplace.condition}
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          {/* Price */}
          <div className="flex items-baseline justify-between mb-1">
            <div className="text-xl font-black text-slate-900">
              {formatPrice(listing.price)}
              {isRental && (
                <span className="text-xs font-semibold text-slate-500"> /day</span>
              )}
            </div>
            {isRental && listing.marketplace?.rental_weekly_price && (
              <span className="text-xs font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded">
                ₹{listing.marketplace.rental_weekly_price}/wk
              </span>
            )}
          </div>

          {/* Title */}
          <Link to={`/marketplace/${listing.id}`}>
            <h3 className="text-sm font-bold text-slate-800 line-clamp-2 hover:text-brand-600 transition-colors mb-2">
              {listing.title}
            </h3>
          </Link>

          {/* Distance & Location */}
          <div className="flex items-center text-xs text-slate-500 mb-3 gap-1 truncate">
            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="font-bold text-brand-700 bg-brand-50 px-1.5 py-0.5 rounded text-[11px] shrink-0">
              {listing.distance_km} km
            </span>
            <span className="truncate">{listing.location}</span>
          </div>
        </div>

        {/* Seller Info & Action Buttons */}
        <div className="pt-3 border-t border-slate-100 space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 truncate pr-2">
              <UserAvatar
                name={listing.owner_name}
                avatarUrl={listing.owner_avatar}
                size="xs"
              />
              <span className="text-xs font-bold text-slate-700 truncate">
                {listing.owner_name}
              </span>
            </div>
            {listing.owner_verified && (
              <Badge variant="verified" size="sm" className="shrink-0 px-1.5 py-0">
                Verified
              </Badge>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2">
            {onContact ? (
              <button
                type="button"
                onClick={handleContactClick}
                className="py-1.5 px-2 bg-brand-50 hover:bg-brand-100 text-brand-700 text-xs font-bold rounded-xl border border-brand-200 transition-colors flex items-center justify-center gap-1"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Contact</span>
              </button>
            ) : null}

            <Link
              to={`/marketplace/${listing.id}`}
              className={`py-1.5 px-2 bg-slate-900 hover:bg-brand-600 text-white text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-1 ${
                !onContact ? 'col-span-2' : ''
              }`}
            >
              <span>View Details</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

