-- =========================================================
-- CAMPUS SATHI - SEED DATA FOR GCOEN, KHAPRI, NAGPUR
-- =========================================================

-- Note: In Supabase, auth users are created via auth.signUp or dashboard.
-- Below is sample data assuming corresponding profile UUIDs.

-- 1. SEED CATEGORIES
INSERT INTO public.categories (name, slug, icon, type) VALUES
('Study & Books', 'study-books', 'BookOpen', 'marketplace'),
('Furniture & Living', 'furniture', 'Armchair', 'marketplace'),
('Electronics & Gadgets', 'electronics', 'Laptop', 'marketplace'),
('Cycles & Transport', 'cycles', 'Bike', 'marketplace'),
('Lab & Engineering Tools', 'lab-tools', 'PenTool', 'marketplace'),
('Hostel & Room Appliances', 'appliances', 'Flame', 'marketplace'),
('PG / Shared Rooms', 'pg-rooms', 'Home', 'room'),
('Hostels & Flats', 'hostels-flats', 'Building', 'room'),
('Student Mess & Tiffin', 'student-mess', 'Utensils', 'mess')
ON CONFLICT (slug) DO NOTHING;
