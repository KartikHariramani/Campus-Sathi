import React, { useState, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useData } from '../../contexts/DataContext';
import { RoomCard } from '../../components/cards/RoomCard';
import { EmptyState } from '../../components/common/EmptyState';
import {
  Home,
  PlusCircle,
  Search,
  Filter,
  Check,
  Building,
  Users,
  MapPin,
  Sparkles
} from 'lucide-react';

export const RoomsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { listings } = useData();

  const [searchQuery, setSearchQuery] = useState('');
  const [propertyType, setPropertyType] = useState<string>('all');
  const [genderPref, setGenderPref] = useState<string>('all');
  const [furnishing, setFurnishing] = useState<string>('all');
  const [maxRent, setMaxRent] = useState<number>(12000);
  const [selectedFacility, setSelectedFacility] = useState<string>('all');

  const facilityOptions = [
    'High Speed WiFi',
    'RO Drinking Water',
    'Power Backup',
    'Attached Bathroom',
    'Cooler',
    'Mess Included',
    'CCTV Security',
    'Washing Machine',
  ];

  const filteredRooms = useMemo(() => {
    return listings
      .filter((item) => {
        if (item.listing_type !== 'room' || item.status !== 'approved') return false;

        const room = item.room;
        if (!room) return false;

        if (propertyType !== 'all' && room.property_type !== propertyType) return false;
        if (genderPref !== 'all' && room.gender_preference !== genderPref && room.gender_preference !== 'Any') return false;
        if (furnishing !== 'all' && room.furnishing !== furnishing) return false;
        if (item.price > maxRent) return false;

        if (selectedFacility !== 'all' && !room.facilities?.includes(selectedFacility)) {
          return false;
        }

        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchTitle = item.title.toLowerCase().includes(q);
          const matchLoc = item.location.toLowerCase().includes(q);
          const matchDesc = item.description?.toLowerCase().includes(q);
          if (!matchTitle && !matchLoc && !matchDesc) return false;
        }

        return true;
      })
      .sort((a, b) => a.distance_km - b.distance_km);
  }, [listings, propertyType, genderPref, furnishing, maxRent, selectedFacility, searchQuery]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-purple-900 via-indigo-900 to-slate-900 text-white rounded-3xl p-6 sm:p-8 relative overflow-hidden shadow-lg">
        <div className="relative z-10 max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/20 border border-purple-400/30 text-xs font-semibold text-purple-200">
            <Home className="w-3.5 h-3.5" /> GCOEN Khapri Accommodation Directory
          </div>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
            Rooms, PGs & Hostels Near Campus
          </h1>
          <p className="text-xs sm:text-sm text-slate-300">
            Find safe, student-friendly rooms, boys/girls PGs, and shared flats within walking distance of GCOEN college gate.
          </p>
          <div className="pt-2">
            <Link
              to="/owner/listings/new"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-purple-600 hover:bg-purple-700 text-white shadow transition-all active:scale-95"
            >
              <PlusCircle className="w-4 h-4" />
              <span>List Your Property / PG</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="space-y-4">
        {/* Search Bar & Property Types */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by area, Khapri station, MIHAN, 2-sharing..."
              className="w-full pl-10 pr-3 py-2.5 bg-white rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 shadow-xs"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
            {['all', 'PG', 'Hostel', 'Room', 'Flat'].map((type) => (
              <button
                key={type}
                onClick={() => setPropertyType(type)}
                className={`px-3.5 py-2 rounded-xl font-semibold capitalize whitespace-nowrap transition-colors ${
                  propertyType === type
                    ? 'bg-purple-600 text-white shadow-xs'
                    : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                {type === 'all' ? 'All Types' : type}
              </button>
            ))}
          </div>
        </div>

        {/* Detailed Filters Panel */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          {/* Gender Filter */}
          <div>
            <label className="block text-slate-600 font-semibold mb-1">Gender Preference</label>
            <select
              value={genderPref}
              onChange={(e) => setGenderPref(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 font-medium text-slate-800 focus:outline-none"
            >
              <option value="all">Any Gender / All</option>
              <option value="Boys">Boys PG / Hostel Only</option>
              <option value="Girls">Girls PG / Hostel Only</option>
            </select>
          </div>

          {/* Furnishing */}
          <div>
            <label className="block text-slate-600 font-semibold mb-1">Furnishing</label>
            <select
              value={furnishing}
              onChange={(e) => setFurnishing(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 font-medium text-slate-800 focus:outline-none"
            >
              <option value="all">Any Furnishing</option>
              <option value="Fully Furnished">Fully Furnished</option>
              <option value="Semi Furnished">Semi Furnished</option>
              <option value="Unfurnished">Unfurnished</option>
            </select>
          </div>

          {/* Key Facility */}
          <div>
            <label className="block text-slate-600 font-semibold mb-1">Key Facility</label>
            <select
              value={selectedFacility}
              onChange={(e) => setSelectedFacility(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 font-medium text-slate-800 focus:outline-none"
            >
              <option value="all">All Facilities</option>
              {facilityOptions.map((fac) => (
                <option key={fac} value={fac}>
                  {fac}
                </option>
              ))}
            </select>
          </div>

          {/* Max Monthly Rent */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-slate-600 font-semibold">Max Rent</label>
              <span className="font-bold text-purple-700">₹{maxRent}/mo</span>
            </div>
            <input
              type="range"
              min="2000"
              max="12000"
              step="500"
              value={maxRent}
              onChange={(e) => setMaxRent(parseInt(e.target.value))}
              className="w-full accent-purple-600 cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Grid */}
      {filteredRooms.length === 0 ? (
        <EmptyState
          icon={Home}
          title={listings.filter((l) => l.listing_type === 'room' && l.status === 'approved').length === 0 ? "No rooms available yet." : "No accommodations found"}
          description={
            listings.filter((l) => l.listing_type === 'room' && l.status === 'approved').length === 0
              ? "Be the first property owner to list a room, PG or hostel near GCOEN."
              : "We couldn't find any rooms or PGs matching your current criteria. Try adjusting your budget or gender preference."
          }
          actionText={
            listings.filter((l) => l.listing_type === 'room' && l.status === 'approved').length === 0
              ? "List a Room / PG"
              : "Reset Room Filters"
          }
          onAction={() => {
            if (listings.filter((l) => l.listing_type === 'room' && l.status === 'approved').length === 0) {
              window.location.href = '/owner/listings/new';
            } else {
              setPropertyType('all');
              setGenderPref('all');
              setFurnishing('all');
              setMaxRent(12000);
              setSelectedFacility('all');
              setSearchQuery('');
            }
          }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRooms.map((room) => (
            <RoomCard key={room.id} listing={room} />
          ))}
        </div>
      )}
    </div>
  );
};
