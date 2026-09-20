import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Listing } from '../../types';
import { Badge } from '../common/Badge';
import { ListingImage } from '../common/ListingImage';
import { formatPrice } from '../../lib/utils';
import { Heart, MapPin, Users, Check, Sparkles, ArrowRight } from 'lucide-react';
import { useData } from '../../contexts/DataContext';
import { useAuth } from '../../contexts/AuthContext';

interface RoomCardProps {
  listing: Listing;
}

export const RoomCard: React.FC<RoomCardProps> = ({ listing }) => {
  const { isFavorite, toggleFavorite } = useData();
  const { user } = useAuth();
  const navigate = useNavigate();

  const isSaved = isFavorite(listing.id);
  const room = listing.room;

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      navigate('/login');
      return;
    }
    toggleFavorite(listing.id);
  };

  return (
    <div className="group bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-sm hover:shadow-card-hover transition-all duration-300 flex flex-col justify-between hover:-translate-y-1">
      {/* Image Container */}
      <div className="relative aspect-[16/10] bg-slate-100 overflow-hidden">
        <ListingImage
          src={listing.images?.[0]}
          alt={listing.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />

        {/* Property Type & Gender Badges */}
        <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 flex-wrap">
          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-brand-600 text-white shadow-sm">
            {room?.property_type || 'PG'}
          </span>
          {room?.gender_preference && (
            <span
              className={`px-2 py-0.5 rounded-full text-xs font-semibold backdrop-blur-md ${
                room.gender_preference === 'Girls'
                  ? 'bg-pink-600/90 text-white'
                  : room.gender_preference === 'Boys'
                  ? 'bg-blue-600/90 text-white'
                  : 'bg-emerald-600/90 text-white'
              }`}
            >
              For {room.gender_preference}
            </span>
          )}
          {listing.is_featured && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-400 text-amber-950 shadow-sm">
              <Sparkles className="w-3 h-3 mr-1" /> Featured
            </span>
          )}
        </div>

        {/* Save Button with text */}
        <button
          onClick={handleFavoriteClick}
          className={`absolute top-2.5 right-2.5 px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1 backdrop-blur-md transition-transform active:scale-90 shadow-sm ${
            isSaved
              ? 'bg-rose-50 text-rose-600 border border-rose-200'
              : 'bg-white/90 text-slate-700 hover:bg-white hover:text-rose-600'
          }`}
          title={isSaved ? 'Saved Room' : 'Save Room'}
        >
          <Heart className={`w-3.5 h-3.5 ${isSaved ? 'fill-rose-500 text-rose-500' : ''}`} />
          <span>{isSaved ? 'Saved' : 'Save'}</span>
        </button>

        {/* Furnishing Tag */}
        {room?.furnishing && (
          <div className="absolute bottom-2 left-2.5">
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-slate-900/85 backdrop-blur-md text-white">
              {room.furnishing}
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          {/* Price & Deposit */}
          <div className="flex items-baseline justify-between mb-1">
            <div className="text-xl font-black text-slate-900">
              {formatPrice(listing.price)}
              <span className="text-xs font-normal text-slate-500"> /month</span>
            </div>
            {room?.deposit ? (
              <span className="text-xs text-slate-500 font-medium">
                Deposit: {formatPrice(room.deposit)}
              </span>
            ) : null}
          </div>

          {/* Title */}
          <Link to={`/rooms/${listing.id}`}>
            <h3 className="text-sm font-bold text-slate-800 line-clamp-2 hover:text-brand-600 transition-colors mb-2">
              {listing.title}
            </h3>
          </Link>

          {/* Location & Distance */}
          <div className="flex items-center text-xs text-slate-500 mb-2.5 gap-1 truncate">
            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="font-bold text-brand-700 bg-brand-50 px-1.5 py-0.5 rounded text-[11px] shrink-0">
              {listing.distance_km} km from GCOEN
            </span>
            <span className="truncate">{listing.location}</span>
          </div>

          {/* Facilities Preview */}
          {room?.facilities && room.facilities.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-3">
              {room.facilities.slice(0, 3).map((facility, i) => (
                <span
                  key={i}
                  className="text-[11px] font-medium bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md flex items-center gap-1"
                >
                  <Check className="w-3 h-3 text-emerald-600" /> {facility}
                </span>
              ))}
              {room.facilities.length > 3 && (
                <span className="text-[10px] text-slate-400 self-center">
                  +{room.facilities.length - 3} more
                </span>
              )}
            </div>
          )}
        </div>

        {/* Bottom Details & CTA */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs text-slate-600 font-semibold">
            <Users className="w-3.5 h-3.5 text-slate-400" />
            <span>{room?.occupants || 1} sharing</span>
          </div>

          <Link
            to={`/rooms/${listing.id}`}
            className="inline-flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-xl bg-purple-600 text-white hover:bg-purple-700 shadow-sm transition-all"
          >
            <span>View Room</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
};
