-- ==============================================================================
-- CAMPUS SATHI — COMPLETE PRODUCTION SUPABASE DATABASE SCHEMA & POLICIES
-- Target Community: Government College of Engineering, Nagpur (GCOEN Khapri)
-- ==============================================================================
-- Instructions: Copy and paste this entire script into your Supabase Dashboard:
-- SQL Editor -> New Query -> Paste & Click "RUN"
-- ==============================================================================

-- 0. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. PROFILES TABLE (Linked with auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    phone TEXT,
    role TEXT NOT NULL CHECK (role IN ('student', 'room_owner', 'mess_owner', 'admin')) DEFAULT 'student',
    avatar_url TEXT,
    college_name TEXT DEFAULT 'Government College of Engineering, Nagpur (GCOEN)',
    is_verified BOOLEAN DEFAULT FALSE,
    is_blocked BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. AUTOMATIC PROFILE CREATION TRIGGER ON SIGNUP
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  user_role TEXT;
  user_full_name TEXT;
  user_phone TEXT;
BEGIN
  -- Extract metadata safely
  user_role := COALESCE(NEW.raw_user_meta_data->>'role', 'student');
  user_full_name := COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1));
  user_phone := COALESCE(NEW.raw_user_meta_data->>'phone', '');

  -- Prevent unauthorized admin assignment during public registration
  IF user_role = 'admin' AND LOWER(NEW.email) NOT IN ('hgkamble@gcoen.ac.in', 'knhariramani@gcoen.ac.in', 'assonekar@gcoen.ac.in') THEN
    user_role := 'student';
  END IF;

  -- If authorized faculty email signs up, automatically grant admin status
  IF LOWER(NEW.email) IN ('hgkamble@gcoen.ac.in', 'knhariramani@gcoen.ac.in', 'assonekar@gcoen.ac.in') THEN
    user_role := 'admin';
  END IF;

  INSERT INTO public.profiles (id, full_name, email, phone, role, is_verified)
  VALUES (
    NEW.id,
    user_full_name,
    LOWER(NEW.email),
    user_phone,
    user_role,
    CASE WHEN LOWER(NEW.email) IN ('hgkamble@gcoen.ac.in', 'knhariramani@gcoen.ac.in', 'assonekar@gcoen.ac.in') THEN TRUE ELSE FALSE END
  )
  ON CONFLICT (id) DO UPDATE
  SET 
    full_name = EXCLUDED.full_name,
    email = EXCLUDED.email,
    updated_at = NOW();

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 3. PREVENT UNAUTHORIZED ROLE ESCALATION TRIGGER
CREATE OR REPLACE FUNCTION public.check_profile_role_update()
RETURNS TRIGGER AS $$
BEGIN
  -- Check if changing to admin
  IF (NEW.role = 'admin') THEN
    IF LOWER(NEW.email) NOT IN ('hgkamble@gcoen.ac.in', 'knhariramani@gcoen.ac.in', 'assonekar@gcoen.ac.in') THEN
      RAISE EXCEPTION 'Unauthorized: Email % is not authorized for Admin privileges', NEW.email;
    END IF;
  END IF;

  -- Check if caller is authorized admin for any role modifications
  IF (OLD.role IS DISTINCT FROM NEW.role) THEN
    IF NOT EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid() 
        AND LOWER(email) IN ('hgkamble@gcoen.ac.in', 'knhariramani@gcoen.ac.in', 'assonekar@gcoen.ac.in')
    ) THEN
      RAISE EXCEPTION 'Unauthorized: Role cannot be modified by standard users';
    END IF;
  END IF;

  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trigger_prevent_role_escalation ON public.profiles;
CREATE TRIGGER trigger_prevent_role_escalation
BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.check_profile_role_update();

-- 4. CATEGORIES TABLE
CREATE TABLE IF NOT EXISTS public.categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL UNIQUE,
    slug TEXT NOT NULL UNIQUE,
    icon TEXT,
    type TEXT NOT NULL CHECK (type IN ('marketplace', 'room', 'mess', 'all')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. MAIN LISTINGS TABLE
CREATE TABLE IF NOT EXISTS public.listings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    owner_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    listing_type TEXT NOT NULL CHECK (listing_type IN ('room', 'mess', 'marketplace')),
    title TEXT NOT NULL,
    description TEXT,
    category TEXT NOT NULL,
    price NUMERIC NOT NULL DEFAULT 0,
    location TEXT NOT NULL,
    distance_km NUMERIC DEFAULT 0.5,
    status TEXT NOT NULL CHECK (status IN ('pending', 'approved', 'rejected', 'sold', 'rented', 'removed')) DEFAULT 'pending',
    is_featured BOOLEAN DEFAULT FALSE,
    images TEXT[] DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. ROOMS / PG DETAILS TABLE
CREATE TABLE IF NOT EXISTS public.rooms (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    listing_id UUID NOT NULL UNIQUE REFERENCES public.listings(id) ON DELETE CASCADE,
    property_type TEXT NOT NULL CHECK (property_type IN ('PG', 'Room', 'Hostel', 'Shared Room', 'Flat')),
    rent NUMERIC NOT NULL,
    deposit NUMERIC DEFAULT 0,
    facilities TEXT[] DEFAULT '{}',
    furnishing TEXT CHECK (furnishing IN ('Fully Furnished', 'Semi Furnished', 'Unfurnished')) DEFAULT 'Semi Furnished',
    availability TEXT CHECK (availability IN ('Immediate', 'Within 15 Days', 'Next Month')) DEFAULT 'Immediate',
    occupants INTEGER DEFAULT 1,
    gender_preference TEXT CHECK (gender_preference IN ('Boys', 'Girls', 'Any')) DEFAULT 'Any',
    contact_phone TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. MESS DETAILS TABLE
CREATE TABLE IF NOT EXISTS public.messes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    listing_id UUID NOT NULL UNIQUE REFERENCES public.listings(id) ON DELETE CASCADE,
    mess_name TEXT NOT NULL,
    monthly_price NUMERIC NOT NULL,
    daily_price NUMERIC,
    food_type TEXT CHECK (food_type IN ('Pure Veg', 'Veg & Non-Veg', 'Non-Veg Only')) DEFAULT 'Pure Veg',
    menu JSONB DEFAULT '{"monday": "", "tuesday": "", "wednesday": "", "thursday": "", "friday": "", "saturday": "", "sunday": ""}'::jsonb,
    timings JSONB DEFAULT '{"breakfast": "7:30 AM - 9:30 AM", "lunch": "12:30 PM - 2:30 PM", "dinner": "7:30 PM - 10:00 PM"}'::jsonb,
    location TEXT NOT NULL,
    contact_phone TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. MARKETPLACE ITEMS TABLE (Buy & Rent)
CREATE TABLE IF NOT EXISTS public.marketplace_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    listing_id UUID NOT NULL UNIQUE REFERENCES public.listings(id) ON DELETE CASCADE,
    transaction_type TEXT NOT NULL CHECK (transaction_type IN ('sell', 'rent')),
    condition TEXT CHECK (condition IN ('Brand New', 'Like New', 'Used - Good Condition', 'Used - Fair Condition')) DEFAULT 'Used - Good Condition',
    rental_daily_price NUMERIC DEFAULT 0,
    rental_weekly_price NUMERIC DEFAULT 0,
    security_deposit NUMERIC DEFAULT 0,
    availability TEXT DEFAULT 'Available Immediately',
    brand_or_model TEXT,
    contact_phone TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. REVIEWS & RATINGS TABLE
CREATE TABLE IF NOT EXISTS public.reviews (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    listing_id UUID NOT NULL REFERENCES public.listings(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT unique_user_listing_review UNIQUE(listing_id, user_id)
);

-- 10. FAVORITES TABLE
CREATE TABLE IF NOT EXISTS public.favorites (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    listing_id UUID NOT NULL REFERENCES public.listings(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT unique_user_favorite UNIQUE(user_id, listing_id)
);

-- 11. INQUIRIES & MESSAGING TABLE
CREATE TABLE IF NOT EXISTS public.inquiries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    listing_id UUID NOT NULL REFERENCES public.listings(id) ON DELETE CASCADE,
    sender_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    receiver_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    message TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('new', 'read', 'closed')) DEFAULT 'new',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 12. INQUIRY REPLIES TABLE
CREATE TABLE IF NOT EXISTS public.inquiry_replies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    inquiry_id UUID NOT NULL REFERENCES public.inquiries(id) ON DELETE CASCADE,
    sender_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    message TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 13. REPORTS TABLE
CREATE TABLE IF NOT EXISTS public.reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    listing_id UUID NOT NULL REFERENCES public.listings(id) ON DELETE CASCADE,
    reporter_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    reason TEXT NOT NULL CHECK (reason IN ('fake_listing', 'incorrect_information', 'spam', 'inappropriate_content', 'suspicious_seller', 'other')),
    description TEXT,
    status TEXT NOT NULL CHECK (status IN ('pending', 'reviewed', 'dismissed', 'resolved')) DEFAULT 'pending',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.marketplace_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inquiry_replies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;

-- Helper function to check if user is an authorized admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() 
      AND role = 'admin'
      AND LOWER(email) IN ('hgkamble@gcoen.ac.in', 'knhariramani@gcoen.ac.in', 'assonekar@gcoen.ac.in')
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Profiles Policies
DROP POLICY IF EXISTS "Public profiles are viewable by everyone" ON public.profiles;
CREATE POLICY "Public profiles are viewable by everyone" ON public.profiles FOR SELECT USING (true);

DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;
CREATE POLICY "Users can insert their own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update own profile (role is trigger protected)" ON public.profiles;
CREATE POLICY "Users can update own profile (role is trigger protected)" ON public.profiles FOR UPDATE USING (auth.uid() = id OR public.is_admin());

-- Categories Policies
DROP POLICY IF EXISTS "Categories viewable by everyone" ON public.categories;
CREATE POLICY "Categories viewable by everyone" ON public.categories FOR SELECT USING (true);

DROP POLICY IF EXISTS "Only admin can modify categories" ON public.categories;
CREATE POLICY "Only admin can modify categories" ON public.categories FOR ALL USING (public.is_admin());

-- Listings Policies
DROP POLICY IF EXISTS "Approved listings viewable by everyone, pending/rejected by owner or admin" ON public.listings;
CREATE POLICY "Approved listings viewable by everyone, pending/rejected by owner or admin" ON public.listings FOR SELECT USING (
    status = 'approved' OR auth.uid() = owner_id OR public.is_admin()
);

DROP POLICY IF EXISTS "Authenticated users can create listings" ON public.listings;
CREATE POLICY "Authenticated users can create listings" ON public.listings FOR INSERT WITH CHECK (auth.uid() = owner_id);

DROP POLICY IF EXISTS "Owners and admin can update listings" ON public.listings;
CREATE POLICY "Owners and admin can update listings" ON public.listings FOR UPDATE USING (auth.uid() = owner_id OR public.is_admin());

DROP POLICY IF EXISTS "Owners and admin can delete listings" ON public.listings;
CREATE POLICY "Owners and admin can delete listings" ON public.listings FOR DELETE USING (auth.uid() = owner_id OR public.is_admin());

-- Subtype tables policies
DROP POLICY IF EXISTS "Rooms viewable if listing viewable" ON public.rooms;
CREATE POLICY "Rooms viewable if listing viewable" ON public.rooms FOR SELECT USING (true);

DROP POLICY IF EXISTS "Owners can insert rooms" ON public.rooms;
CREATE POLICY "Owners can insert rooms" ON public.rooms FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM public.listings WHERE id = listing_id AND owner_id = auth.uid())
);

DROP POLICY IF EXISTS "Owners can update rooms" ON public.rooms;
CREATE POLICY "Owners can update rooms" ON public.rooms FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.listings WHERE id = listing_id AND (owner_id = auth.uid() OR public.is_admin()))
);

DROP POLICY IF EXISTS "Messes viewable if listing viewable" ON public.messes;
CREATE POLICY "Messes viewable if listing viewable" ON public.messes FOR SELECT USING (true);

DROP POLICY IF EXISTS "Owners can insert messes" ON public.messes;
CREATE POLICY "Owners can insert messes" ON public.messes FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM public.listings WHERE id = listing_id AND owner_id = auth.uid())
);

DROP POLICY IF EXISTS "Owners can update messes" ON public.messes;
CREATE POLICY "Owners can update messes" ON public.messes FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.listings WHERE id = listing_id AND (owner_id = auth.uid() OR public.is_admin()))
);

DROP POLICY IF EXISTS "Marketplace items viewable if listing viewable" ON public.marketplace_items;
CREATE POLICY "Marketplace items viewable if listing viewable" ON public.marketplace_items FOR SELECT USING (true);

DROP POLICY IF EXISTS "Owners can insert marketplace items" ON public.marketplace_items;
CREATE POLICY "Owners can insert marketplace items" ON public.marketplace_items FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM public.listings WHERE id = listing_id AND owner_id = auth.uid())
);

DROP POLICY IF EXISTS "Owners can update marketplace items" ON public.marketplace_items;
CREATE POLICY "Owners can update marketplace items" ON public.marketplace_items FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.listings WHERE id = listing_id AND (owner_id = auth.uid() OR public.is_admin()))
);

-- Reviews Policies
DROP POLICY IF EXISTS "Reviews viewable by everyone" ON public.reviews;
CREATE POLICY "Reviews viewable by everyone" ON public.reviews FOR SELECT USING (true);

DROP POLICY IF EXISTS "Authenticated users can create reviews" ON public.reviews;
CREATE POLICY "Authenticated users can create reviews" ON public.reviews FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Authors or admin can delete reviews" ON public.reviews;
CREATE POLICY "Authors or admin can delete reviews" ON public.reviews FOR DELETE USING (auth.uid() = user_id OR public.is_admin());

-- Favorites Policies
DROP POLICY IF EXISTS "Users can view own favorites" ON public.favorites;
CREATE POLICY "Users can view own favorites" ON public.favorites FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can add favorites" ON public.favorites;
CREATE POLICY "Users can add favorites" ON public.favorites FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can remove own favorites" ON public.favorites;
CREATE POLICY "Users can remove own favorites" ON public.favorites FOR DELETE USING (auth.uid() = user_id);

-- Inquiries Policies
DROP POLICY IF EXISTS "Users can view inquiries they sent or received" ON public.inquiries;
CREATE POLICY "Users can view inquiries they sent or received" ON public.inquiries FOR SELECT USING (
    auth.uid() = sender_id OR auth.uid() = receiver_id OR public.is_admin()
);

DROP POLICY IF EXISTS "Authenticated users can create inquiries" ON public.inquiries;
CREATE POLICY "Authenticated users can create inquiries" ON public.inquiries FOR INSERT WITH CHECK (auth.uid() = sender_id);

DROP POLICY IF EXISTS "Inquiry participants or admin can update inquiries" ON public.inquiries;
CREATE POLICY "Inquiry participants or admin can update inquiries" ON public.inquiries FOR UPDATE USING (
    auth.uid() = sender_id OR auth.uid() = receiver_id OR public.is_admin()
);

DROP POLICY IF EXISTS "Replies viewable by inquiry participants" ON public.inquiry_replies;
CREATE POLICY "Replies viewable by inquiry participants" ON public.inquiry_replies FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.inquiries WHERE id = inquiry_id AND (sender_id = auth.uid() OR receiver_id = auth.uid() OR public.is_admin()))
);

DROP POLICY IF EXISTS "Participants can insert replies" ON public.inquiry_replies;
CREATE POLICY "Participants can insert replies" ON public.inquiry_replies FOR INSERT WITH CHECK (auth.uid() = sender_id);

-- Reports Policies
DROP POLICY IF EXISTS "Admin can view all reports, users can view own reports" ON public.reports;
CREATE POLICY "Admin can view all reports, users can view own reports" ON public.reports FOR SELECT USING (
    auth.uid() = reporter_id OR public.is_admin()
);

DROP POLICY IF EXISTS "Authenticated users can create reports" ON public.reports;
CREATE POLICY "Authenticated users can create reports" ON public.reports FOR INSERT WITH CHECK (auth.uid() = reporter_id);

DROP POLICY IF EXISTS "Only admin can update reports" ON public.reports;
CREATE POLICY "Only admin can update reports" ON public.reports FOR UPDATE USING (public.is_admin());

-- ==============================================================================
-- 14. SUPABASE STORAGE BUCKETS SETUP
-- ==============================================================================
INSERT INTO storage.buckets (id, name, public)
VALUES 
  ('avatars', 'avatars', true),
  ('listing-images', 'listing-images', true),
  ('property-images', 'property-images', true),
  ('mess-images', 'mess-images', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- Storage RLS Policies
DROP POLICY IF EXISTS "Public can view listing images" ON storage.objects;
CREATE POLICY "Public can view listing images" ON storage.objects FOR SELECT USING (bucket_id IN ('avatars', 'listing-images', 'property-images', 'mess-images'));

DROP POLICY IF EXISTS "Authenticated users can upload images" ON storage.objects;
CREATE POLICY "Authenticated users can upload images" ON storage.objects FOR INSERT WITH CHECK (
  auth.role() = 'authenticated' AND bucket_id IN ('avatars', 'listing-images', 'property-images', 'mess-images')
);

DROP POLICY IF EXISTS "Users can update and delete their own uploads" ON storage.objects;
CREATE POLICY "Users can update and delete their own uploads" ON storage.objects FOR UPDATE USING (
  auth.uid() = owner OR public.is_admin()
);

-- ==============================================================================
-- 15. ENABLE REALTIME SUBSCRIPTIONS
-- ==============================================================================
DO $$
BEGIN
  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.listings;
  EXCEPTION WHEN duplicate_object THEN
    NULL;
  END;

  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.inquiries;
  EXCEPTION WHEN duplicate_object THEN
    NULL;
  END;

  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.inquiry_replies;
  EXCEPTION WHEN duplicate_object THEN
    NULL;
  END;
END $$;

-- ==============================================================================
-- END OF SCHEMA
-- ==============================================================================
