import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { DataProvider } from './contexts/DataContext';
import { PwaInstallProvider } from './contexts/PwaInstallContext';
import { UserRole, isAuthorizedAdminEmail } from './types';

// Layouts
import { MainLayout } from './layouts/MainLayout';
import { AdminLayout } from './layouts/AdminLayout';
import { OwnerLayout } from './layouts/OwnerLayout';

// Public & Discovery Pages
import { HomePage } from './pages/HomePage';
import { ExplorePage } from './pages/ExplorePage';
import { MarketplacePage } from './pages/marketplace/MarketplacePage';
import { MarketplaceDetailPage } from './pages/marketplace/MarketplaceDetailPage';
import { RoomsPage } from './pages/rooms/RoomsPage';
import { RoomDetailPage } from './pages/rooms/RoomDetailPage';
import { MessPage } from './pages/mess/MessPage';
import { MessDetailPage } from './pages/mess/MessDetailPage';

// User / Student Pages
import { SellPage } from './pages/student/SellPage';
import { RentPage } from './pages/student/RentPage';
import { SavedListingsPage } from './pages/student/SavedListingsPage';
import { InquiriesPage } from './pages/student/InquiriesPage';
import { MyListingsPage } from './pages/student/MyListingsPage';
import { ProfilePage } from './pages/student/ProfilePage';

// Auth & Error Pages
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { UnauthorizedPage } from './pages/UnauthorizedPage';

// Landlord / PG Owner Pages
import { OwnerDashboardPage } from './pages/owner/OwnerDashboardPage';
import { OwnerListingsPage } from './pages/owner/OwnerListingsPage';
import { NewRoomListingPage } from './pages/owner/NewRoomListingPage';

// Mess Owner Pages
import { MessOwnerDashboardPage } from './pages/messOwner/MessOwnerDashboardPage';
import { MessOwnerProfilePage } from './pages/messOwner/MessOwnerProfilePage';

// Admin Moderation Pages
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';
import { AdminListingsPage } from './pages/admin/AdminListingsPage';
import { AdminReportsPage } from './pages/admin/AdminReportsPage';
import { AdminReviewsPage } from './pages/admin/AdminReviewsPage';

// Protected Route Guard with Location Preservation & Strict Email-Level Admin Checking
const ProtectedRoute: React.FC<{ children: React.ReactNode; allowedRoles?: UserRole[] }> = ({
  children,
  allowedRoles,
}) => {
  const { user, role, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 gap-3">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-xs font-semibold text-slate-500">Checking your session...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Strict Admin Defense: If route requires 'admin', user email MUST be one of the 3 authorized admins
  if (allowedRoles && allowedRoles.includes('admin') && allowedRoles.length === 1) {
    if (!isAuthorizedAdminEmail(user.email) || role !== 'admin') {
      return <Navigate to="/unauthorized" replace />;
    }
  }

  if (allowedRoles && role && !allowedRoles.includes(role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <>{children}</>;
};

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <PwaInstallProvider>
          <DataProvider>
            <Routes>
              {/* Auth & Error Routes */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/unauthorized" element={<UnauthorizedPage />} />

              {/* Main Application Routes (Students & Public Discovery) */}
              <Route element={<MainLayout />}>
                <Route path="/" element={<Navigate to="/home" replace />} />
                <Route path="/home" element={<HomePage />} />
                <Route path="/explore" element={<ExplorePage />} />

                {/* Student Marketplace */}
                <Route path="/marketplace" element={<MarketplacePage />} />
                <Route path="/marketplace/:id" element={<MarketplaceDetailPage />} />

                {/* Rooms & PGs */}
                <Route path="/rooms" element={<RoomsPage />} />
                <Route path="/rooms/:id" element={<RoomDetailPage />} />

                {/* Mess & Food */}
                <Route path="/mess" element={<MessPage />} />
                <Route path="/mess/:id" element={<MessDetailPage />} />

                {/* Authenticated Student Actions */}
                <Route
                  path="/sell"
                  element={
                    <ProtectedRoute>
                      <SellPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/rent"
                  element={
                    <ProtectedRoute>
                      <RentPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/saved"
                  element={
                    <ProtectedRoute>
                      <SavedListingsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/inquiries"
                  element={
                    <ProtectedRoute>
                      <InquiriesPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/my-listings"
                  element={
                    <ProtectedRoute>
                      <MyListingsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/profile"
                  element={
                    <ProtectedRoute>
                      <ProfilePage />
                    </ProtectedRoute>
                  }
                />
              </Route>

              {/* House / PG Owner Portal (Role Guarded) */}
              <Route
                path="/owner"
                element={
                  <ProtectedRoute allowedRoles={['room_owner', 'admin']}>
                    <OwnerLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<Navigate to="/owner/dashboard" replace />} />
                <Route path="dashboard" element={<OwnerDashboardPage />} />
                <Route path="listings" element={<OwnerListingsPage />} />
                <Route path="listings/new" element={<NewRoomListingPage />} />
              </Route>

              {/* Mess Owner Portal (Role Guarded) */}
              <Route
                path="/mess-owner"
                element={
                  <ProtectedRoute allowedRoles={['mess_owner', 'admin']}>
                    <OwnerLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<Navigate to="/mess-owner/dashboard" replace />} />
                <Route path="dashboard" element={<MessOwnerDashboardPage />} />
                <Route path="profile" element={<MessOwnerProfilePage />} />
              </Route>

              {/* Admin Moderation Portal (Role Guarded) */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<AdminDashboardPage />} />
                <Route path="dashboard" element={<AdminDashboardPage />} />
                <Route path="users" element={<AdminUsersPage />} />
                <Route path="listings" element={<AdminListingsPage />} />
                <Route path="reports" element={<AdminReportsPage />} />
                <Route path="reviews" element={<AdminReviewsPage />} />
              </Route>

              {/* 404 Fallback */}
              <Route path="*" element={<Navigate to="/home" replace />} />
            </Routes>
          </DataProvider>
        </PwaInstallProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
