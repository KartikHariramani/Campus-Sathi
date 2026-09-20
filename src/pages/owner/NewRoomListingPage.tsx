import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useData } from '../../contexts/DataContext';
import { useAuth } from '../../contexts/AuthContext';
import { RoomDetails } from '../../types';
import {
  Building,
  PlusCircle,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Trash2,
  Sparkles
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { ImageUploader } from '../../components/common/ImageUploader';

export const NewRoomListingPage: React.FC = () => {
  const { addListing } = useData();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [propertyType, setPropertyType] = useState<RoomDetails['property_type']>('PG');
  const [rent, setRent] = useState<number>(3500);
  const [deposit, setDeposit] = useState<number>(4000);
  const [location, setLocation] = useState('Near Khapri Railway Station, Wardha Road');
  const [distanceKm, setDistanceKm] = useState<number>(0.5);
  const [occupants, setOccupants] = useState<number>(2);
  const [genderPreference, setGenderPreference] = useState<RoomDetails['gender_preference']>('Boys');
  const [furnishing, setFurnishing] = useState<RoomDetails['furnishing']>('Fully Furnished');
  const [availability, setAvailability] = useState<RoomDetails['availability']>('Immediate');
  const [description, setDescription] = useState('');
  const [contactPhone, setContactPhone] = useState(user?.phone || '');

  const [facilities, setFacilities] = useState<string[]>([
    'High Speed WiFi',
    'RO Drinking Water',
    'Power Backup',
    'Study Table & Chair',
    'Geyser',
  ]);

  const [images, setImages] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const facilityList = [
    'High Speed WiFi',
    'RO Drinking Water',
    'Power Backup',
    'Study Table & Chair',
    'Attached Bathroom',
    'Cooler',
    'Geyser',
    'CCTV Security',
    'Daily Cleaning',
    'Washing Machine',
    'Mess Included',
    'Bike Parking',
  ];

  const toggleFacility = (facility: string) => {
    if (facilities.includes(facility)) {
      setFacilities(facilities.filter((f) => f !== facility));
    } else {
      setFacilities([...facilities, facility]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || !rent) {
      setError('Please provide room title, rent and description.');
      return;
    }
    if (images.length === 0) {
      setError('Please provide at least one property photo.');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      await addListing({
        owner_id: user?.id || 'room_owner',
        listing_type: 'room',
        title: title.trim(),
        description: description.trim(),
        category: 'PG / Shared Rooms',
        price: rent,
        location: location.trim(),
        distance_km: distanceKm,
        is_featured: false,
        images,
        room: {
          property_type: propertyType,
          rent,
          deposit,
          facilities,
          furnishing,
          availability,
          occupants,
          gender_preference: genderPreference,
          contact_phone: contactPhone.trim(),
        },
      });

      confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
      setTimeout(() => {
        navigate('/owner/dashboard');
      }, 1000);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to publish accommodation';
      setError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Add New Accommodation / PG
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Publish your room details for GCOEN college students
          </p>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-6">
        {/* Title */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Listing Title <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Spacious 2-Sharing Boys PG with WiFi & RO Water"
            className="w-full text-xs sm:text-sm rounded-xl border border-slate-300 p-2.5 focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>

        {/* Property Type, Gender & Occupancy */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Property Type</label>
            <select
              value={propertyType}
              onChange={(e) => setPropertyType(e.target.value as any)}
              className="w-full text-xs sm:text-sm rounded-xl border border-slate-300 p-2.5 bg-white focus:outline-none"
            >
              <option value="PG">PG (Paying Guest)</option>
              <option value="Hostel">Student Hostel</option>
              <option value="Room">Private Single Room</option>
              <option value="Shared Room">Shared Room</option>
              <option value="Flat">Independent Flat</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Gender Preference</label>
            <select
              value={genderPreference}
              onChange={(e) => setGenderPreference(e.target.value as any)}
              className="w-full text-xs sm:text-sm rounded-xl border border-slate-300 p-2.5 bg-white focus:outline-none"
            >
              <option value="Boys">Boys Only</option>
              <option value="Girls">Girls Only</option>
              <option value="Any">Any / No Preference</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Occupancy (Sharing)</label>
            <select
              value={occupants}
              onChange={(e) => setOccupants(parseInt(e.target.value))}
              className="w-full text-xs sm:text-sm rounded-xl border border-slate-300 p-2.5 bg-white focus:outline-none"
            >
              <option value={1}>1 (Single Room)</option>
              <option value={2}>2 Sharing</option>
              <option value={3}>3 Sharing</option>
              <option value={4}>4 Sharing</option>
            </select>
          </div>
        </div>

        {/* Rent & Deposit */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Monthly Rent per Student (₹) <span className="text-rose-500">*</span>
            </label>
            <input
              type="number"
              required
              value={rent}
              onChange={(e) => setRent(parseInt(e.target.value) || 0)}
              className="w-full text-xs sm:text-sm rounded-xl border border-slate-300 p-2.5 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Security Deposit (₹)
            </label>
            <input
              type="number"
              value={deposit}
              onChange={(e) => setDeposit(parseInt(e.target.value) || 0)}
              className="w-full text-xs sm:text-sm rounded-xl border border-slate-300 p-2.5 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>
        </div>

        {/* Furnishing & Availability */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Furnishing Status</label>
            <select
              value={furnishing}
              onChange={(e) => setFurnishing(e.target.value as any)}
              className="w-full text-xs sm:text-sm rounded-xl border border-slate-300 p-2.5 bg-white focus:outline-none"
            >
              <option value="Fully Furnished">Fully Furnished</option>
              <option value="Semi Furnished">Semi Furnished</option>
              <option value="Unfurnished">Unfurnished</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Availability</label>
            <select
              value={availability}
              onChange={(e) => setAvailability(e.target.value as any)}
              className="w-full text-xs sm:text-sm rounded-xl border border-slate-300 p-2.5 bg-white focus:outline-none"
            >
              <option value="Immediate">Immediate</option>
              <option value="Within 15 Days">Within 15 Days</option>
              <option value="Next Month">Next Month</option>
            </select>
          </div>
        </div>

        {/* Location & Distance */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Property Location / Address
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Behind Khapri Railway Station, Wardha Road"
              className="w-full text-xs sm:text-sm rounded-xl border border-slate-300 p-2.5 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Distance from GCOEN (km)
            </label>
            <input
              type="number"
              step="0.1"
              value={distanceKm}
              onChange={(e) => setDistanceKm(parseFloat(e.target.value) || 0.5)}
              className="w-full text-xs sm:text-sm rounded-xl border border-slate-300 p-2.5 focus:outline-none"
            />
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Detailed Description <span className="text-rose-500">*</span>
          </label>
          <textarea
            rows={3}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe room environment, gate closing timings, study desks, water schedule, etc..."
            className="w-full text-xs sm:text-sm rounded-xl border border-slate-300 p-2.5 focus:outline-none resize-none"
          />
        </div>

        {/* Facilities Checklist */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-2">
            Included Facilities & Amenities
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {facilityList.map((f) => {
              const isChecked = facilities.includes(f);
              return (
                <button
                  type="button"
                  key={f}
                  onClick={() => toggleFacility(f)}
                  className={`p-2 rounded-xl border text-xs font-medium text-left transition-colors flex items-center justify-between ${
                    isChecked
                      ? 'bg-purple-50 border-purple-300 text-purple-900 font-bold'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span>{f}</span>
                  {isChecked && <CheckCircle2 className="w-3.5 h-3.5 text-purple-600" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Photos */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Room / Property Photos <span className="text-rose-500">*</span>
          </label>
          <ImageUploader
            images={images}
            onChange={setImages}
            maxImages={6}
            bucket="property-images"
          />
        </div>

        {/* Submit */}
        <div className="pt-4 border-t border-slate-100 flex justify-end">
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center gap-1.5 px-8 py-3 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-xl shadow-md transition-all active:scale-95 disabled:opacity-50"
          >
            <PlusCircle className="w-4 h-4" />
            <span>{isSubmitting ? 'Publishing Room...' : 'Submit Room for Listing'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
