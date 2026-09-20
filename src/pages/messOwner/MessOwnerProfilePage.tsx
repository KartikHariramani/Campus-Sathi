import React, { useState } from 'react';
import { useData } from '../../contexts/DataContext';
import { useAuth } from '../../contexts/AuthContext';
import { MessWeeklyMenu, MessTimings } from '../../types';
import {
  UtensilsCrossed,
  Save,
  CheckCircle2,
  Clock,
  CalendarDays,
  Sparkles
} from 'lucide-react';
import confetti from 'canvas-confetti';

export const MessOwnerProfilePage: React.FC = () => {
  const { listings, updateListing } = useData();
  const { user } = useAuth();

  const myMess = listings.find((l) => l.listing_type === 'mess' && l.owner_id === user?.id) || listings.find((l) => l.listing_type === 'mess');

  const [title, setTitle] = useState(myMess?.title || 'Annapurna Maharashtrian Mess');
  const [description, setDescription] = useState(
    myMess?.description || 'Homely nutritious food with unlimited rotis and special weekend feast.'
  );
  const [monthlyPrice, setMonthlyPrice] = useState<number>(myMess?.price || 2400);
  const [dailyPrice, setDailyPrice] = useState<number>(myMess?.mess?.daily_price || 80);
  const [foodType, setFoodType] = useState<any>(myMess?.mess?.food_type || 'Pure Veg');
  const [location, setLocation] = useState(myMess?.location || 'Opposite GCOEN Gate, Khapri, Nagpur');

  const [menu, setMenu] = useState<MessWeeklyMenu>(
    myMess?.mess?.menu || {
      monday: 'Paneer Butter Masala, Sev Bhaji, Phulke, Dal Fry, Jeera Rice',
      tuesday: 'Chole Masala, Mix Veg Sabzi, Rotis, Dal Tadka, Steamed Rice',
      wednesday: 'Shevga Bhaji (Drumstick curry), Aloo Jeera, Chapati, Dal, Rice',
      thursday: 'Kadhi Pakoda, Methi Aloo, Phulke, Khichdi / Rice, Papad',
      friday: 'Rajma Masala, Baingan Bharta, Rotis, Dal Fry, Rice',
      saturday: 'Pav Bhaji / Pulao Special, Raita, Salad',
      sunday: 'Special Veg Thali + Gulab Jamun & Poori (Lunch)',
    }
  );

  const [timings, setTimings] = useState<MessTimings>(
    myMess?.mess?.timings || {
      breakfast: '7:30 AM - 9:30 AM',
      lunch: '12:15 PM - 2:45 PM',
      dinner: '7:30 PM - 10:15 PM',
    }
  );

  const [isSaved, setIsSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleMenuChange = (day: keyof MessWeeklyMenu, val: string) => {
    setMenu({ ...menu, [day]: val });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!myMess) return;

    setIsSaving(true);
    await updateListing(myMess.id, {
      title,
      description,
      price: monthlyPrice,
      location,
      mess: {
        mess_name: title,
        monthly_price: monthlyPrice,
        daily_price: dailyPrice,
        food_type: foodType,
        menu,
        timings,
        location,
        contact_phone: user?.phone,
      },
    });

    setIsSaving(false);
    setIsSaved(true);
    confetti({ particleCount: 50, spread: 60, origin: { y: 0.7 } });
    setTimeout(() => setIsSaved(false), 2500);
  };

  const days: { key: keyof MessWeeklyMenu; label: string }[] = [
    { key: 'monday', label: 'Monday Menu' },
    { key: 'tuesday', label: 'Tuesday Menu' },
    { key: 'wednesday', label: 'Wednesday Menu' },
    { key: 'thursday', label: 'Thursday Menu' },
    { key: 'friday', label: 'Friday Menu' },
    { key: 'saturday', label: 'Saturday Menu' },
    { key: 'sunday', label: 'Sunday (Special Feast)' },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Mess Profile & Weekly Menu
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Update your meal schedules, timings, and subscription rates for students
          </p>
        </div>
        {isSaved && (
          <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
            <CheckCircle2 className="w-4 h-4" /> Menu Updated!
          </span>
        )}
      </div>

      <form onSubmit={handleSave} className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-6">
        {/* Basic Info */}
        <div className="space-y-4">
          <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider text-amber-800">
            Mess Information & Pricing
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Mess Name</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full text-xs sm:text-sm rounded-xl border border-slate-300 p-2.5 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Cuisine / Food Type</label>
              <select
                value={foodType}
                onChange={(e) => setFoodType(e.target.value as any)}
                className="w-full text-xs sm:text-sm rounded-xl border border-slate-300 p-2.5 bg-white focus:outline-none"
              >
                <option value="Pure Veg">Pure Veg</option>
                <option value="Veg & Non-Veg">Veg & Non-Veg</option>
                <option value="Non-Veg Only">Non-Veg Only</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Monthly Subscription (₹ / month)
              </label>
              <input
                type="number"
                value={monthlyPrice}
                onChange={(e) => setMonthlyPrice(parseInt(e.target.value) || 0)}
                className="w-full text-xs sm:text-sm rounded-xl border border-slate-300 p-2.5 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Single Meal Token Price (₹ / thali)
              </label>
              <input
                type="number"
                value={dailyPrice}
                onChange={(e) => setDailyPrice(parseInt(e.target.value) || 0)}
                className="w-full text-xs sm:text-sm rounded-xl border border-slate-300 p-2.5 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Timings */}
        <div className="space-y-4 pt-4 border-t border-slate-100">
          <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider text-amber-800">
            Meal Timings
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Breakfast Hours</label>
              <input
                type="text"
                value={timings.breakfast}
                onChange={(e) => setTimings({ ...timings, breakfast: e.target.value })}
                className="w-full text-xs rounded-xl border border-slate-300 p-2.5"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Lunch Hours</label>
              <input
                type="text"
                value={timings.lunch}
                onChange={(e) => setTimings({ ...timings, lunch: e.target.value })}
                className="w-full text-xs rounded-xl border border-slate-300 p-2.5"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Dinner Hours</label>
              <input
                type="text"
                value={timings.dinner}
                onChange={(e) => setTimings({ ...timings, dinner: e.target.value })}
                className="w-full text-xs rounded-xl border border-slate-300 p-2.5"
              />
            </div>
          </div>
        </div>

        {/* 7-Day Weekly Menu Schedule */}
        <div className="space-y-4 pt-4 border-t border-slate-100">
          <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider text-amber-800 flex items-center gap-2">
            <CalendarDays className="w-4 h-4 text-amber-600" />
            <span>7-Day Weekly Menu Planner</span>
          </h2>

          <div className="space-y-3">
            {days.map((d) => (
              <div key={d.key}>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {d.label}
                </label>
                <input
                  type="text"
                  value={(menu as any)[d.key]}
                  onChange={(e) => handleMenuChange(d.key, e.target.value)}
                  placeholder="Items served (Sabzi, rotis, rice, dal, sweets)..."
                  className="w-full text-xs sm:text-sm rounded-xl border border-slate-300 p-2.5 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Submit */}
        <div className="pt-4 border-t border-slate-100 flex justify-end">
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex items-center gap-1.5 px-8 py-3 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl shadow-md transition-all active:scale-95"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? 'Updating...' : 'Save & Publish Menu'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
