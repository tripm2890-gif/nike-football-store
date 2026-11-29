'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Lock, Mail, AlertCircle, ArrowRight, Shield, UserCheck, ShoppingBag } from 'lucide-react';

function SignInContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get('redirect') || '';
  const { signIn } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const result = await signIn(email, password);

    if (result.success) {
      if (
        email.toLowerCase().includes('admin') ||
        email.toLowerCase().includes('chu') ||
        email.replace(/\s+/g, '') === '0901849636'
      ) {
        router.push('/admin');
      } else if (redirectUrl) {
        router.push(redirectUrl);
      } else {
        router.push('/');
      }
    } else {
      setError(result.error || 'Đăng nhập không thành công.');
      setIsSubmitting(false);
    }
  };

  const handleQuickFill = (testEmail: string, testPw: string) => {
    setEmail(testEmail);
    setPassword(testPw);
    setError(null);
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16 sm:py-24 bg-white">
      <div className="bg-white border border-gray-200 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-pink-50 border border-pink-200 text-pink-600 flex items-center justify-center mx-auto shadow-2xs">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-black text-gray-950 uppercase tracking-tight font-sans">
            Đăng Nhập Tài Khoản
          </h1>
          <p className="text-xs text-gray-500">
            {redirectUrl === '/checkout'
              ? 'Đăng nhập để tiếp tục thanh toán và đặt giày Nike'
              : 'Truy cập để quản lý đơn hàng và trải nghiệm mua sắm Nike'}
          </p>
        </div>

        {/* Redirect Notice */}
        {redirectUrl === '/checkout' && (
          <div className="p-3 bg-pink-50 border border-pink-200 rounded-2xl text-xs text-pink-800 flex items-center gap-2">
            <ShoppingBag className="w-4 h-4 text-pink-600 shrink-0" />
            <span>Giỏ hàng của bạn đã được lưu! Hãy đăng nhập để hoàn tất đơn hàng.</span>
          </div>
        )}

        {/* Error Alert Box */}
        {error && (
          <div className="p-3.5 bg-red-50 border border-red-200 rounded-2xl text-xs text-red-600 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1.5 uppercase">
              Tài Khoản (SĐT hoặc Email)
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                placeholder="0901849636 hoặc email..."
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2.5 pl-10 pr-4 text-xs text-gray-900 focus:outline-none focus:border-pink-500"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold text-gray-700 uppercase">
                Mật Khẩu
              </label>
              <Link
                href="/auth/forgot-password"
                className="text-[11px] text-pink-600 hover:text-pink-700 font-semibold"
              >
                Quên mật khẩu?
              </Link>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2.5 pl-10 pr-4 text-xs text-gray-900 focus:outline-none focus:border-pink-500 font-mono"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 bg-black hover:bg-pink-600 text-white rounded-xl text-xs font-black uppercase tracking-wider transition cursor-pointer shadow-sm flex items-center justify-center gap-2 group disabled:opacity-50"
          >
            {isSubmitting ? (
              <span>Đang xác thực...</span>
            ) : (
              <>
                <span>Đăng Nhập</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Demo Fast Login Buttons */}
        <div className="pt-2 border-t border-gray-100 space-y-2">
          <p className="text-[11px] font-bold text-gray-500 text-center uppercase tracking-wider">
            Tài Khoản Thử Nghiệm Sẵn Có:
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleQuickFill('0901849636', 'Tri@2006')}
              className="py-2 px-2.5 bg-gray-100 hover:bg-pink-50 border border-gray-200 hover:border-pink-200 rounded-xl text-[11px] text-gray-700 hover:text-pink-600 font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <Shield className="w-3.5 h-3.5 text-pink-600" />
              <span>Acc Chủ (Tri)</span>
            </button>
            <button
              type="button"
              onClick={() => handleQuickFill('khachhang@gmail.com', '123456')}
              className="py-2 px-2.5 bg-gray-100 hover:bg-pink-50 border border-gray-200 hover:border-pink-200 rounded-xl text-[11px] text-gray-700 hover:text-pink-600 font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Khách Mẫu</span>
            </button>
          </div>
        </div>

        {/* Footer Link */}
        <div className="text-center pt-2 text-xs text-gray-500">
          Chưa có tài khoản?{' '}
          <Link
            href={redirectUrl ? `/auth/signup?redirect=${encodeURIComponent(redirectUrl)}` : '/auth/signup'}
            className="text-pink-600 font-bold hover:underline"
          >
            Đăng ký tài khoản mới
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function SignInPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-xs text-gray-400">Đang tải trang đăng nhập...</div>}>
      <SignInContent />
    </Suspense>
  );
}
