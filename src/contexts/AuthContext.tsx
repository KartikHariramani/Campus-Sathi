import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile, UserRole, isAuthorizedAdminEmail } from '../types';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

interface AuthContextType {
  user: UserProfile | null;
  role: UserRole | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password?: string) => Promise<{ success: boolean; error?: string; role?: UserRole }>;
  register: (data: {
    fullName: string;
    email: string;
    phone: string;
    role: UserRole;
    password?: string;
  }) => Promise<{ success: boolean; error?: string; role?: UserRole }>;
  logout: () => Promise<void>;
  updateProfile: (updated: Partial<Omit<UserProfile, 'role' | 'id' | 'created_at' | 'is_verified' | 'is_blocked'>>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const LOCAL_STORAGE_USER_KEY = 'campus_sathi_auth_session';
const LOCAL_STORAGE_REGISTERED_USERS_KEY = 'campus_sathi_registered_users';

/**
 * Enforce that role 'admin' can ONLY be held if authenticated email is in the authorized list:
 * 1. hgkamble@gcoen.ac.in
 * 2. knhariramani@gcoen.ac.in
 * 3. assonekar@gcoen.ac.in
 */
const enforceSecurityRole = (profile: UserProfile): UserProfile => {
  const isAdminAuthorized = isAuthorizedAdminEmail(profile.email);
  if (isAdminAuthorized) {
    return { ...profile, role: 'admin' };
  }
  if (profile.role === 'admin') {
    // Demote any non-authorized email attempting to claim admin
    return { ...profile, role: 'student' };
  }
  return profile;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Start with null — never auto-authenticate fake or demo users
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Helper to load registered users cache for offline testing
  const getOfflineRegisteredUsers = (): UserProfile[] => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_REGISTERED_USERS_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch {
      // ignore
    }
    return [];
  };

  // Sync session with Supabase Auth state listener
  useEffect(() => {
    let isMounted = true;

    const initializeAuth = async () => {
      if (isSupabaseConfigured && supabase) {
        try {
          const { data: { session } } = await supabase.auth.getSession();
          if (session?.user && isMounted) {
            const { data: profile, error } = await supabase
              .from('profiles')
              .select('*')
              .eq('id', session.user.id)
              .single();

            if (profile && !error && isMounted) {
              const verifiedUser = enforceSecurityRole(profile as UserProfile);
              setUser(verifiedUser);
              localStorage.setItem(LOCAL_STORAGE_USER_KEY, JSON.stringify(verifiedUser));
            }
          }

          // Listen for Supabase auth state changes
          const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
            if (!isMounted) return;
            if ((event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') && session?.user) {
              const { data: profile } = await supabase!
                .from('profiles')
                .select('*')
                .eq('id', session.user.id)
                .single();

              if (profile && isMounted) {
                const verifiedUser = enforceSecurityRole(profile as UserProfile);
                setUser(verifiedUser);
                localStorage.setItem(LOCAL_STORAGE_USER_KEY, JSON.stringify(verifiedUser));
              }
            } else if (event === 'SIGNED_OUT') {
              setUser(null);
              localStorage.removeItem(LOCAL_STORAGE_USER_KEY);
            }
          });

          if (isMounted) {
            setIsLoading(false);
          }

          return () => {
            authListener.subscription.unsubscribe();
          };
        } catch (err) {
          console.warn('Supabase auth session sync notice:', err);
        }
      } else {
        // Offline / local storage session check
        try {
          const saved = localStorage.getItem(LOCAL_STORAGE_USER_KEY);
          if (saved) {
            const parsed = JSON.parse(saved);
            if (parsed && parsed.id && parsed.email) {
              const verifiedUser = enforceSecurityRole(parsed);
              setUser(verifiedUser);
            }
          }
        } catch {
          // ignore
        }
      }

      if (isMounted) {
        setIsLoading(false);
      }
    };

    initializeAuth();

    return () => {
      isMounted = false;
    };
  }, []);

  const login = async (
    email: string,
    password?: string
  ): Promise<{ success: boolean; error?: string; role?: UserRole }> => {
    setIsLoading(true);
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !password) {
      setIsLoading(false);
      return { success: false, error: 'Please enter both email and password.' };
    }

    try {
      if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });

        if (error) {
          setIsLoading(false);
          return { success: false, error: error.message || 'Invalid email or password.' };
        }

        if (data.user) {
          const authenticatedEmail = (data.user.email || cleanEmail).toLowerCase();
          const isAdmin = isAuthorizedAdminEmail(authenticatedEmail);

          const { data: profile, error: profileErr } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', data.user.id)
            .single();

          let finalRole: UserRole = isAdmin ? 'admin' : ((profile?.role as UserRole) || 'student');
          if (finalRole === 'admin' && !isAdmin) {
            finalRole = 'student';
          }

          const finalUser: UserProfile = {
            id: data.user.id,
            full_name: profile?.full_name || (isAdmin ? 'Prof. GCOEN Admin' : 'GCOEN Student'),
            email: authenticatedEmail,
            phone: profile?.phone || '',
            role: finalRole,
            avatar_url: profile?.avatar_url,
            college_name: profile?.college_name || 'Government College of Engineering, Nagpur (GCOEN)',
            is_verified: true,
            is_blocked: false,
            created_at: profile?.created_at || new Date().toISOString(),
          };

          setUser(finalUser);
          localStorage.setItem(LOCAL_STORAGE_USER_KEY, JSON.stringify(finalUser));
          setIsLoading(false);
          return { success: true, role: finalRole };
        }
      }

      // Offline Registered Users Database Verification
      const offlineUsers = getOfflineRegisteredUsers();
      const matchedUser = offlineUsers.find(
        (u) => u.email.toLowerCase() === cleanEmail
      );

      if (!matchedUser) {
        setIsLoading(false);
        // Strict rejection of unregistered accounts
        return { success: false, error: 'No account found. Please register first.' };
      }

      // In offline mode without Supabase backend, accept password with min length check
      if (password.length < 6) {
        setIsLoading(false);
        return { success: false, error: 'Invalid email or password.' };
      }

      const finalUser = enforceSecurityRole(matchedUser);
      setUser(finalUser);
      localStorage.setItem(LOCAL_STORAGE_USER_KEY, JSON.stringify(finalUser));
      setIsLoading(false);
      return { success: true, role: finalUser.role };
    } catch (err: unknown) {
      setIsLoading(false);
      const msg = err instanceof Error ? err.message : 'Invalid email or password.';
      return { success: false, error: msg };
    }
  };

  const register = async (data: {
    fullName: string;
    email: string;
    phone: string;
    role: UserRole;
    password?: string;
  }): Promise<{ success: boolean; error?: string; role?: UserRole }> => {
    // Critical Security Guard: Admin role is strictly forbidden from public registration
    if (data.role === 'admin' || isAuthorizedAdminEmail(data.email)) {
      return { success: false, error: 'Admin accounts cannot be registered publicly.' };
    }

    if (!data.fullName.trim() || !data.email.trim() || !data.phone.trim() || !data.password) {
      return { success: false, error: 'All fields are required.' };
    }

    setIsLoading(true);
    const cleanEmail = data.email.trim().toLowerCase();

    try {
      if (isSupabaseConfigured && supabase && data.password) {
        const { data: authData, error: authError } = await supabase.auth.signUp({
          email: cleanEmail,
          password: data.password,
          options: {
            data: {
              full_name: data.fullName.trim(),
              role: data.role,
              phone: data.phone.trim(),
            },
          },
        });

        if (authError) {
          setIsLoading(false);
          return { success: false, error: authError.message };
        }

        if (authData.user) {
          const newProfile: UserProfile = {
            id: authData.user.id,
            full_name: data.fullName.trim(),
            email: cleanEmail,
            phone: data.phone.trim(),
            role: data.role,
            college_name: 'Government College of Engineering, Nagpur (GCOEN)',
            is_verified: data.role === 'student',
            is_blocked: false,
            created_at: new Date().toISOString(),
          };

          const { error: profileError } = await supabase.from('profiles').upsert(newProfile);
          if (profileError) {
            console.error('Profile creation error:', profileError);
          }

          setUser(newProfile);
          localStorage.setItem(LOCAL_STORAGE_USER_KEY, JSON.stringify(newProfile));
          setIsLoading(false);
          return { success: true, role: data.role };
        }
      }

      // Offline Registered Profile
      const offlineUsers = getOfflineRegisteredUsers();
      const isAlreadyExisting = offlineUsers.some(
        (u) => u.email.toLowerCase() === cleanEmail
      );

      if (isAlreadyExisting) {
        setIsLoading(false);
        return { success: false, error: 'An account with this email address already exists. Please log in.' };
      }

      const newLocalUser: UserProfile = {
        id: `user-${Date.now()}`,
        full_name: data.fullName.trim(),
        email: cleanEmail,
        phone: data.phone.trim(),
        role: data.role,
        college_name: 'Government College of Engineering, Nagpur (GCOEN)',
        is_verified: data.role === 'student',
        is_blocked: false,
        created_at: new Date().toISOString(),
      };

      const updatedOfflineUsers = [...offlineUsers, newLocalUser];
      localStorage.setItem(LOCAL_STORAGE_REGISTERED_USERS_KEY, JSON.stringify(updatedOfflineUsers));

      setUser(newLocalUser);
      localStorage.setItem(LOCAL_STORAGE_USER_KEY, JSON.stringify(newLocalUser));
      setIsLoading(false);
      return { success: true, role: data.role };
    } catch (err: unknown) {
      setIsLoading(false);
      const msg = err instanceof Error ? err.message : 'Registration failed.';
      return { success: false, error: msg };
    }
  };

  const logout = async () => {
    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.auth.signOut();
      } catch (e) {
        console.warn('Signout notice:', e);
      }
    }
    setUser(null);
    localStorage.removeItem(LOCAL_STORAGE_USER_KEY);
  };

  // Safe update: Cannot alter role, id, created_at, or verification status
  const updateProfile = async (
    updated: Partial<Omit<UserProfile, 'role' | 'id' | 'created_at' | 'is_verified' | 'is_blocked'>>
  ) => {
    if (!user) return;

    // Strict sanitization: Never mutate role or verification flags from profile updates
    const sanitizedUpdates = {
      full_name: updated.full_name ? updated.full_name.trim() : user.full_name,
      phone: updated.phone ? updated.phone.trim() : user.phone,
      avatar_url: updated.avatar_url ? updated.avatar_url.trim() : user.avatar_url,
      college_name: updated.college_name ? updated.college_name.trim() : user.college_name,
    };

    const updatedUser: UserProfile = {
      ...user,
      ...sanitizedUpdates,
    };

    setUser(updatedUser);
    localStorage.setItem(LOCAL_STORAGE_USER_KEY, JSON.stringify(updatedUser));

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase
          .from('profiles')
          .update(sanitizedUpdates)
          .eq('id', user.id);
      } catch (e) {
        console.warn('Supabase updateProfile error:', e);
      }
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role: user?.role || null,
        isAuthenticated: !!user,
        isLoading,
        login,
        register,
        logout,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

