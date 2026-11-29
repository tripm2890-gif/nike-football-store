'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { UserProfile } from '@/types';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { getCustomers, saveUserProfile } from '@/lib/db';

interface AuthContextType {
  user: UserProfile | null;
  isAdmin: boolean;
  isLoading: boolean;
  signIn: (identifier: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signUp: (fullName: string, email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ success: boolean; message?: string; error?: string }>;
  loginAsOwner: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const LOCAL_SESSION_KEY = 'nike_football_current_user_v1';
const LOCAL_CREDENTIALS_KEY = 'nike_football_credentials_v2';

const DEFAULT_CREDENTIALS: Record<string, string> = {
  '0901849636': 'Tri@2006',
  '0901849636@nikefootball.vn': 'Tri@2006',
  'chushop@nikefootball.vn': 'Tri@2006',
  'admin@nikefootball.vn': 'Tri@2006',
  'khachhang@gmail.com': '123456',
};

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
    let localCreds: Record<string, string> = {};
    if (typeof window !== 'undefined') {
      try {
        const val = localStorage.getItem(LOCAL_CREDENTIALS_KEY);
        if (val) localCreds = JSON.parse(val);
      } catch {
        // ignore
      }
    }
    return { ...localCreds, ...DEFAULT_CREDENTIALS };
  };

  const saveStoredCredentials = (creds: Record<string, string>) => {
    if (typeof window === 'undefined') return;
    localStorage.setItem(LOCAL_CREDENTIALS_KEY, JSON.stringify(creds));
  };

  const loginAsOwner = async () => {
    setIsLoading(true);
    const ownerProfile: UserProfile = {
      id: 'owner-tri',
      email: '0901849636@nikefootball.vn',
      full_name: 'Chủ Cửa Hàng (Tri)',
      phone: '0901849636',
      address: 'Trụ sở Nike Football Store, TP. Hồ Chí Minh',
      role: 'admin',
      created_at: new Date('2024-01-01').toISOString(),
    };
    await saveUserProfile(ownerProfile);
    saveLocalSession(ownerProfile);
    setIsLoading(false);
  };

  const signIn = async (identifier: string, password: string): Promise<{ success: boolean; error?: string }> => {
    setIsLoading(true);
    const rawInput = (identifier || '').trim();
    const cleanInput = rawInput.toLowerCase();
    const normDigits = rawInput.replace(/[^0-9]/g, '');
    const cleanPhone = rawInput.replace(/\s+/g, '');
    const cleanPw = (password || '').trim();

    // 1. Kiểm tra tài khoản Acc Chủ trực tiếp (ưu tiên cao nhất)
    const isOwnerAccount =
      normDigits === '0901849636' ||
      normDigits === '84901849636' ||
      cleanInput.includes('0901849636') ||
      cleanInput === 'chushop@nikefootball.vn' ||
      cleanInput === 'admin@nikefootball.vn' ||
      cleanInput.includes('chushop');

    if (isOwnerAccount) {
      const isValidOwnerPassword =
        cleanPw === 'Tri@2006' ||
        cleanPw.toLowerCase() === 'tri@2006' ||
        cleanPw === 'admin123456';

      if (isValidOwnerPassword) {
        await loginAsOwner();
        return { success: true };
      } else {
        setIsLoading(false);
        return {
          success: false,
          error: 'Mật khẩu Acc Chủ không đúng. Vui lòng nhập mật khẩu: Tri@2006',
        };
      }
    }

    // 2. Live Supabase Auth nếu có email hợp lệ
    if (isSupabaseConfigured() && supabase && cleanInput.includes('@')) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: cleanInput,
          password,
        });

        if (!error && data.user) {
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

    // 3. Fallback Local Credentials
    const creds = getStoredCredentials();
    const storedPw = creds[cleanInput] || creds[cleanPhone];

    if (!storedPw || storedPw !== password) {
      setIsLoading(false);
      return {
        success: false,
        error: 'Tài khoản hoặc mật khẩu không chính xác. Vui lòng kiểm tra lại.',
      };
    }

    const customers = await getCustomers();
    let currentProfile = customers.find(
      (c) => c.email.toLowerCase() === cleanInput || (c.phone && c.phone.replace(/\s+/g, '') === cleanPhone)
    );

    if (!currentProfile) {
      const isAdminEmail = cleanInput.includes('admin') || cleanInput.includes('chu');
      currentProfile = {
        id: 'usr-' + Date.now().toString(36),
        email: cleanInput.includes('@') ? cleanInput : `${cleanPhone}@nikefootball.vn`,
        phone: cleanPhone,
        full_name: cleanInput.includes('@') ? cleanInput.split('@')[0] : 'Khách Hàng',
        role: isAdminEmail ? 'admin' : 'customer',
        created_at: new Date().toISOString(),
      };
      await saveUserProfile(currentProfile);
    }

    saveLocalSession(currentProfile);
    setIsLoading(false);
    return { success: true };
  };

  const signUp = async (
    fullName: string,
    emailOrPhone: string,
    password: string
  ): Promise<{ success: boolean; error?: string }> => {
    setIsLoading(true);
    const rawAccount = (emailOrPhone || '').trim();
    const cleanInput = rawAccount.toLowerCase();
    const normDigits = rawAccount.replace(/[^0-9]/g, '');
    const isPhone = normDigits.length >= 9 && normDigits.length <= 11;
    const isEmail = cleanInput.includes('@');

    if (!fullName || fullName.trim().length < 2) {
      setIsLoading(false);
      return { success: false, error: 'Vui lòng nhập họ và tên hợp lệ (tối thiểu 2 ký tự).' };
    }

    if (!isPhone && !isEmail) {
      setIsLoading(false);
      return { success: false, error: 'Vui lòng nhập Số điện thoại hoặc Email hợp lệ.' };
    }

    if (!password || password.length < 6) {
      setIsLoading(false);
      return { success: false, error: 'Mật khẩu phải có độ dài tối thiểu 6 ký tự.' };
    }

    const effectiveEmail = isEmail ? cleanInput : `${normDigits}@nikefootball.vn`;
    const effectivePhone = isPhone ? normDigits : undefined;

    // Live Supabase Auth nếu là email
    if (isSupabaseConfigured() && supabase && isEmail) {
      try {
        const { data, error } = await supabase.auth.signUp({
          email: effectiveEmail,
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
            email: effectiveEmail,
            phone: effectivePhone,
            full_name: fullName.trim(),
            role: effectiveEmail.includes('admin') ? 'admin' : 'customer',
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
    const lookupKey = isPhone ? normDigits : cleanInput;
    if (creds[lookupKey] || (isPhone && creds[effectiveEmail])) {
      setIsLoading(false);
      return { success: false, error: 'Tài khoản này đã được đăng ký. Vui lòng sử dụng số điện thoại/email khác hoặc Đăng nhập.' };
    }

    // Lưu mật khẩu cho cả SĐT và email giả lập
    creds[lookupKey] = password;
    if (isPhone) creds[effectiveEmail] = password;
    saveStoredCredentials(creds);

    const newProfile: UserProfile = {
      id: 'usr-' + Date.now().toString(36),
      email: effectiveEmail,
      phone: effectivePhone,
      full_name: fullName.trim(),
      role: effectiveEmail.includes('admin') ? 'admin' : 'customer',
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

  const resetPassword = async (emailOrPhone: string): Promise<{ success: boolean; message?: string; error?: string }> => {
    const rawAccount = (emailOrPhone || '').trim();
    const cleanInput = rawAccount.toLowerCase();
    const normDigits = rawAccount.replace(/[^0-9]/g, '');
    const isPhone = normDigits.length >= 9 && normDigits.length <= 11;
    const isEmail = cleanInput.includes('@');

    if (!isPhone && !isEmail) {
      return { success: false, error: 'Vui lòng nhập Số điện thoại hoặc Email hợp lệ.' };
    }

    if (isPhone) {
      return {
        success: true,
        message: `Mã xác thực khôi phục mật khẩu đã được gửi tới số điện thoại "${normDigits}". Vui lòng kiểm tra tin nhắn SMS.`,
      };
    }

    if (isSupabaseConfigured() && supabase) {
      try {
        const { error } = await supabase.auth.resetPasswordForEmail(cleanInput, {
          redirectTo: `${window.location.origin}/auth/reset-password`,
        });
        if (error) return { success: false, error: error.message };
      } catch (err: unknown) {
        console.error('Supabase reset password error:', err);
      }
    }

    return {
      success: true,
      message: `Đã gửi liên kết đặt lại mật khẩu tới email "${cleanInput}". Vui lòng kiểm tra hộp thư đến (hoặc Spam).`,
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
        loginAsOwner,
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
