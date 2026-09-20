import React, { useState, useMemo } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { useData } from '../../contexts/DataContext';
import { MarketplaceCard } from '../../components/cards/MarketplaceCard';
import { EmptyState } from '../../components/common/EmptyState';
import { ContactSellerModal } from '../../components/inquiry/ContactSellerModal';
import { Listing, TransactionType } from '../../types';
import {
  Search,
  PlusCircle,
  ShoppingBag,
  RefreshCw,
  Tag,
  SlidersHorizontal,
  X,
  Filter,
  Sparkles
} from 'lucide-react';

export const MarketplacePage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { listings } = useData();

  const typeParam = (searchParams.get('type') as TransactionType | 'all') || 'all';
  const categoryParam = searchParams.get('category') || 'all';

  const [activeTab, setActiveTab] = useState<string>(typeParam);
  const [selectedCategory, setSelectedCategory] = useState<string>(categoryParam);
  const [selectedCondition, setSelectedCondition] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [maxPrice, setMaxPrice] = useState<number>(6000);
  const [selectedListingForContact, setSelectedListingForContact] = useState<Listing | null>(null);

  const categories = [
    { label: 'All Items', value: 'all' },
    { label: 'Study & Books', value: 'Study & Books' },
    { label: 'Furniture & Living', value: 'Furniture & Living' },
    { label: 'Electronics & Gadgets', value: 'Electronics & Gadgets' },
    { label: 'Cycles & Transport', value: 'Cycles & Transport' },
    { label: 'Lab & Engineering Tools', value: 'Lab & Engineering Tools' },
    { label: 'Hostel & Appliances', value: 'Hostel & Room Appliances' },
  ];

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    setSearchParams(prev => {
      if (tab === 'all') prev.delete('type');
      else prev.set('type', tab);
      return prev;
    });
  };

  const marketplaceItems = useMemo(() => {
    return listings
      .filter((item) => {
        if (item.listing_type !== 'marketplace' || item.status !== 'approved') {
          return false;
        }

        // Buy vs Rent tab
        if (activeTab === 'sell' && item.marketplace?.transaction_type !== 'sell') return false;
        if (activeTab === 'rent' && item.marketplace?.transaction_type !== 'rent') return false;

        // Category
        if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;

        // Condition
        if (selectedCondition !== 'all' && item.marketplace?.condition !== selectedCondition) {
          return false;
        }

        // Price
        if (item.price > maxPrice) return false;

        // Query
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchTitle = item.title.toLowerCase().includes(q);
          const matchDesc = item.description?.toLowerCase().includes(q);
          const matchModel = item.marketplace?.brand_or_model?.toLowerCase().includes(q);
          if (!matchTitle && !matchDesc && !matchModel) return false;
        }

        return true;
      })
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }, [listings, activeTab, selectedCategory, selectedCondition, maxPrice, searchQuery]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Banner Header */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white rounded-3xl p-6 sm:p-8 relative overflow-hidden shadow-lg">
        <div className="relative z-10 max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-xs font-semibold text-blue-200">
            <ShoppingBag className="w-3.5 h-3.5" /> GCOEN Peer-to-Peer Marketplace
          </div>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
            Student Marketplace
          </h1>
          <p className="text-xs sm:text-sm text-slate-300">
            Buy gently-used college gear from graduating seniors or rent tools & electronics affordably by the day or week.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to="/sell"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-brand-500 hover:bg-brand-600 text-white shadow transition-all active:scale-95"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Sell Your Item</span>
            </Link>
            <Link
              to="/rent"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-600 text-white shadow transition-all active:scale-95"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Put Item on Rent</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Tabs & Search */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Buy vs Rent Tabs */}
          <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-2xl w-fit">
            <button
              onClick={() => handleTabChange('all')}
              className={`px-4 py-2 text-xs font-bold rounded-xl transition-all ${
                activeTab === 'all'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All Items
            </button>
            <button
              onClick={() => handleTabChange('sell')}
              className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl transition-all ${
                activeTab === 'sell'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Tag className="w-3.5 h-3.5" />
              <span>Buy (For Sale)</span>
            </button>
            <button
              onClick={() => handleTabChange('rent')}
              className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl transition-all ${
                activeTab === 'rent'
                  ? 'bg-amber-500 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Rent Equipment</span>
            </button>
          </div>

          {/* Search box */}
          <div className="relative flex-1 sm:max-w-xs">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search table, bicycle, books..."
              className="w-full pl-9 pr-3 py-2 bg-white rounded-xl border border-slate-200 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
        </div>

        {/* Categories Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {categories.map((c) => (
            <button
              key={c.value}
              onClick={() => setSelectedCategory(c.value)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${
                selectedCategory === c.value
                  ? 'bg-slate-900 text-white font-semibold'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        {/* Filter bar: Condition & Max Price */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200/80 text-xs">
          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-slate-600">Condition:</span>
              <select
                value={selectedCondition}
                onChange={(e) => setSelectedCondition(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1 font-medium text-slate-800 focus:outline-none"
              >
                <option value="all">All Conditions</option>
                <option value="Brand New">Brand New</option>
                <option value="Like New">Like New</option>
                <option value="Used - Good Condition">Used - Good Condition</option>
                <option value="Used - Fair Condition">Used - Fair Condition</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <span className="font-semibold text-slate-600">Max Price:</span>
              <span className="font-bold text-brand-700">₹{maxPrice}</span>
              <input
                type="range"
                min="200"
                max="6000"
                step="100"
                value={maxPrice}
                onChange={(e) => setMaxPrice(parseInt(e.target.value))}
                className="w-24 accent-brand-600 cursor-pointer"
              />
            </div>
          </div>

          <div className="text-slate-500">
            <strong>{marketplaceItems.length}</strong> items available
          </div>
        </div>
      </div>

      {/* Grid */}
      {marketplaceItems.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title={listings.filter((l) => l.listing_type === 'marketplace' && l.status === 'approved').length === 0 ? "No listings yet" : "No marketplace items found"}
          description={
            listings.filter((l) => l.listing_type === 'marketplace' && l.status === 'approved').length === 0
              ? "Be the first student to sell or rent an item."
              : "No student items match your current filters. Try resetting category or price range."
          }
          actionText={
            listings.filter((l) => l.listing_type === 'marketplace' && l.status === 'approved').length === 0
              ? "Sell an Item"
              : "Reset Filters"
          }
          onAction={() => {
            if (listings.filter((l) => l.listing_type === 'marketplace' && l.status === 'approved').length === 0) {
              navigate('/sell');
            } else {
              setActiveTab('all');
              setSelectedCategory('all');
              setSelectedCondition('all');
              setMaxPrice(6000);
              setSearchQuery('');
            }
          }}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {marketplaceItems.map((item) => (
            <MarketplaceCard
              key={item.id}
              listing={item}
              onContact={setSelectedListingForContact}
            />
          ))}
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
