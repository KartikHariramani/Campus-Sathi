import React from 'react';
import { Link } from 'react-router-dom';
import { useData } from '../../contexts/DataContext';
import { MarketplaceCard } from '../../components/cards/MarketplaceCard';
import { RoomCard } from '../../components/cards/RoomCard';
import { MessCard } from '../../components/cards/MessCard';
import { EmptyState } from '../../components/common/EmptyState';
import { Heart, ArrowLeft, Trash2 } from 'lucide-react';

export const SavedListingsPage: React.FC = () => {
  const { listings, favorites } = useData();

  const savedListings = listings.filter((l) => favorites.includes(l.id));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Heart className="w-6 h-6 text-rose-500 fill-rose-500" />
            <span>Saved Listings</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Bookmarked rooms, mess plans, and marketplace items for quick access
          </p>
        </div>
        <span className="text-xs font-bold text-slate-700 bg-white px-3 py-1.5 rounded-xl border border-slate-200 shadow-xs">
          {savedListings.length} Saved
        </span>
      </div>

      {savedListings.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="You haven't saved anything yet."
          description="Click the heart icon on any marketplace item, room, or mess to save it here for later."
          actionText="Explore Campus Sathi"
          onAction={() => (window.location.href = '/explore')}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {savedListings.map((item) => {
            if (item.listing_type === 'room') {
              return <RoomCard key={item.id} listing={item} />;
            }
            if (item.listing_type === 'mess') {
              return <MessCard key={item.id} listing={item} />;
            }
            return <MarketplaceCard key={item.id} listing={item} />;
          })}
        </div>
      )}
    </div>
  );
};
