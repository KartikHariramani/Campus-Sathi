import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useData } from '../../contexts/DataContext';
import { useAuth } from '../../contexts/AuthContext';
import { TransactionType, MarketplaceDetails } from '../../types';
import { formatPrice } from '../../lib/utils';
import {
  Tag,
  RefreshCw,
  ImagePlus,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Eye,
  Trash2,
  Sparkles,
  MapPin,
  ShieldCheck
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { ImageUploader } from '../../components/common/ImageUploader';
import { ListingImage } from '../../components/common/ListingImage';

export const SellPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialType = (searchParams.get('type') as TransactionType) || 'sell';

  const { addListing } = useData();
  const { user } = useAuth();
  const navigate = useNavigate();

  // Wizard state
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [transactionType, setTransactionType] = useState<TransactionType>(initialType);
  const [category, setCategory] = useState<string>('Study & Books');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState<number>(500);
  const [condition, setCondition] = useState<MarketplaceDetails['condition']>('Used - Good Condition');
  const [rentalDailyPrice, setRentalDailyPrice] = useState<number>(100);
  const [rentalWeeklyPrice, setRentalWeeklyPrice] = useState<number>(450);
  const [securityDeposit, setSecurityDeposit] = useState<number>(500);
  const [brandOrModel, setBrandOrModel] = useState('');
  const [availability, setAvailability] = useState('Available Immediately');
  const [location, setLocation] = useState('Hostel Wing B, GCOEN Khapri');
  const [distanceKm, setDistanceKm] = useState<number>(0.2);
  const [contactPhone, setContactPhone] = useState(user?.phone || '');
  const [images, setImages] = useState<string[]>([]);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  const categories = [
    { name: 'Study & Books', icon: '📚' },
    { name: 'Furniture & Living', icon: '🪑' },
    { name: 'Electronics & Gadgets', icon: '💻' },
    { name: 'Cycles & Transport', icon: '🚲' },
    { name: 'Lab & Engineering Tools', icon: '📐' },
    { name: 'Hostel & Room Appliances', icon: '🔌' },
  ];

  const handleAddImage = () => {
    if (imageUrlInput.trim()) {
      setImages([...images, imageUrlInput.trim()]);
      setImageUrlInput('');
    }
  };

  const handleRemoveImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index));
  };

  const validateStep3 = () => {
    if (!title.trim() || title.length < 5) {
      setError('Please provide a title with at least 5 characters.');
      return false;
    }
    if (!description.trim() || description.length < 10) {
      setError('Please provide a detailed description (at least 10 characters).');
      return false;
    }
    if (transactionType === 'sell' && (!price || price <= 0)) {
      setError('Please specify a valid selling price.');
      return false;
    }
    if (transactionType === 'rent' && (!rentalDailyPrice || rentalDailyPrice <= 0)) {
      setError('Please specify a valid daily rental rate.');
      return false;
    }
    if (images.length === 0) {
      setError('Please attach at least one photo or image URL.');
      return false;
    }
    setError('');
    return true;
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setError('');

    try {
      await addListing({
        owner_id: user?.id || 'guest',
        listing_type: 'marketplace',
        title: title.trim(),
        description: description.trim(),
        category,
        price: transactionType === 'sell' ? price : rentalDailyPrice,
        location: location.trim(),
        distance_km: distanceKm,
        is_featured: false,
        images,
        marketplace: {
          transaction_type: transactionType,
          condition,
          rental_daily_price: transactionType === 'rent' ? rentalDailyPrice : undefined,
          rental_weekly_price: transactionType === 'rent' ? rentalWeeklyPrice : undefined,
          security_deposit: transactionType === 'rent' ? securityDeposit : undefined,
          availability,
          brand_or_model: brandOrModel.trim(),
          contact_phone: contactPhone.trim(),
        },
      });

      setIsSubmitted(true);
      confetti({ particleCount: 100, spread: 80, origin: { y: 0.6 } });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to create listing';
      setError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitted) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-6">
        <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
          <CheckCircle2 className="w-10 h-10" />
        </div>
        <h1 className="text-3xl font-black text-slate-900">
          Listing Submitted for Approval!
        </h1>
        <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
          Your listing has been submitted to the <strong className="text-slate-800">GCOEN Campus Sathi cell</strong>. It will be reviewed and published to the marketplace shortly.
        </p>

        <div className="bg-amber-50 border border-amber-200 p-4 rounded-2xl text-xs text-amber-900 max-w-md mx-auto text-left flex items-start gap-2.5">
          <Sparkles className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <strong>Campus Notice:</strong> GCOEN admin cell will review and verify your listing to ensure student safety before it goes live.
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
          <button
            onClick={() => navigate('/my-listings')}
            className="px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold rounded-xl shadow transition-all"
          >
            Go to My Listings
          </button>
          <button
            onClick={() => navigate('/marketplace')}
            className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl transition-all"
          >
            Explore Marketplace
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Wizard Progress Header */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Create Marketplace Listing
            </h1>
            <p className="text-xs text-slate-500">
              Step {currentStep} of 4: {
                currentStep === 1 ? 'Transaction Type' :
                currentStep === 2 ? 'Select Category' :
                currentStep === 3 ? 'Product Information & Pricing' :
                'Review & Submit'
              }
            </p>
          </div>
          <span className="text-xs font-bold px-3 py-1 bg-brand-50 text-brand-700 rounded-full border border-brand-200">
            {Math.round((currentStep / 4) * 100)}% Completed
          </span>
        </div>

        {/* Step bars */}
        <div className="grid grid-cols-4 gap-2">
          {[1, 2, 3, 4].map((step) => (
            <div
              key={step}
              className={`h-1.5 rounded-full transition-all ${
                step <= currentStep ? 'bg-brand-600' : 'bg-slate-200'
              }`}
            />
          ))}
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* STEP 1: TYPE (SELL vs RENT) */}
      {currentStep === 1 && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-6">
          <h2 className="text-lg font-bold text-slate-900">What would you like to do?</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => setTransactionType('sell')}
              className={`p-6 rounded-2xl border-2 text-left transition-all ${
                transactionType === 'sell'
                  ? 'border-blue-600 bg-blue-50/50 ring-2 ring-blue-500/20'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center mb-4">
                <Tag className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-1">Sell an Item</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Permanently sell study tables, bikes, books, coolers, or electronics to a fellow GCOEN student.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setTransactionType('rent')}
              className={`p-6 rounded-2xl border-2 text-left transition-all ${
                transactionType === 'rent'
                  ? 'border-amber-500 bg-amber-50/50 ring-2 ring-amber-500/20'
                  : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="w-12 h-12 rounded-2xl bg-amber-500 text-white flex items-center justify-center mb-4">
                <RefreshCw className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-1">Rent an Item</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Rent out reusable equipment like projectors, cameras, cycles, or calculators for daily or weekly rates.
              </p>
            </button>
          </div>

          <div className="flex justify-end pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setCurrentStep(2)}
              className="inline-flex items-center gap-1.5 px-6 py-2.5 bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold rounded-xl shadow transition-all"
            >
              <span>Next: Select Category</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: CATEGORY */}
      {currentStep === 2 && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-6">
          <h2 className="text-lg font-bold text-slate-900">Select Item Category</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {categories.map((cat) => (
              <button
                type="button"
                key={cat.name}
                onClick={() => setCategory(cat.name)}
                className={`p-4 rounded-2xl border-2 text-left transition-all ${
                  category === cat.name
                    ? 'border-brand-600 bg-brand-50/50 ring-2 ring-brand-500/20'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <span className="text-2xl mb-2 block">{cat.icon}</span>
                <h4 className="text-xs sm:text-sm font-bold text-slate-900">{cat.name}</h4>
              </button>
            ))}
          </div>

          <div className="flex justify-between pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setCurrentStep(1)}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
            <button
              type="button"
              onClick={() => setCurrentStep(3)}
              className="inline-flex items-center gap-1.5 px-6 py-2.5 bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold rounded-xl shadow transition-all"
            >
              <span>Next: Add Details</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: PRODUCT INFORMATION & PHOTOS */}
      {currentStep === 3 && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-6">
          <h2 className="text-lg font-bold text-slate-900">Item Information & Pricing</h2>

          <div className="space-y-4">
            {/* Title */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Item Title <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Solid Wooden Study Table with Drawer"
                className="w-full text-xs sm:text-sm rounded-xl border border-slate-300 p-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Description <span className="text-rose-500">*</span>
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe condition, reason for selling, exact pickup location on campus..."
                className="w-full text-xs sm:text-sm rounded-xl border border-slate-300 p-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500 resize-none"
              />
            </div>

            {/* Condition & Brand */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Condition</label>
                <select
                  value={condition}
                  onChange={(e) => setCondition(e.target.value as any)}
                  className="w-full text-xs sm:text-sm rounded-xl border border-slate-300 p-2.5 bg-white focus:outline-none"
                >
                  <option value="Brand New">Brand New</option>
                  <option value="Like New">Like New</option>
                  <option value="Used - Good Condition">Used - Good Condition</option>
                  <option value="Used - Fair Condition">Used - Fair Condition</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Brand / Model (Optional)
                </label>
                <input
                  type="text"
                  value={brandOrModel}
                  onChange={(e) => setBrandOrModel(e.target.value)}
                  placeholder="e.g., Nilkamal, Casio, Hero Sprint"
                  className="w-full text-xs sm:text-sm rounded-xl border border-slate-300 p-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
            </div>

            {/* Pricing fields */}
            {transactionType === 'sell' ? (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Selling Price (₹) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(parseInt(e.target.value) || 0)}
                  placeholder="1500"
                  className="w-full text-xs sm:text-sm rounded-xl border border-slate-300 p-2.5 focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 bg-amber-50/50 rounded-2xl border border-amber-200">
                <div>
                  <label className="block text-xs font-semibold text-amber-950 mb-1">Daily Rent (₹)</label>
                  <input
                    type="number"
                    value={rentalDailyPrice}
                    onChange={(e) => setRentalDailyPrice(parseInt(e.target.value) || 0)}
                    placeholder="100"
                    className="w-full text-xs rounded-xl border border-amber-300 p-2 focus:outline-none bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-amber-950 mb-1">Weekly Rent (₹)</label>
                  <input
                    type="number"
                    value={rentalWeeklyPrice}
                    onChange={(e) => setRentalWeeklyPrice(parseInt(e.target.value) || 0)}
                    placeholder="450"
                    className="w-full text-xs rounded-xl border border-amber-300 p-2 focus:outline-none bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-amber-950 mb-1">Deposit (₹)</label>
                  <input
                    type="number"
                    value={securityDeposit}
                    onChange={(e) => setSecurityDeposit(parseInt(e.target.value) || 0)}
                    placeholder="500"
                    className="w-full text-xs rounded-xl border border-amber-300 p-2 focus:outline-none bg-white"
                  />
                </div>
              </div>
            )}

            {/* Location & Contact */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Location / Pickup Point
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g., Boys Hostel Wing B, GCOEN"
                  className="w-full text-xs sm:text-sm rounded-xl border border-slate-300 p-2.5 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Contact Phone Number
                </label>
                <input
                  type="text"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="+91 98231 45678"
                  className="w-full text-xs sm:text-sm rounded-xl border border-slate-300 p-2.5 focus:outline-none"
                />
              </div>
            </div>

            {/* Photos & Presets */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Item Photos <span className="text-rose-500">*</span>
              </label>
              <ImageUploader
                images={images}
                onChange={setImages}
                maxImages={5}
                bucket="listing-images"
              />
            </div>
          </div>

          <div className="flex justify-between pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setCurrentStep(2)}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (validateStep3()) setCurrentStep(4);
              }}
              className="inline-flex items-center gap-1.5 px-6 py-2.5 bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold rounded-xl shadow transition-all"
            >
              <span>Next: Preview Listing</span>
              <Eye className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 4: PREVIEW & SUBMIT */}
      {currentStep === 4 && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">Preview Your Listing</h2>
            <span className="text-xs font-bold text-brand-600 bg-brand-50 px-2.5 py-1 rounded-full">
              Live Campus Card Preview
            </span>
          </div>

          {/* Interactive Card Preview */}
          <div className="max-w-md mx-auto bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-lg p-4 space-y-3">
            <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-slate-100">
              <ListingImage src={images[0]} alt={title} className="w-full h-full object-cover" />
              <div className="absolute top-2 left-2">
                <span
                  className={`px-2 py-0.5 rounded-full text-xs font-bold text-white ${
                    transactionType === 'sell' ? 'bg-blue-600' : 'bg-amber-500'
                  }`}
                >
                  {transactionType === 'sell' ? 'Buy' : 'Rent'}
                </span>
              </div>
            </div>

            <div>
              <div className="text-lg font-black text-slate-900">
                {formatPrice(transactionType === 'sell' ? price : rentalDailyPrice)}
                {transactionType === 'rent' && <span className="text-xs font-normal text-slate-500"> /day</span>}
              </div>
              <h3 className="text-sm font-bold text-slate-800 line-clamp-1">{title}</h3>
              <p className="text-xs text-slate-500 line-clamp-2 mt-1">{description}</p>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-slate-400" /> {location}
              </span>
              <span className="font-semibold text-emerald-600">{condition}</span>
            </div>
          </div>

          <div className="p-4 bg-brand-50 rounded-2xl border border-brand-200 text-xs text-brand-950 flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-brand-600 shrink-0 mt-0.5" />
            <div>
              <strong>Campus Moderation Notice:</strong> Your listing will initially have status <span className="font-bold underline">“pending”</span> until reviewed by the student admin cell.
            </div>
          </div>

          <div className="flex justify-between pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setCurrentStep(3)}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back & Edit</span>
            </button>
            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleSubmit}
              className="inline-flex items-center gap-1.5 px-8 py-3 bg-brand-600 hover:bg-brand-700 text-white text-xs sm:text-sm font-bold rounded-xl shadow-md transition-all active:scale-95 disabled:opacity-50"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isSubmitting ? 'Submitting...' : 'Confirm & Publish Listing'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
