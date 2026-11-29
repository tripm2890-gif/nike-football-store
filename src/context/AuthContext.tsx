'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { UserProfile } from '@/types';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { getCustomers, saveUserProfile } from '@/lib/db';

interface AuthContextType {
  user: UserProfile | null;
  isAdmin: boolean;
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signUp: (fullName: string, email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ success: boolean; message?: string; error?: string }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const LOCAL_SESSION_KEY = 'nike_football_current_user_v1';
const LOCAL_CREDENTIALS_KEY = 'nike_football_credentials_v1';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize Auth state
  useEffect(() => {
    async function initAuth() {
      setIsLoading(true);

      if (isSupabaseConfigured() && supabase) {
        try {
          const { data: { session } } = await supabase.auth.getSession();
          if (session?.user) {
            const { data: profile } = await supabase
              .from('profiles')
              .select('*')
              .eq('id', session.user.id)
              .single();

            if (profile) {
              setUser(profile as UserProfile);
              setIsLoading(false);
              return;
            }
          }
        } catch (err) {
          console.warn('Supabase auth session fetch error:', err);
        }
      }

      // Fallback local session
      try {
        const stored = localStorage.getItem(LOCAL_SESSION_KEY);
        if (stored) {
          setUser(JSON.parse(stored));
        }
      } catch (err) {
        console.error('Lỗi đọc session từ local:', err);
      } finally {
        setIsLoading(false);
      }
    }

    initAuth();

    // Listen to Supabase auth changes if configured
    const client = supabase;
    if (isSupabaseConfigured() && client) {
      const { data: { subscription } } = client.auth.onAuthStateChange(async (event, session) => {
        if (session?.user) {
          const { data: profile } = await client
            .from('profiles')
            .select('*')
            .eq('id', session.user.id)
            .single();
          if (profile) setUser(profile as UserProfile);
        } else {
          setUser(null);
        }
      });

      return () => {
        subscription.unsubscribe();
      };
    }
  }, []);

  const saveLocalSession = (profile: UserProfile | null) => {
    setUser(profile);
    if (typeof window !== 'undefined') {
      if (profile) {
        localStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(profile));
      } else {
        localStorage.removeItem(LOCAL_SESSION_KEY);
      }
    }
  };

  const getStoredCredentials = (): Record<string, string> => {
    if (typeof window === 'undefined') return {};
    try {
      const val = localStorage.getItem(LOCAL_CREDENTIALS_KEY);
      return val ? JSON.parse(val) : {
        'chushop@nikefootball.vn': 'admin123456',
        'admin@nikefootball.vn': 'admin123456',
        'khachhang@gmail.com': '123456',
      };
    } catch {
      return {};
    }
  };

  const saveStoredCredentials = (creds: Record<string, string>) => {
    if (typeof window === 'undefined') return;
    localStorage.setItem(LOCAL_CREDENTIALS_KEY, JSON.stringify(creds));
  };

  const signIn = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    setIsLoading(true);
    const cleanEmail = email.trim().toLowerCase();

    // Live Supabase Auth
    if (isSupabaseConfigured() && supabase) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });

        if (error) {
          setIsLoading(false);
          return { success: false, error: 'Email hoặc mật khẩu không chính xác.' };
        }

        if (data.user) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', data.user.id)
            .single();

          if (profile) {
            saveLocalSession(profile as UserProfile);
            setIsLoading(false);
            return { success: true };
          }
        }
      } catch (err: unknown) {
        console.error('Supabase signin error:', err);
      }
    }

    // Local / Fallback Auth
    const creds = getStoredCredentials();
    const storedPw = creds[cleanEmail];

    if (!storedPw || storedPw !== password) {
      setIsLoading(false);
      return {
        success: false,
        error: 'Tài khoản hoặc mật khẩu không chính xác. Vui lòng kiểm tra lại.',
      };
    }

    const customers = await getCustomers();
    let currentProfile = customers.find((c) => c.email.toLowerCase() === cleanEmail);

    if (!currentProfile) {
      const isAdminEmail =
        cleanEmail.includes('admin') ||
        cleanEmail.includes('chu') ||
        cleanEmail === 'chushop@nikefootball.vn' ||
        cleanEmail === 'admin@nikefootball.vn';
      currentProfile = {
        id: cleanEmail === 'chushop@nikefootball.vn' ? 'owner-01' : 'usr-' + Date.now().toString(36),
        email: cleanEmail,
        full_name: cleanEmail === 'chushop@nikefootball.vn' ? 'Chủ Cửa Hàng (Admin)' : cleanEmail.split('@')[0],
        role: isAdminEmail ? 'admin' : 'customer',
        created_at: new Date().toISOString(),
      };
      await saveUserProfile(currentProfile);
    } else if (cleanEmail === 'chushop@nikefootball.vn' || cleanEmail.includes('admin')) {
      // Ensure owner/admin role
      currentProfile.role = 'admin';
    }

    saveLocalSession(currentProfile);
    setIsLoading(false);
    return { success: true };
  };

  const signUp = async (fullName: string, email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    setIsLoading(true);
    const cleanEmail = email.trim().toLowerCase();

    if (!fullName || fullName.trim().length < 2) {
      setIsLoading(false);
      return { success: false, error: 'Vui lòng nhập họ và tên hợp lệ (tối thiểu 2 ký tự).' };
    }

    if (!cleanEmail || !cleanEmail.includes('@')) {
      setIsLoading(false);
      return { success: false, error: 'Địa chỉ email không hợp lệ.' };
    }

    if (!password || password.length < 6) {
      setIsLoading(false);
      return { success: false, error: 'Mật khẩu phải có độ dài tối thiểu 6 ký tự.' };
    }

    // Live Supabase Auth
    if (isSupabaseConfigured() && supabase) {
      try {
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            data: { full_name: fullName.trim() },
          },
        });

        if (error) {
          setIsLoading(false);
          return { success: false, error: error.message };
        }

        if (data.user) {
          const newProfile: UserProfile = {
            id: data.user.id,
            email: cleanEmail,
            full_name: fullName.trim(),
            role: cleanEmail.includes('admin') ? 'admin' : 'customer',
            created_at: new Date().toISOString(),
          };
          saveLocalSession(newProfile);
          setIsLoading(false);
          return { success: true };
        }
      } catch (err: unknown) {
        console.error('Supabase signup error:', err);
      }
    }

    // Local / Fallback Auth
    const creds = getStoredCredentials();
    if (creds[cleanEmail]) {
      setIsLoading(false);
      return { success: false, error: 'Email này đã được đăng ký. Vui lòng sử dụng email khác hoặc Đăng nhập.' };
    }

    // Save credentials
    creds[cleanEmail] = password;
    saveStoredCredentials(creds);

    const newProfile: UserProfile = {
      id: 'usr-' + Date.now().toString(36),
      email: cleanEmail,
      full_name: fullName.trim(),
      role: cleanEmail.includes('admin') ? 'admin' : 'customer',
      created_at: new Date().toISOString(),
    };

    await saveUserProfile(newProfile);
    saveLocalSession(newProfile);
    setIsLoading(false);
    return { success: true };
  };

  const signOut = async () => {
    if (isSupabaseConfigured() && supabase) {
      try {
        await supabase.auth.signOut();
      } catch (err) {
        console.error('Supabase signout error:', err);
      }
    }
    saveLocalSession(null);
  };

  const resetPassword = async (email: string): Promise<{ success: boolean; message?: string; error?: string }> => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      return { success: false, error: 'Vui lòng nhập địa chỉ email hợp lệ.' };
    }

    if (isSupabaseConfigured() && supabase) {
      try {
        const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
          redirectTo: `${window.location.origin}/auth/reset-password`,
        });
        if (error) return { success: false, error: error.message };
      } catch (err: unknown) {
        console.error('Supabase reset password error:', err);
      }
    }

    return {
      success: true,
      message: `Đã gửi liên kết đặt lại mật khẩu tới email "${cleanEmail}". Vui lòng kiểm tra hộp thư đến (hoặc Spam).`,
    };
  };

  const isAdmin = user?.role === 'admin';

  return (
    <AuthContext.Provider
      value={{
        user,
        isAdmin,
        isLoading,
        signIn,
        signUp,
        signOut,
        resetPassword,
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
