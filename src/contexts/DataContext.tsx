import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Listing, Inquiry, Review, Report, UserRole } from '../types';
import { useAuth } from './AuthContext';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

interface DataContextType {
  listings: Listing[];
  inquiries: Inquiry[];
  reviews: Review[];
  reports: Report[];
  favorites: string[]; // listing IDs
  isLoading: boolean;

  // Listings CRUD & Admin
  addListing: (newListing: Omit<Listing, 'id' | 'created_at' | 'status'>) => Promise<Listing>;
  updateListing: (id: string, updates: Partial<Listing>) => Promise<void>;
  deleteListing: (id: string) => Promise<void>;
  approveListing: (id: string) => Promise<void>;
  rejectListing: (id: string, reason?: string) => Promise<void>;
  markAsSold: (id: string) => Promise<void>;
  refreshListings: () => Promise<void>;

  // Inquiries
  sendInquiry: (data: {
    listingId: string;
    receiverId: string;
    message: string;
  }) => Promise<Inquiry>;
  replyToInquiry: (inquiryId: string, message: string) => Promise<void>;
  updateInquiryStatus: (inquiryId: string, status: 'new' | 'read' | 'closed') => Promise<void>;

  // Reviews
  addReview: (listingId: string, rating: number, comment: string) => Promise<{ success: boolean; error?: string }>;
  getListingReviews: (listingId: string) => Review[];

  // Favorites
  toggleFavorite: (listingId: string) => void;
  isFavorite: (listingId: string) => boolean;

  // Reports
  submitReport: (data: {
    listingId: string;
    reason: Report['reason'];
    description: string;
  }) => Promise<void>;
  updateReportStatus: (reportId: string, status: Report['status']) => Promise<void>;

  // Admin moderation / clear data
  resetDemoData: () => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

const LS_LISTINGS_KEY = 'campus_sathi_listings_v2';
const LS_INQUIRIES_KEY = 'campus_sathi_inquiries_v2';
const LS_REVIEWS_KEY = 'campus_sathi_reviews_v2';
const LS_REPORTS_KEY = 'campus_sathi_reports_v2';
const LS_FAVORITES_KEY = 'campus_sathi_favorites_v2';

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Unified shared database state — starts empty, populates from Supabase
  const [listings, setListings] = useState<Listing[]>(() => {
    try {
      const saved = localStorage.getItem(LS_LISTINGS_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn('Failed to parse saved listings:', e);
    }
    return [];
  });

  const [inquiries, setInquiries] = useState<Inquiry[]>(() => {
    try {
      const saved = localStorage.getItem(LS_INQUIRIES_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn('Failed to parse saved inquiries:', e);
    }
    return [];
  });

  const [reviews, setReviews] = useState<Review[]>(() => {
    try {
      const saved = localStorage.getItem(LS_REVIEWS_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn('Failed to parse saved reviews:', e);
    }
    return [];
  });

  const [reports, setReports] = useState<Report[]>(() => {
    try {
      const saved = localStorage.getItem(LS_REPORTS_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn('Failed to parse saved reports:', e);
    }
    return [];
  });

  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(LS_FAVORITES_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn('Failed to parse saved favorites:', e);
    }
    return [];
  });

  // Fetch listings directly from Supabase PostgreSQL database
  const fetchListings = useCallback(async () => {
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('listings')
          .select(`
            *,
            profiles:owner_id(id, full_name, email, phone, role, avatar_url, is_verified),
            marketplace_items(*),
            rooms(*),
            messes(*)
          `)
          .order('created_at', { ascending: false });

        if (!error && data) {
          const transformed: Listing[] = data.map((item: any) => {
            const profile = item.profiles;
            const marketItem = Array.isArray(item.marketplace_items)
              ? item.marketplace_items[0]
              : item.marketplace_items;
            const roomItem = Array.isArray(item.rooms) ? item.rooms[0] : item.rooms;
            const messItem = Array.isArray(item.messes) ? item.messes[0] : item.messes;

            return {
              id: item.id,
              owner_id: item.owner_id,
              owner_name: profile?.full_name || 'GCOEN Student',
              owner_email: profile?.email,
              owner_phone: profile?.phone,
              owner_avatar: profile?.avatar_url,
              owner_verified: profile?.is_verified ?? true,
              owner_role: profile?.role || 'student',
              listing_type: item.listing_type,
              title: item.title,
              description: item.description || '',
              category: item.category,
              price: item.price,
              location: item.location,
              distance_km: item.distance_km || 0.5,
              status: item.status,
              is_featured: item.is_featured,
              images: item.images || [],
              created_at: item.created_at,
              updated_at: item.updated_at,
              marketplace: marketItem,
              room: roomItem,
              mess: messItem,
            };
          });

          setListings(transformed);
          localStorage.setItem(LS_LISTINGS_KEY, JSON.stringify(transformed));
        }
      } catch (err) {
        console.warn('Supabase fetch listings notice:', err);
      }
    }
    setIsLoading(false);
  }, []);

  // Sync with Supabase on mount and listen to Realtime changes
  useEffect(() => {
    fetchListings();

    if (isSupabaseConfigured && supabase) {
      const channel = supabase
        .channel('realtime:listings')
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'listings' },
          () => {
            fetchListings();
          }
        )
        .subscribe();

      return () => {
        if (supabase) {
          supabase.removeChannel(channel);
        }
      };
    }
  }, [fetchListings]);

  // Persist state updates to LocalStorage for offline/demo sync
  useEffect(() => {
    localStorage.setItem(LS_LISTINGS_KEY, JSON.stringify(listings));
  }, [listings]);

  useEffect(() => {
    localStorage.setItem(LS_INQUIRIES_KEY, JSON.stringify(inquiries));
  }, [inquiries]);

  useEffect(() => {
    localStorage.setItem(LS_REVIEWS_KEY, JSON.stringify(reviews));
  }, [reviews]);

  useEffect(() => {
    localStorage.setItem(LS_REPORTS_KEY, JSON.stringify(reports));
  }, [reports]);

  useEffect(() => {
    localStorage.setItem(LS_FAVORITES_KEY, JSON.stringify(favorites));
  }, [favorites]);

  // ================= LISTINGS CRUD OPERATIONS =================

  /**
   * Insert new listing with owner_id = authenticated user ID
   * Starts with status = 'pending'
   */
  const addListing = async (
    newListingData: Omit<Listing, 'id' | 'created_at' | 'status'>
  ): Promise<Listing> => {
    const ownerId = user?.id || 'anonymous-user';
    const ownerName = user?.full_name || 'GCOEN Student';
    const ownerEmail = user?.email || 'student@gcoen.ac.in';
    const ownerPhone = user?.phone || '';
    const ownerAvatar = user?.avatar_url || '';
    const ownerVerified = user?.is_verified ?? true;
    const ownerRole = user?.role || 'student';

    const newId = `listing-${Date.now()}`;
    const newListing: Listing = {
      ...newListingData,
      id: newId,
      owner_id: ownerId,
      owner_name: ownerName,
      owner_email: ownerEmail,
      owner_phone: ownerPhone,
      owner_avatar: ownerAvatar,
      owner_verified: ownerVerified,
      owner_role: ownerRole,
      status: 'pending', // Starts in pending review
      created_at: new Date().toISOString(),
      reviews_count: 0,
      average_rating: 5.0,
    };

    // 1. Insert into Supabase if connected
    if (isSupabaseConfigured && supabase) {
      try {
        const { data: inserted, error: insertError } = await supabase
          .from('listings')
          .insert({
            owner_id: ownerId,
            listing_type: newListingData.listing_type,
            title: newListingData.title,
            description: newListingData.description,
            category: newListingData.category,
            price: newListingData.price,
            location: newListingData.location,
            distance_km: newListingData.distance_km || 0.5,
            status: 'pending',
            images: newListingData.images || [],
          })
          .select()
          .single();

        if (!insertError && inserted) {
          newListing.id = inserted.id;

          // Subtype inserts
          if (newListingData.listing_type === 'marketplace' && newListingData.marketplace) {
            await supabase.from('marketplace_items').insert({
              listing_id: inserted.id,
              transaction_type: newListingData.marketplace.transaction_type,
              condition: newListingData.marketplace.condition,
              rental_daily_price: newListingData.marketplace.rental_daily_price,
              rental_weekly_price: newListingData.marketplace.rental_weekly_price,
              security_deposit: newListingData.marketplace.security_deposit,
              availability: newListingData.marketplace.availability,
              brand_or_model: newListingData.marketplace.brand_or_model,
              contact_phone: newListingData.marketplace.contact_phone,
            });
          } else if (newListingData.listing_type === 'room' && newListingData.room) {
            await supabase.from('rooms').insert({
              listing_id: inserted.id,
              property_type: newListingData.room.property_type,
              rent: newListingData.room.rent,
              deposit: newListingData.room.deposit,
              facilities: newListingData.room.facilities,
              furnishing: newListingData.room.furnishing,
              availability: newListingData.room.availability,
              occupants: newListingData.room.occupants,
              gender_preference: newListingData.room.gender_preference,
              contact_phone: newListingData.room.contact_phone,
            });
          } else if (newListingData.listing_type === 'mess' && newListingData.mess) {
            await supabase.from('messes').insert({
              listing_id: inserted.id,
              mess_name: newListingData.mess.mess_name,
              monthly_price: newListingData.mess.monthly_price,
              daily_price: newListingData.mess.daily_price,
              food_type: newListingData.mess.food_type,
              menu: newListingData.mess.menu,
              timings: newListingData.mess.timings,
              location: newListingData.mess.location,
              contact_phone: newListingData.mess.contact_phone,
            });
          }
        }
      } catch (err) {
        console.warn('Supabase addListing error:', err);
      }
    }

    // 2. Update unified shared listings state
    setListings(prev => [newListing, ...prev]);
    return newListing;
  };

  const updateListing = async (id: string, updates: Partial<Listing>) => {
    if (isSupabaseConfigured && supabase) {
      try {
        await supabase
          .from('listings')
          .update({
            ...updates,
            updated_at: new Date().toISOString(),
          })
          .eq('id', id);
      } catch (err) {
        console.warn('Supabase updateListing error:', err);
      }
    }

    setListings(prev =>
      prev.map(item =>
        item.id === id ? { ...item, ...updates, updated_at: new Date().toISOString() } : item
      )
    );
  };

  const deleteListing = async (id: string) => {
    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('listings').delete().eq('id', id);
      } catch (err) {
        console.warn('Supabase deleteListing error:', err);
      }
    }

    setListings(prev => prev.filter(item => item.id !== id));
  };

  /**
   * Admin approves listing: status pending -> approved
   */
  const approveListing = async (id: string) => {
    await updateListing(id, {
      status: 'approved',
      reviewed_by: user?.full_name || 'Prof. Admin',
      reviewed_at: new Date().toISOString(),
    });
  };

  /**
   * Admin rejects listing: status pending -> rejected
   */
  const rejectListing = async (id: string, reason?: string) => {
    await updateListing(id, {
      status: 'rejected',
      rejection_reason: reason || 'Does not meet campus community guidelines',
      reviewed_by: user?.full_name || 'Prof. Admin',
      reviewed_at: new Date().toISOString(),
    });
  };

  /**
   * Student marks listing as sold: status approved -> sold
   */
  const markAsSold = async (id: string) => {
    await updateListing(id, { status: 'sold' });
  };

  // ================= INQUIRIES OPERATIONS =================

  const sendInquiry = async (data: {
    listingId: string;
    receiverId: string;
    message: string;
  }): Promise<Inquiry> => {
    const listing = listings.find(l => l.id === data.listingId);
    const newInquiry: Inquiry = {
      id: `inq-${Date.now()}`,
      listing_id: data.listingId,
      listing_title: listing?.title || 'Listing Inquiry',
      listing_type: listing?.listing_type || 'marketplace',
      listing_image: listing?.images?.[0] || '',
      listing_price: listing?.price || 0,
      sender_id: user?.id || 'anonymous-user',
      sender_name: user?.full_name || 'Student',
      sender_email: user?.email,
      sender_phone: user?.phone,
      receiver_id: data.receiverId,
      receiver_name: listing?.owner_name || 'Seller',
      message: data.message,
      status: 'new',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      replies: [],
    };

    setInquiries(prev => [newInquiry, ...prev]);
    return newInquiry;
  };

  const replyToInquiry = async (inquiryId: string, message: string) => {
    if (!user) return;
    const newReply = {
      id: `rep-${Date.now()}`,
      inquiry_id: inquiryId,
      sender_id: user.id,
      sender_name: user.full_name,
      sender_role: user.role,
      message,
      created_at: new Date().toISOString(),
    };

    setInquiries(prev =>
      prev.map(inq => {
        if (inq.id === inquiryId) {
          return {
            ...inq,
            status: 'read',
            updated_at: new Date().toISOString(),
            replies: [...(inq.replies || []), newReply],
          };
        }
        return inq;
      })
    );
  };

  const updateInquiryStatus = async (inquiryId: string, status: 'new' | 'read' | 'closed') => {
    setInquiries(prev =>
      prev.map(inq => (inq.id === inquiryId ? { ...inq, status } : inq))
    );
  };

  // ================= REVIEWS OPERATIONS =================

  const addReview = async (
    listingId: string,
    rating: number,
    comment: string
  ): Promise<{ success: boolean; error?: string }> => {
    if (!user) return { success: false, error: 'You must be logged in to review.' };

    const existingReview = reviews.find(
      r => r.listing_id === listingId && r.user_id === user.id
    );
    if (existingReview) {
      return { success: false, error: 'You have already reviewed this listing.' };
    }

    const newReview: Review = {
      id: `rev-${Date.now()}`,
      listing_id: listingId,
      user_id: user.id,
      user_name: user.full_name,
      user_avatar: user.avatar_url,
      user_role: user.role,
      rating,
      comment,
      created_at: new Date().toISOString(),
    };

    const nextReviews = [newReview, ...reviews];
    setReviews(nextReviews);

    // Recalculate listing rating
    const listingReviews = nextReviews.filter(r => r.listing_id === listingId);
    const avg =
      listingReviews.reduce((sum, r) => sum + r.rating, 0) / listingReviews.length;

    await updateListing(listingId, {
      reviews_count: listingReviews.length,
      average_rating: Number(avg.toFixed(1)),
    });

    return { success: true };
  };

  const getListingReviews = (listingId: string): Review[] => {
    return reviews.filter(r => r.listing_id === listingId);
  };

  // ================= FAVORITES OPERATIONS =================

  const toggleFavorite = (listingId: string) => {
    setFavorites(prev => {
      if (prev.includes(listingId)) {
        return prev.filter(id => id !== listingId);
      } else {
        return [...prev, listingId];
      }
    });
  };

  const isFavorite = (listingId: string): boolean => {
    return favorites.includes(listingId);
  };

  // ================= REPORTS OPERATIONS =================

  const submitReport = async (data: {
    listingId: string;
    reason: Report['reason'];
    description: string;
  }) => {
    const listing = listings.find(l => l.id === data.listingId);
    const newReport: Report = {
      id: `rep-${Date.now()}`,
      listing_id: data.listingId,
      listing_title: listing?.title || 'Reported Listing',
      listing_type: listing?.listing_type || 'marketplace',
      reporter_id: user?.id || 'anonymous',
      reporter_name: user?.full_name || 'Student Reporter',
      reason: data.reason,
      description: data.description,
      status: 'pending',
      created_at: new Date().toISOString(),
    };

    setReports(prev => [newReport, ...prev]);
  };

  const updateReportStatus = async (reportId: string, status: Report['status']) => {
    setReports(prev =>
      prev.map(r => (r.id === reportId ? { ...r, status } : r))
    );
  };

  const resetDemoData = () => {
    setListings([]);
    setInquiries([]);
    setReviews([]);
    setReports([]);
    setFavorites([]);
    localStorage.removeItem(LS_LISTINGS_KEY);
    localStorage.removeItem(LS_INQUIRIES_KEY);
    localStorage.removeItem(LS_REVIEWS_KEY);
    localStorage.removeItem(LS_REPORTS_KEY);
    localStorage.removeItem(LS_FAVORITES_KEY);
  };

  return (
    <DataContext.Provider
      value={{
        listings,
        inquiries,
        reviews,
        reports,
        favorites,
        isLoading,
        addListing,
        updateListing,
        deleteListing,
        approveListing,
        rejectListing,
        markAsSold,
        refreshListings: fetchListings,
        sendInquiry,
        replyToInquiry,
        updateInquiryStatus,
        addReview,
        getListingReviews,
        toggleFavorite,
        isFavorite,
        submitReport,
        updateReportStatus,
        resetDemoData,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};
