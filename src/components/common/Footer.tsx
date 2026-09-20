import React from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap, ShieldCheck, MapPin, Mail, Phone } from 'lucide-react';

export const Footer: React.FC = () => {

  return (
    <footer className="bg-slate-900 text-slate-300 pt-12 pb-24 lg:pb-12 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
          {/* Col 1: Brand & College Info */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-brand-600 text-white flex items-center justify-center">
                <GraduationCap className="w-5 h-5" />
              </div>
              <span className="text-xl font-bold text-white tracking-tight">
                Campus<span className="text-brand-400">Sathi</span>
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Dedicated student marketplace, room PG finder & mess service directory built exclusively for{' '}
              <strong className="text-slate-200">Government College of Engineering, Nagpur (GCOEN)</strong>, Khapri.
            </p>
            <div className="text-xs text-slate-400 space-y-1">
              <p className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-brand-400 shrink-0" />
                <span>Sector 27, Khapri, MIHAN, Wardha Road, Nagpur 441108</span>
              </p>
              <p className="flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-brand-400 shrink-0" />
                <span>support@campussathi.gcoen.ac.in</span>
              </p>
            </div>
          </div>

          {/* Col 2: Categories */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">
              Explore Campus Sathi
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/marketplace" className="hover:text-white transition-colors">
                  Student Marketplace (Buy & Sell)
                </Link>
              </li>
              <li>
                <Link to="/marketplace?type=rent" className="hover:text-white transition-colors">
                  Student Equipment Rentals
                </Link>
              </li>
              <li>
                <Link to="/rooms" className="hover:text-white transition-colors">
                  Boys & Girls PGs / Hostels
                </Link>
              </li>
              <li>
                <Link to="/mess" className="hover:text-white transition-colors">
                  Mess & Tiffin Directory
                </Link>
              </li>
              <li>
                <Link to="/explore" className="hover:text-white transition-colors">
                  All Campus Listings
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Student Portals & Safety */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">
              Portals & Safety
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/sell" className="hover:text-white transition-colors">
                  Post a Marketplace Item
                </Link>
              </li>
              <li>
                <Link to="/owner/dashboard" className="hover:text-white transition-colors">
                  House / PG Owner Portal
                </Link>
              </li>
              <li>
                <Link to="/mess-owner/dashboard" className="hover:text-white transition-colors">
                  Mess Owner Portal
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-white transition-colors">
                  GCOEN Admin Moderation
                </Link>
              </li>
              <li>
                <Link to="/inquiries" className="hover:text-white transition-colors">
                  Inquiries & Messages
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Trust & Verification */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Campus Trust & Safety</span>
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Every listing and owner is reviewed before approval. All transactions happen directly between peers in person on campus.
            </p>
            <div className="pt-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-emerald-950/60 text-emerald-300 border border-emerald-800/50">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>SSL Encrypted & RLS Secured</span>
              </span>
            </div>
          </div>
        </div>

        <div className="pt-8 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© {new Date().getFullYear()} Campus Sathi (GCOEN Khapri, Nagpur). Built for students with ❤️.</p>
          <div className="flex items-center gap-4">
            <span>Find it. Sell it. Rent it. Share it.</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
