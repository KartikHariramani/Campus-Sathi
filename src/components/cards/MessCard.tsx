import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Listing } from '../../types';
import { RatingStars } from '../common/RatingStars';
import { ListingImage } from '../common/ListingImage';
import { formatPrice } from '../../lib/utils';
import { Heart, MapPin, Clock, Utensils, Sparkles, ArrowRight } from 'lucide-react';
import { useData } from '../../contexts/DataContext';
import { useAuth } from '../../contexts/AuthContext';

interface MessCardProps {
  listing: Listing;
}

export const MessCard: React.FC<MessCardProps> = ({ listing }) => {
  const { isFavorite, toggleFavorite } = useData();
  const { user } = useAuth();
  const navigate = useNavigate();

  const isSaved = isFavorite(listing.id);
  const mess = listing.mess;

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      navigate('/login');
      return;
    }
    toggleFavorite(listing.id);
  };

  const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'] as const;
  const currentDay = days[new Date().getDay()];
  const todaySpecial = mess?.menu?.[currentDay] || 'Fresh hot thali with rotis & sabzi';

  return (
    <div className="group bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-sm hover:shadow-card-hover transition-all duration-300 flex flex-col justify-between hover:-translate-y-1">
      {/* Image Container */}
      <div className="relative aspect-[16/10] bg-slate-100 overflow-hidden">
        <ListingImage
          src={listing.images?.[0]}
          alt={listing.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />

        {/* Top Badges */}
        <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 flex-wrap">
          {mess?.food_type === 'Pure Veg' ? (
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-600 text-white shadow-sm flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" /> Pure Veg
            </span>
          ) : (
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-600 text-white shadow-sm flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" /> Veg & Non-Veg
            </span>
          )}
          {listing.is_featured && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-400 text-amber-950 shadow-sm">
              <Sparkles className="w-3 h-3 mr-1" /> Featured
            </span>
          )}
        </div>

        {/* Favorite Button with visual text */}
        <button
          onClick={handleFavoriteClick}
          className={`absolute top-2.5 right-2.5 px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1 backdrop-blur-md transition-transform active:scale-90 shadow-sm ${
            isSaved
              ? 'bg-rose-50 text-rose-600 border border-rose-200'
              : 'bg-white/90 text-slate-700 hover:bg-white hover:text-rose-600'
          }`}
          title={isSaved ? 'Saved Mess' : 'Save Mess'}
        >
          <Heart className={`w-3.5 h-3.5 ${isSaved ? 'fill-rose-500 text-rose-500' : ''}`} />
          <span>{isSaved ? 'Saved' : 'Save'}</span>
        </button>

        {/* Rating overlay - only if real reviews exist */}
        {listing.average_rating ? (
          <div className="absolute bottom-2 right-2.5 bg-slate-900/85 backdrop-blur-md text-white text-xs font-bold px-2 py-1 rounded-lg flex items-center gap-1">
            <RatingStars rating={listing.average_rating} size="sm" />
            <span>{listing.average_rating.toFixed(1)}</span>
          </div>
        ) : null}
      </div>

      {/* Content */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          {/* Price */}
          <div className="flex items-baseline justify-between mb-1">
            <div className="text-xl font-black text-slate-900">
              {formatPrice(listing.price)}
              <span className="text-xs font-normal text-slate-500"> /month</span>
            </div>
            {mess?.daily_price && (
              <span className="text-xs text-amber-900 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-md font-bold">
                ₹{mess.daily_price}/thali
              </span>
            )}
          </div>

          {/* Title / Mess Name */}
          <Link to={`/mess/${listing.id}`}>
            <h3 className="text-sm font-bold text-slate-800 line-clamp-1 hover:text-brand-600 transition-colors mb-2">
              {listing.title}
            </h3>
          </Link>

          {/* Distance & Location */}
          <div className="flex items-center text-xs text-slate-500 mb-2.5 gap-1 truncate">
            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="font-bold text-brand-700 bg-brand-50 px-1.5 py-0.5 rounded text-[11px] shrink-0">
              {listing.distance_km} km from GCOEN
            </span>
            <span className="truncate">{listing.location}</span>
          </div>

          {/* Today's Menu Highlight */}
          <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-2.5 mb-3 text-xs text-amber-950 flex items-start gap-2">
            <Utensils className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
            <div className="line-clamp-2">
              <span className="font-bold text-amber-900">Today's Special: </span>
              {todaySpecial}
            </div>
          </div>
        </div>

        {/* Timings & Action */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-1 text-[11px] text-slate-500 font-medium">
            <Clock className="w-3 h-3 text-slate-400" />
            <span>Lunch & Dinner</span>
          </div>

          <Link
            to={`/mess/${listing.id}`}
            className="inline-flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-xl bg-amber-600 text-white hover:bg-amber-700 shadow-sm transition-all"
          >
            <span>View Menu</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
};
