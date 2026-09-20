import React, { useState, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useData } from '../contexts/DataContext';
import { MarketplaceCard } from '../components/cards/MarketplaceCard';
import { RoomCard } from '../components/cards/RoomCard';
import { MessCard } from '../components/cards/MessCard';
import { EmptyState } from '../components/common/EmptyState';
import { ContactSellerModal } from '../components/inquiry/ContactSellerModal';
import { Listing, ListingType } from '../types';
import {
  Search,
  Filter,
  SlidersHorizontal,
  Home,
  UtensilsCrossed,
  ShoppingBag,
  RefreshCw,
  X,
  MapPin,
  Sparkles
} from 'lucide-react';

export const ExplorePage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { listings } = useData();

  const queryParam = searchParams.get('q') || '';
  const typeParam = (searchParams.get('type') as ListingType | 'all' | 'rent') || 'all';

  const [searchQuery, setSearchQuery] = useState(queryParam);
  const [activeType, setActiveType] = useState<string>(typeParam);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [maxDistance, setMaxDistance] = useState<number>(3);
  const [sortBy, setSortBy] = useState<'latest' | 'price_low' | 'price_high' | 'distance'>('latest');
  const [selectedListingForContact, setSelectedListingForContact] = useState<Listing | null>(null);

  // Sync state with URL params
  const handleTypeChange = (type: string) => {
    setActiveType(type);
    setSearchParams(prev => {
      if (type === 'all') prev.delete('type');
      else prev.set('type', type);
      return prev;
    });
  };

  const filteredListings = useMemo(() => {
    return listings.filter((item) => {
      // Must be approved
      if (item.status !== 'approved') return false;

      // Filter by Type
      if (activeType === 'rent') {
        if (item.listing_type !== 'marketplace' || item.marketplace?.transaction_type !== 'rent') {
          return false;
        }
      } else if (activeType !== 'all') {
        if (item.listing_type !== activeType) return false;
      }

      // Filter by Category
      if (selectedCategory !== 'all' && item.category !== selectedCategory) {
        return false;
      }

      // Filter by Distance
      if (item.distance_km > maxDistance) {
        return false;
      }

      // Filter by Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = item.title.toLowerCase().includes(q);
        const matchDesc = item.description?.toLowerCase().includes(q);
        const matchCategory = item.category.toLowerCase().includes(q);
        const matchLocation = item.location.toLowerCase().includes(q);
        if (!matchTitle && !matchDesc && !matchCategory && !matchLocation) {
          return false;
        }
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === 'price_low') return a.price - b.price;
      if (sortBy === 'price_high') return b.price - a.price;
      if (sortBy === 'distance') return a.distance_km - b.distance_km;
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });
  }, [listings, activeType, selectedCategory, maxDistance, searchQuery, sortBy]);

  const categories = Array.from(new Set(listings.map((l) => l.category)));

  const handleClearFilters = () => {
    setSearchQuery('');
    setActiveType('all');
    setSelectedCategory('all');
    setMaxDistance(3);
    setSortBy('latest');
    setSearchParams({});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header & Main Search */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Explore Campus Sathi
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Search all student marketplace listings, rooms/PGs, and messes around GCOEN Khapri
            </p>
          </div>
          <div className="text-xs text-slate-500 bg-white px-3 py-1.5 rounded-xl border border-slate-200/80 shadow-xs self-start sm:self-auto">
            Showing <strong className="text-slate-900">{filteredListings.length}</strong> verified listings
          </div>
        </div>

        {/* Search & Type Bar */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by keywords, book name, PG facility, mess food type..."
              className="w-full pl-10 pr-10 py-2.5 bg-white rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 shadow-xs"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Sort dropdown */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="bg-white border border-slate-200 rounded-xl px-3 py-2.5 text-xs sm:text-sm font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-500 shadow-xs"
          >
            <option value="latest">Latest First</option>
            <option value="price_low">Price: Low to High</option>
            <option value="price_high">Price: High to Low</option>
            <option value="distance">Distance from College</option>
          </select>
        </div>

        {/* Type Switcher Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs font-semibold">
          {[
            { label: 'All Listings', value: 'all', icon: Sparkles },
            { label: 'Student Marketplace', value: 'marketplace', icon: ShoppingBag },
            { label: 'Rentals Only', value: 'rent', icon: RefreshCw },
            { label: 'Rooms & PG', value: 'room', icon: Home },
            { label: 'Mess & Food', value: 'mess', icon: UtensilsCrossed },
          ].map((tab) => {
            const Icon = tab.icon;
            const isSelected = activeType === tab.value;
            return (
              <button
                key={tab.value}
                onClick={() => handleTypeChange(tab.value)}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl border whitespace-nowrap transition-all ${
                  isSelected
                    ? 'bg-brand-600 border-brand-600 text-white shadow-sm'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Secondary Filters Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-xs text-xs">
          {/* Category Pill filter */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-slate-600">Category:</span>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1 text-xs font-medium text-slate-800 focus:outline-none focus:ring-1 focus:ring-brand-500"
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Distance Slider */}
          <div className="flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5 text-brand-600" />
            <span className="text-slate-600 font-semibold">Max Distance:</span>
            <span className="font-bold text-brand-700">{maxDistance} km</span>
            <input
              type="range"
              min="0.3"
              max="5"
              step="0.2"
              value={maxDistance}
              onChange={(e) => setMaxDistance(parseFloat(e.target.value))}
              className="w-24 accent-brand-600 cursor-pointer"
            />
          </div>

          {(searchQuery || selectedCategory !== 'all' || activeType !== 'all' || maxDistance < 3) && (
            <button
              onClick={handleClearFilters}
              className="text-xs font-semibold text-rose-600 hover:text-rose-800 underline"
            >
              Clear All Filters
            </button>
          )}
        </div>
      </div>

      {/* Listings Grid */}
      {filteredListings.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No listings found"
          description="We couldn't find any listings matching your search filters. Try widening your distance or searching with different terms."
          actionText="Clear Filters"
          onAction={handleClearFilters}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredListings.map((item) => {
            if (item.listing_type === 'room') {
              return <RoomCard key={item.id} listing={item} />;
            }
            if (item.listing_type === 'mess') {
              return <MessCard key={item.id} listing={item} />;
            }
            return (
              <MarketplaceCard
                key={item.id}
                listing={item}
                onContact={setSelectedListingForContact}
              />
            );
          })}
        </div>
      )}

      {/* Inquiry Modal */}
      <ContactSellerModal
        isOpen={Boolean(selectedListingForContact)}
        onClose={() => setSelectedListingForContact(null)}
        listing={selectedListingForContact}
      />
    </div>
  );
};
