export type UserRole = 'student' | 'room_owner' | 'mess_owner' | 'admin';

export const AUTHORIZED_ADMIN_EMAILS = [
  'hgkamble@gcoen.ac.in',
  'knhariramani@gcoen.ac.in',
  'assonekar@gcoen.ac.in',
] as const;

export const isAuthorizedAdminEmail = (email: string | null | undefined): boolean => {
  if (!email) return false;
  return AUTHORIZED_ADMIN_EMAILS.includes(email.trim().toLowerCase() as typeof AUTHORIZED_ADMIN_EMAILS[number]);
};


export interface UserProfile {
  id: string;
  full_name: string;
  email: string;
  phone?: string;
  role: UserRole;
  avatar_url?: string;
  college_name?: string;
  is_verified?: boolean;
  is_blocked?: boolean;
  created_at?: string;
}

export type ListingType = 'marketplace' | 'room' | 'mess';
export type ListingStatus = 'pending' | 'approved' | 'rejected' | 'sold' | 'rented' | 'removed';
export type TransactionType = 'sell' | 'rent';

export interface RoomDetails {
  property_type: 'PG' | 'Room' | 'Hostel' | 'Shared Room' | 'Flat';
  rent: number;
  deposit: number;
  facilities: string[];
  furnishing: 'Fully Furnished' | 'Semi Furnished' | 'Unfurnished';
  availability: 'Immediate' | 'Within 15 Days' | 'Next Month';
  occupants: number;
  gender_preference: 'Boys' | 'Girls' | 'Any';
  contact_phone?: string;
}

export interface MessWeeklyMenu {
  monday: string;
  tuesday: string;
  wednesday: string;
  thursday: string;
  friday: string;
  saturday: string;
  sunday: string;
}

export interface MessTimings {
  breakfast: string;
  lunch: string;
  dinner: string;
}

export interface MessDetails {
  mess_name: string;
  monthly_price: number;
  daily_price?: number;
  food_type: 'Pure Veg' | 'Veg & Non-Veg' | 'Non-Veg Only';
  menu: MessWeeklyMenu;
  timings: MessTimings;
  location: string;
  contact_phone?: string;
}

export interface MarketplaceDetails {
  transaction_type: TransactionType;
  condition: 'Brand New' | 'Like New' | 'Used - Good Condition' | 'Used - Fair Condition';
  rental_daily_price?: number;
  rental_weekly_price?: number;
  security_deposit?: number;
  availability: string;
  brand_or_model?: string;
  contact_phone?: string;
}

export interface Listing {
  id: string;
  owner_id: string;
  owner_name?: string;
  owner_email?: string;
  owner_phone?: string;
  owner_avatar?: string;
  owner_verified?: boolean;
  owner_role?: UserRole;
  listing_type: ListingType;
  title: string;
  description: string;
  category: string;
  price: number;
  location: string;
  distance_km: number;
  status: ListingStatus;
  is_featured?: boolean;
  images: string[];
  created_at: string;
  updated_at?: string;
  rejection_reason?: string;
  reviewed_by?: string;
  reviewed_at?: string;

  // Subtype details
  room?: RoomDetails;
  mess?: MessDetails;
  marketplace?: MarketplaceDetails;

  // Computed aggregations
  reviews_count?: number;
  average_rating?: number;
}

export interface Review {
  id: string;
  listing_id: string;
  user_id: string;
  user_name: string;
  user_avatar?: string;
  user_role?: UserRole;
  rating: number;
  comment: string;
  created_at: string;
}

export interface Favorite {
  id: string;
  user_id: string;
  listing_id: string;
  created_at: string;
  listing?: Listing;
}

export interface InquiryReply {
  id: string;
  inquiry_id: string;
  sender_id: string;
  sender_name: string;
  sender_role?: UserRole;
  message: string;
  created_at: string;
}

export interface Inquiry {
  id: string;
  listing_id: string;
  listing_title: string;
  listing_type: ListingType;
  listing_image?: string;
  listing_price?: number;
  sender_id: string;
  sender_name: string;
  sender_email?: string;
  sender_phone?: string;
  receiver_id: string;
  receiver_name?: string;
  message: string;
  status: 'new' | 'read' | 'closed';
  created_at: string;
  updated_at: string;
  replies?: InquiryReply[];
}

export type ReportReason = 
  | 'fake_listing'
  | 'incorrect_information'
  | 'spam'
  | 'inappropriate_content'
  | 'suspicious_seller'
  | 'other';

export interface Report {
  id: string;
  listing_id: string;
  listing_title: string;
  listing_type: ListingType;
  reporter_id: string;
  reporter_name: string;
  reason: ReportReason;
  description: string;
  status: 'pending' | 'reviewed' | 'dismissed' | 'resolved';
  created_at: string;
}
