import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useData } from '../../contexts/DataContext';
import { Logo } from './Logo';
import { InstallAppModal } from './InstallAppModal';
import { UserAvatar } from './UserAvatar';
import {
  Heart,
  MessageSquare,
  PlusCircle,
  User,
  ShieldCheck,
  Building,
  UtensilsCrossed,
  LogOut,
  Menu,
  X,
  Smartphone,
  LogIn,
  UserPlus,
  LayoutDashboard
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, role, logout, isAuthenticated } = useAuth();
  const { favorites, inquiries } = useData();
  const navigate = useNavigate();
  const location = useLocation();

  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isInstallModalOpen, setIsInstallModalOpen] = useState(false);

  const unreadInquiriesCount = inquiries.filter(
    (inq) => inq.receiver_id === user?.id && inq.status === 'new'
  ).length;

  const navLinks = [
    { label: 'Home', path: '/home' },
    { label: 'Marketplace', path: '/marketplace' },
    { label: 'Rooms & PG', path: '/rooms' },
    { label: 'Mess & Food', path: '/mess' },
    { label: 'Explore All', path: '/explore' },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
        {/* Top Micro-Banner for GCOEN Context & Mobile App CTA */}
        <div className="bg-slate-900 text-white text-[11px] py-1.5 px-4 text-center font-medium tracking-wide flex items-center justify-between gap-2 max-w-7xl mx-auto">
          <div className="flex items-center gap-2 truncate">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
            <span className="truncate">GCOEN Khapri Campus Platform • Student Marketplace & Local Services</span>
          </div>

          <button
            onClick={() => setIsInstallModalOpen(true)}
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white text-[11px] font-bold transition-colors shrink-0 cursor-pointer"
          >
            <Smartphone className="w-3.5 h-3.5 text-amber-400" />
            <span>Install Mobile App (APK / PWA)</span>
          </button>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 gap-4">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <Link to="/home" className="flex items-center">
                <Logo size="md" />
              </Link>
            </div>

            {/* Desktop Nav Links */}
            <nav className="hidden lg:flex items-center gap-1">
              {navLinks.map((link) => {
                const isActive = location.pathname === link.path;
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                      isActive
                        ? 'bg-blue-50 text-blue-700 border border-blue-200/80'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            {/* Right Action Icons & Role Portals */}
            <div className="flex items-center gap-2 sm:gap-2.5">
              {/* Role-Specific Direct Portal Badges */}
              {role === 'admin' && (
                <Link
                  to="/admin"
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 shadow-xs transition-colors"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Admin Panel</span>
                </Link>
              )}

              {role === 'room_owner' && (
                <Link
                  to="/owner/dashboard"
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-purple-600 text-white hover:bg-purple-700 shadow-xs transition-colors"
                >
                  <LayoutDashboard className="w-3.5 h-3.5" />
                  <span>Owner Dashboard</span>
                </Link>
              )}

              {role === 'mess_owner' && (
                <Link
                  to="/mess-owner/dashboard"
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-600 text-white hover:bg-amber-700 shadow-xs transition-colors"
                >
                  <UtensilsCrossed className="w-3.5 h-3.5" />
                  <span>Mess Dashboard</span>
                </Link>
              )}

              {/* Saved Wishlist Button with Label */}
              <Link
                to="/saved"
                className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-700 hover:text-rose-600 hover:bg-rose-50 border border-slate-200 transition-colors"
                title="View saved wishlist items"
              >
                <Heart className={`w-4 h-4 ${favorites.length > 0 ? 'fill-rose-500 text-rose-500' : ''}`} />
                <span>Saved</span>
                {favorites.length > 0 && (
                  <span className="w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
                    {favorites.length}
                  </span>
                )}
              </Link>

              {/* Inquiries / Messages Button with Label */}
              <Link
                to="/inquiries"
                className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-700 hover:text-blue-600 hover:bg-blue-50 border border-slate-200 transition-colors"
                title="View messages and inquiries"
              >
                <MessageSquare className="w-4 h-4 text-blue-600" />
                <span>Inquiries</span>
                {unreadInquiriesCount > 0 && (
                  <span className="w-4 h-4 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center animate-bounce">
                    {unreadInquiriesCount}
                  </span>
                )}
              </Link>

              {/* Post Listing Primary CTA */}
              <Link
                to={
                  role === 'room_owner'
                    ? '/owner/listings/new'
                    : role === 'mess_owner'
                    ? '/mess-owner/profile'
                    : role === 'admin'
                    ? '/admin'
                    : '/sell'
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-sm hover:shadow transition-all active:scale-95"
              >
                <PlusCircle className="w-4 h-4" />
                <span>
                  {role === 'room_owner'
                    ? '+ Add Room'
                    : role === 'mess_owner'
                    ? 'Edit Mess Menu'
                    : role === 'admin'
                    ? 'Admin Hub'
                    : '+ Sell / Rent'}
                </span>
              </Link>

              {/* User Account / Auth Dropdown */}
              {isAuthenticated && user ? (
                <div className="relative">
                  <button
                    onClick={() => setIsUserDropdownOpen(!isUserDropdownOpen)}
                    className="flex items-center gap-1.5 p-0.5 rounded-full hover:ring-2 hover:ring-blue-200 transition-all cursor-pointer"
                  >
                    <UserAvatar
                      name={user.full_name}
                      avatarUrl={user.avatar_url}
                      size="sm"
                    />
                  </button>

                  {isUserDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-60 bg-white rounded-2xl shadow-xl border border-slate-100 py-1.5 z-50 animate-in fade-in zoom-in-95 duration-100">
                      <div className="px-3.5 py-2.5 border-b border-slate-100 bg-slate-50/50">
                        <p className="text-xs font-bold text-slate-900 truncate">{user.full_name}</p>
                        <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
                        <span className="inline-block mt-1 text-[10px] font-bold uppercase bg-blue-100 text-blue-800 px-2 py-0.5 rounded">
                          {role?.replace('_', ' ')}
                        </span>
                      </div>

                      <Link
                        to="/profile"
                        onClick={() => setIsUserDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <User className="w-4 h-4 text-slate-400" />
                        <span>My Profile</span>
                      </Link>

                      {role === 'student' && (
                        <Link
                          to="/my-listings"
                          onClick={() => setIsUserDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          <PlusCircle className="w-4 h-4 text-slate-400" />
                          <span>My Listings</span>
                        </Link>
                      )}

                      {role === 'room_owner' && (
                        <Link
                          to="/owner/dashboard"
                          onClick={() => setIsUserDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          <Building className="w-4 h-4 text-purple-600" />
                          <span>Owner Dashboard</span>
                        </Link>
                      )}

                      {role === 'mess_owner' && (
                        <Link
                          to="/mess-owner/dashboard"
                          onClick={() => setIsUserDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          <UtensilsCrossed className="w-4 h-4 text-amber-600" />
                          <span>Mess Dashboard</span>
                        </Link>
                      )}

                      {role === 'admin' && (
                        <Link
                          to="/admin"
                          onClick={() => setIsUserDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          <ShieldCheck className="w-4 h-4 text-emerald-600" />
                          <span>Admin Control Center</span>
                        </Link>
                      )}

                      <Link
                        to="/inquiries"
                        onClick={() => setIsUserDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <MessageSquare className="w-4 h-4 text-slate-400" />
                        <span>My Inquiries</span>
                      </Link>

                      <button
                        onClick={() => {
                          setIsUserDropdownOpen(false);
                          setIsInstallModalOpen(true);
                        }}
                        className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-blue-700 hover:bg-blue-50 text-left cursor-pointer"
                      >
                        <Smartphone className="w-4 h-4 text-blue-600" />
                        <span>Install Mobile App</span>
                      </button>

                      <div className="border-t border-slate-100 my-1" />

                      <button
                        onClick={() => {
                          logout();
                          setIsUserDropdownOpen(false);
                          navigate('/login');
                        }}
                        className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-rose-600 hover:bg-rose-50 font-semibold text-left cursor-pointer"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Link
                    to="/login"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-100 border border-slate-200 transition-colors"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    <span>Sign In</span>
                  </Link>
                  <Link
                    to="/register"
                    className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 shadow-sm transition-all"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>Register</span>
                  </Link>
                </div>
              )}

              {/* Mobile Menu Button */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 cursor-pointer"
                aria-label="Toggle Navigation Menu"
              >
                {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6 text-slate-800" />}
              </button>
            </div>
          </div>

          {/* Mobile Drawer Menu */}
          {isMobileMenuOpen && (
            <div className="lg:hidden py-3 border-t border-slate-100 space-y-2 animate-in fade-in duration-100">
              <div className="grid grid-cols-2 gap-2 pb-2 border-b border-slate-100">
                {navLinks.map((link) => (
                  <Link
                    key={link.path}
                    to={link.path}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`px-3 py-2 rounded-xl text-xs font-bold ${
                      location.pathname === link.path
                        ? 'bg-blue-50 text-blue-700 border border-blue-200'
                        : 'text-slate-700 bg-slate-50 hover:bg-slate-100'
                    }`}
                  >
                    {link.label}
                  </Link>
                ))}
              </div>

              <div className="flex flex-col gap-2 pt-1">
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    setIsInstallModalOpen(true);
                  }}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 cursor-pointer"
                >
                  <Smartphone className="w-4 h-4 text-emerald-600" />
                  <span>Install Campus Sathi Mobile App</span>
                </button>

                {!isAuthenticated && (
                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      to="/login"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="text-center py-2.5 text-xs font-bold bg-slate-100 text-slate-800 rounded-xl"
                    >
                      Sign In
                    </Link>
                    <Link
                      to="/register"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="text-center py-2.5 text-xs font-bold bg-blue-600 text-white rounded-xl"
                    >
                      Create Account
                    </Link>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Mobile App Install Modal */}
      <InstallAppModal
        isOpen={isInstallModalOpen}
        onClose={() => setIsInstallModalOpen(false)}
      />
    </>
  );
};
