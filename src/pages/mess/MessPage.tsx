import React, { useState, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useData } from '../../contexts/DataContext';
import { MessCard } from '../../components/cards/MessCard';
import { EmptyState } from '../../components/common/EmptyState';
import {
  UtensilsCrossed,
  Search,
  Filter,
  PlusCircle,
  Clock,
  Sparkles,
  MapPin
} from 'lucide-react';

export const MessPage: React.FC = () => {
  const { listings } = useData();
  const [searchQuery, setSearchQuery] = useState('');
  const [foodType, setFoodType] = useState<string>('all');
  const [maxPrice, setMaxPrice] = useState<number>(3500);

  const filteredMesses = useMemo(() => {
    return listings
      .filter((item) => {
        if (item.listing_type !== 'mess' || item.status !== 'approved') return false;

        const mess = item.mess;
        if (!mess) return false;

        if (foodType !== 'all' && mess.food_type !== foodType) return false;
        if (item.price > maxPrice) return false;

        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchName = item.title.toLowerCase().includes(q);
          const matchLoc = item.location.toLowerCase().includes(q);
          const matchDesc = item.description?.toLowerCase().includes(q);
          if (!matchName && !matchLoc && !matchDesc) return false;
        }

        return true;
      })
      .sort((a, b) => (b.average_rating || 0) - (a.average_rating || 0));
  }, [listings, foodType, maxPrice, searchQuery]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Banner */}
      <div className="bg-gradient-to-r from-amber-800 via-orange-800 to-slate-900 text-white rounded-3xl p-6 sm:p-8 relative overflow-hidden shadow-lg">
        <div className="relative z-10 max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/30 text-xs font-semibold text-amber-200">
            <UtensilsCrossed className="w-3.5 h-3.5" /> GCOEN Student Mess & Tiffin Hub
          </div>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
            Student Mess & Meal Plans
          </h1>
          <p className="text-xs sm:text-sm text-slate-300">
            Nutritious Maharashtrian & North Indian food, flexible monthly student passes, and door-to-door hostel tiffins.
          </p>
          <div className="pt-2">
            <Link
              to="/mess-owner/profile"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-600 text-white shadow transition-all active:scale-95"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Register Your Mess / Tiffin</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by mess name, Saoji, Pure Veg, Khapri station..."
              className="w-full pl-10 pr-3 py-2.5 bg-white rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500 shadow-xs"
            />
          </div>

          <div className="flex items-center gap-1.5 text-xs">
            {['all', 'Pure Veg', 'Veg & Non-Veg'].map((type) => (
              <button
                key={type}
                onClick={() => setFoodType(type)}
                className={`px-3.5 py-2 rounded-xl font-semibold whitespace-nowrap transition-colors ${
                  foodType === type
                    ? 'bg-amber-600 text-white shadow-xs'
                    : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                {type === 'all' ? 'All Cuisines' : type}
              </button>
            ))}
          </div>
        </div>

        {/* Max Monthly Price Filter */}
        <div className="bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between text-xs">
          <div className="flex items-center gap-3">
            <span className="font-semibold text-slate-600">Max Monthly Subscription:</span>
            <span className="font-bold text-amber-800">₹{maxPrice}/mo</span>
            <input
              type="range"
              min="1800"
              max="3500"
              step="100"
              value={maxPrice}
              onChange={(e) => setMaxPrice(parseInt(e.target.value))}
              className="w-32 accent-amber-600 cursor-pointer"
            />
          </div>

          <span className="text-slate-500">
            <strong>{filteredMesses.length}</strong> messes found
          </span>
        </div>
      </div>

      {/* Grid */}
      {filteredMesses.length === 0 ? (
        <EmptyState
          icon={UtensilsCrossed}
          title={listings.filter((l) => l.listing_type === 'mess' && l.status === 'approved').length === 0 ? "No mess listings available yet." : "No messes found"}
          description={
            listings.filter((l) => l.listing_type === 'mess' && l.status === 'approved').length === 0
              ? "Be the first mess provider to list a tiffin or meal service for GCOEN students."
              : "No mess or tiffin centers match your filter. Try adjusting monthly price or cuisine type."
          }
          actionText={
            listings.filter((l) => l.listing_type === 'mess' && l.status === 'approved').length === 0
              ? "Register a Mess"
              : "Reset Mess Filters"
          }
          onAction={() => {
            if (listings.filter((l) => l.listing_type === 'mess' && l.status === 'approved').length === 0) {
              window.location.href = '/mess-owner/profile';
            } else {
              setFoodType('all');
              setMaxPrice(3500);
              setSearchQuery('');
            }
          }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredMesses.map((mess) => (
            <MessCard key={mess.id} listing={mess} />
          ))}
        </div>
      )}
    </div>
  );
};
