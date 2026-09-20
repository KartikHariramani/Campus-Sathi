import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useData } from '../contexts/DataContext';
import { MarketplaceCard } from '../components/cards/MarketplaceCard';
import { RoomCard } from '../components/cards/RoomCard';
import { MessCard } from '../components/cards/MessCard';
import { ContactSellerModal } from '../components/inquiry/ContactSellerModal';
import { Listing } from '../types';
import {
  Search,
  Home,
  UtensilsCrossed,
  ShoppingBag,
  RefreshCw,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Users,
  Compass,
  CheckCircle2,
  BookOpen,
  Building
} from 'lucide-react';

export const HomePage: React.FC = () => {
  const { listings } = useData();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedListingForContact, setSelectedListingForContact] = useState<Listing | null>(null);

  const approvedListings = listings.filter((l) => l.status === 'approved');

  // Dynamic counts from real database records
  const roomCount = approvedListings.filter((l) => l.listing_type === 'room').length;
  const messCount = approvedListings.filter((l) => l.listing_type === 'mess').length;
  const sellCount = approvedListings.filter((l) => l.listing_type === 'marketplace' && l.marketplace?.transaction_type === 'sell').length;
  const rentCount = approvedListings.filter((l) => l.listing_type === 'marketplace' && l.marketplace?.transaction_type === 'rent').length;

  // Categorized slices
  const recommendedItems = approvedListings.filter((l) => l.is_featured).slice(0, 4);
  const marketplaceItems = approvedListings
    .filter((l) => l.listing_type === 'marketplace' && l.marketplace?.transaction_type === 'sell')
    .slice(0, 4);
  const rentalItems = approvedListings
    .filter((l) => l.listing_type === 'marketplace' && l.marketplace?.transaction_type === 'rent')
    .slice(0, 4);
  const roomItems = approvedListings.filter((l) => l.listing_type === 'room').slice(0, 3);
  const messItems = approvedListings.filter((l) => l.listing_type === 'mess').slice(0, 3);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/explore?q=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/explore');
    }
  };

  const quickCategories = [
    {
      title: 'Rooms / PG',
      desc: 'Boys & Girls Hostels near GCOEN',
      icon: Home,
      path: '/rooms',
      color: 'from-blue-600 to-indigo-700',
      tag: roomCount > 0 ? `${roomCount} Available` : 'Explore Rooms',
    },
    {
      title: 'Mess & Food',
      desc: 'Homely Maharashtrian & Veg/Non-Veg',
      icon: UtensilsCrossed,
      path: '/mess',
      color: 'from-amber-500 to-orange-600',
      tag: messCount > 0 ? `${messCount} Messes` : 'Explore Mess',
    },
    {
      title: 'Buy From Students',
      desc: 'Study tables, books, cycles, drafters',
      icon: ShoppingBag,
      path: '/marketplace?type=sell',
      color: 'from-emerald-600 to-teal-700',
      tag: sellCount > 0 ? `${sellCount} Items` : 'Browse Items',
    },
    {
      title: 'Rent Equipment',
      desc: 'Projectors, cameras, cycles & tools',
      icon: RefreshCw,
      path: '/marketplace?type=rent',
      color: 'from-purple-600 to-violet-800',
      tag: rentCount > 0 ? `${rentCount} Rentals` : 'Daily & Weekly',
    },
  ];

  return (
    <div className="space-y-12 pb-16">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-900 via-brand-950 to-slate-900 text-white pt-12 pb-20 sm:pt-16 sm:pb-24 px-4 sm:px-6 lg:px-8">
        {/* Subtle background glow effect */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-20">
          <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-brand-400 blur-3xl" />
          <div className="absolute top-1/2 -right-40 w-96 h-96 rounded-full bg-amber-400 blur-3xl" />
        </div>

        <div className="relative max-w-4xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-800/80 border border-brand-700/60 backdrop-blur-md text-xs font-semibold text-brand-200">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Official Student Platform for GCOEN Khapri, Nagpur</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight">
            Find it. Sell it.{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-brand-300 to-emerald-300">
              Rent it. Share it.
            </span>
          </h1>

          <p className="text-sm sm:text-lg text-slate-300 max-w-2xl mx-auto font-normal leading-relaxed">
            Everything students need around their campus — verified accommodation, daily mess food, and a trusted student-to-student marketplace.
          </p>

          {/* MAIN SEARCH BAR */}
          <form
            onSubmit={handleSearchSubmit}
            className="max-w-2xl mx-auto relative flex items-center bg-white rounded-2xl p-1.5 shadow-2xl border border-white/20"
          >
            <div className="pl-3 pr-2 text-slate-400">
              <Search className="w-5 h-5" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search rooms, mess, study tables, books, cycles, electronics..."
              className="flex-1 text-xs sm:text-sm text-slate-900 bg-transparent py-2.5 px-2 focus:outline-none placeholder:text-slate-400 font-medium"
            />
            <button
              type="submit"
              className="px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white text-xs sm:text-sm font-bold rounded-xl shadow-md transition-all active:scale-95"
            >
              Search
            </button>
          </form>

          {/* Quick search pills */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-2 text-xs text-slate-400">
            <span className="font-semibold text-slate-300">Popular:</span>
            {['Study Table', 'Boys PG near GCOEN', 'Pure Veg Mess', 'Cycle for Rent', 'EG Drafter', 'Casio 991EX'].map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => navigate(`/explore?q=${encodeURIComponent(tag)}`)}
                className="bg-white/10 hover:bg-white/20 text-slate-200 px-2.5 py-1 rounded-full border border-white/10 transition-colors"
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 4 CORE CATEGORY TILES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-14 sm:-mt-16 relative z-20">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {quickCategories.map((cat) => {
            const Icon = cat.icon;
            return (
              <Link
                key={cat.title}
                to={cat.path}
                className="group relative bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/90 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col justify-between overflow-hidden hover:-translate-y-1"
              >
                <div className="space-y-3">
                  <div
                    className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${cat.color} text-white flex items-center justify-center shadow-md`}
                  >
                    <Icon className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-brand-700 bg-brand-50 px-2 py-0.5 rounded-full uppercase tracking-wider">
                      {cat.tag}
                    </span>
                    <h3 className="text-base sm:text-lg font-bold text-slate-900 mt-2 group-hover:text-brand-600 transition-colors">
                      {cat.title}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                      {cat.desc}
                    </p>
                  </div>
                </div>

                <div className="pt-4 mt-2 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-brand-600">
                  <span>Browse Category</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* RECOMMENDED NEAR GCOEN */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-brand-600" />
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                Recommended Near GCOEN
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Top-rated accommodation, mess and verified student listings within 1 km
            </p>
          </div>
          <Link
            to="/explore"
            className="text-xs sm:text-sm font-bold text-brand-600 hover:text-brand-800 flex items-center gap-1"
          >
            <span>View All</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {recommendedItems.map((item) => {
            if (item.listing_type === 'room') return <RoomCard key={item.id} listing={item} />;
            if (item.listing_type === 'mess') return <MessCard key={item.id} listing={item} />;
            return (
              <MarketplaceCard
                key={item.id}
                listing={item}
                onContact={setSelectedListingForContact}
              />
            );
          })}
        </div>
      </section>

      {/* BUY FROM STUDENTS (CORE MARKETPLACE) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-blue-50/70 via-indigo-50/50 to-white rounded-3xl p-6 sm:p-8 border border-blue-100">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[11px] font-bold uppercase mb-2">
                <ShoppingBag className="w-3.5 h-3.5" /> Student-to-Student
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                Buy From Fellow Students
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Save money on study desks, semester textbooks, bicycles, calculators and room coolers
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Link
                to="/sell"
                className="px-4 py-2 rounded-xl text-xs font-bold bg-brand-600 text-white hover:bg-brand-700 shadow-sm transition-all"
              >
                + Sell Your Item
              </Link>
              <Link
                to="/marketplace?type=sell"
                className="text-xs font-bold text-slate-700 hover:text-brand-600"
              >
                View {sellCount > 0 ? `${sellCount} Items` : 'Marketplace'} →
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {marketplaceItems.map((item) => (
              <MarketplaceCard
                key={item.id}
                listing={item}
                onContact={setSelectedListingForContact}
              />
            ))}
          </div>
        </div>
      </section>

      {/* STUDENT RENTALS SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                Student Rentals — Pay by Day or Week
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Rent projectors for presentations, cameras for fests, and cycles for daily commutes
            </p>
          </div>
          <Link
            to="/marketplace?type=rent"
            className="text-xs sm:text-sm font-bold text-amber-700 hover:text-amber-900 flex items-center gap-1"
          >
            <span>Browse {rentCount > 0 ? `${rentCount} Rentals` : 'Rentals'}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {rentalItems.map((item) => (
            <MarketplaceCard
              key={item.id}
              listing={item}
              onContact={setSelectedListingForContact}
            />
          ))}
        </div>
      </section>

      {/* ROOMS & PG SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-purple-600" />
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                Rooms, PGs & Hostels
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Verified boy & girl accommodations around Khapri, MIHAN and Wardha Road
            </p>
          </div>
          <Link
            to="/rooms"
            className="text-xs sm:text-sm font-bold text-brand-600 hover:text-brand-800 flex items-center gap-1"
          >
            <span>All {roomCount > 0 ? `${roomCount} Rooms` : 'Rooms'}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {roomItems.map((item) => (
            <RoomCard key={item.id} listing={item} />
          ))}
        </div>
      </section>

      {/* POPULAR MESSES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-orange-500" />
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                Popular Student Mess & Tiffin Services
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Homely nutritious meals, monthly student subscriptions, and door delivery
            </p>
          </div>
          <Link
            to="/mess"
            className="text-xs sm:text-sm font-bold text-amber-700 hover:text-amber-900 flex items-center gap-1"
          >
            <span>All {messCount > 0 ? `${messCount} Mess Plans` : 'Mess Plans'}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {messItems.map((item) => (
            <MessCard key={item.id} listing={item} />
          ))}
        </div>
      </section>

      {/* HOW CAMPUS SATHI WORKS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <div className="bg-slate-900 text-white rounded-3xl p-8 sm:p-12 relative overflow-hidden">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-400 bg-brand-900/60 px-3 py-1 rounded-full">
              Seamless Student Journey
            </span>
            <h2 className="text-2xl sm:text-4xl font-black mt-3 tracking-tight">
              How Campus Sathi Works
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-2">
              Connecting senior and junior engineering scholars across GCOEN in 4 easy steps
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                step: '01',
                title: 'Discover',
                desc: 'Browse rooms, daily mess menus, or student items near Khapri with real filters.',
                icon: Compass,
              },
              {
                step: '02',
                title: 'Connect',
                desc: 'Click “Contact Seller” to initiate an instant inquiry thread directly with the owner.',
                icon: Users,
              },
              {
                step: '03',
                title: 'Buy / Rent',
                desc: 'Inspect items safely on campus and collect keys or study gear without middleman fees.',
                icon: CheckCircle2,
              },
              {
                step: '04',
                title: 'Share & Review',
                desc: 'Pass on your belongings when graduating and leave genuine reviews for your fellow juniors.',
                icon: Sparkles,
              },
            ].map((s) => {
              const Icon = s.icon;
              return (
                <div
                  key={s.step}
                  className="bg-slate-800/80 border border-slate-700/80 rounded-2xl p-6 relative group hover:border-brand-500/50 transition-colors"
                >
                  <span className="text-3xl font-black text-slate-700 group-hover:text-brand-400/50 transition-colors">
                    {s.step}
                  </span>
                  <div className="w-10 h-10 rounded-xl bg-brand-600/20 text-brand-400 flex items-center justify-center my-3">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h4 className="text-base font-bold text-white mb-1.5">{s.title}</h4>
                  <p className="text-xs text-slate-400 leading-relaxed">{s.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Inquiry Modal */}
      <ContactSellerModal
        isOpen={Boolean(selectedListingForContact)}
        onClose={() => setSelectedListingForContact(null)}
        listing={selectedListingForContact}
      />
    </div>
  );
};
