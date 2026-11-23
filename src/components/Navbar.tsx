'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import {
  ShoppingBag,
  Search,
  User,
  Menu,
  X,
  LogOut,
  Shield,
  Package,
  ChevronDown,
  Sparkles,
  Download
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const router = useRouter();
  const { totalItems, setIsCartOpen } = useCart();
  const { user, isAdmin, signOut } = useAuth();

  const [searchQuery, setSearchQuery] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
      setIsMobileMenuOpen(false);
    }
  };

  const navLinks = [
    { name: 'Trang Chủ', href: '/' },
    { name: 'Mercurial Vapor', href: '/products?category=mercurial' },
    { name: 'Nike Phantom', href: '/products?category=phantom' },
    { name: 'Nike Tiempo', href: '/products?category=tiempo' },
    { name: 'Cỏ Nhân Tạo (TF)', href: '/products?category=tf' },
    { name: 'Cỏ Tự Nhiên (FG)', href: '/products?category=fg' },
    { name: 'Theo Dõi Đơn Hàng', href: '/orders' },
    { name: 'Tất Cả Giày', href: '/products' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-gray-100 shadow-xs">
      {/* Top Banner Notice in Soft Pastel Pink */}
      <div className="bg-gradient-to-r from-pink-50 via-rose-50 to-pink-50 border-b border-pink-100/70 text-pink-700 text-[11px] font-semibold tracking-wider uppercase py-1.5 px-4 flex items-center justify-center gap-3 text-center">
        <span>⚡ NIKE FOOTBALL STORE - BỘ SƯU TẬP GIÀY ĐÁ BÓNG CHÍNH HÃNG 2026 ⚡</span>
        <a
          href="/NIKE_FOOTBALL_STORE.zip"
          download="NIKE_FOOTBALL_STORE.zip"
          className="hidden sm:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-pink-600 hover:bg-black text-white text-[10px] font-bold transition normal-case tracking-normal shadow-2xs"
          title="Tải trọn bộ mã nguồn website về máy"
        >
          <Download className="w-3 h-3" />
          <span>Tải file ZIP về máy</span>
        </a>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20 gap-4">
          {/* Logo & Store Name */}
          <Link href="/" className="flex items-center gap-3 shrink-0 group">
            {/* Nike Swoosh in Pink/Black */}
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-pink-500 to-rose-600 flex items-center justify-center p-2 shadow-sm shadow-pink-200 group-hover:scale-105 transition duration-300">
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                className="w-8 h-8 text-white -rotate-12 transform"
              >
                <path d="M21.707 5.293a1 1 0 0 0-1.414 0L9 16.586l-4.293-4.293a1 1 0 0 0-1.414 1.414l5 5a1 1 0 0 0 1.414 0l12-12a1 1 0 0 0 0-1.414z" />
              </svg>
            </div>
            <div className="flex flex-col">
              <span className="text-xl sm:text-2xl font-black tracking-tight text-gray-900 flex items-center gap-1.5 uppercase font-sans">
                NIKE <span className="text-pink-600">FOOTBALL</span>
              </span>
              <span className="text-[10px] tracking-widest text-gray-500 uppercase font-semibold">
                Store Chính Hãng
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden xl:flex items-center space-x-1">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className="px-3 py-2 text-xs font-bold text-gray-700 hover:text-pink-600 hover:bg-pink-50/60 rounded-xl transition"
              >
                {link.name}
              </Link>
            ))}
          </nav>

          {/* Search Bar - Desktop */}
          <form
            onSubmit={handleSearchSubmit}
            className="hidden md:flex items-center flex-1 max-w-xs relative"
          >
            <input
              type="text"
              placeholder="Tìm Mercurial, Phantom, TF, FG..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-gray-50 hover:bg-white border border-gray-200 rounded-full py-2 pl-4 pr-10 text-xs text-gray-900 placeholder-gray-400 focus:outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-100 transition shadow-2xs"
            />
            <button
              type="submit"
              className="absolute right-3 text-gray-400 hover:text-pink-600 transition cursor-pointer"
            >
              <Search className="w-4 h-4" />
            </button>
          </form>

          {/* Action Icons */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Direct Download ZIP Button */}
            <a
              href="/NIKE_FOOTBALL_STORE.zip"
              download="NIKE_FOOTBALL_STORE.zip"
              className="hidden lg:flex items-center gap-1.5 px-3 py-2 rounded-xl bg-pink-50 hover:bg-pink-100 text-pink-700 border border-pink-200 text-xs font-bold transition shadow-2xs"
              title="Tải toàn bộ mã nguồn website (.ZIP)"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Tải file ZIP</span>
            </a>

            {/* Cart Button */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative p-2.5 rounded-xl bg-gray-50 hover:bg-pink-50 text-gray-700 hover:text-pink-600 border border-gray-200 transition cursor-pointer group"
              aria-label="Giỏ hàng"
            >
              <ShoppingBag className="w-5 h-5 group-hover:scale-105 transition" />
              {totalItems > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-pink-600 text-white text-[11px] font-bold flex items-center justify-center shadow-sm">
                  {totalItems}
                </span>
              )}
            </button>

            {/* User Dropdown / Auth */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setIsUserDropdownOpen(!isUserDropdownOpen)}
                  className="flex items-center gap-2 p-1.5 sm:px-3 sm:py-2 rounded-xl bg-gray-50 hover:bg-gray-100 border border-gray-200 text-gray-800 transition cursor-pointer"
                >
                  <div className="w-7 h-7 rounded-full bg-gradient-to-r from-pink-500 to-rose-500 flex items-center justify-center text-xs font-bold text-white uppercase shadow-xs">
                    {user.full_name?.charAt(0) || 'U'}
                  </div>
                  <span className="hidden sm:inline-block text-xs font-bold max-w-[100px] truncate text-gray-800">
                    {user.full_name}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-gray-500" />
                </button>

                {isUserDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white border border-gray-200 rounded-2xl shadow-xl py-2 z-50 text-xs">
                    <div className="px-4 py-2 border-b border-gray-100">
                      <p className="font-bold text-gray-900 truncate">{user.full_name}</p>
                      <p className="text-gray-500 text-[11px] truncate">{user.email}</p>
                      {isAdmin && (
                        <span className="mt-1 inline-flex items-center gap-1 text-[10px] uppercase font-bold text-pink-600 bg-pink-50 px-2 py-0.5 rounded border border-pink-200">
                          <Shield className="w-3 h-3" /> Quản Trị Viên
                        </span>
                      )}
                    </div>

                    {isAdmin && (
                      <Link
                        href="/admin"
                        onClick={() => setIsUserDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-pink-600 hover:bg-pink-50 transition font-semibold"
                      >
                        <Shield className="w-4 h-4" />
                        <span>Trang Quản Trị (Admin)</span>
                      </Link>
                    )}

                    <Link
                      href="/orders"
                      onClick={() => setIsUserDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-gray-700 hover:bg-gray-50 transition"
                    >
                      <Package className="w-4 h-4 text-gray-500" />
                      <span>Đơn hàng của tôi</span>
                    </Link>

                    <button
                      onClick={() => {
                        setIsUserDropdownOpen(false);
                        signOut();
                      }}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-red-600 hover:bg-red-50 transition text-left cursor-pointer border-t border-gray-100 mt-1 font-semibold"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Đăng xuất</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Link
                  href="/auth/signin"
                  className="px-3.5 py-2 text-xs font-bold text-gray-700 hover:text-black rounded-xl hover:bg-gray-100 transition"
                >
                  Đăng nhập
                </Link>
                <Link
                  href="/auth/signup"
                  className="px-3.5 py-2 text-xs font-bold text-white bg-black hover:bg-pink-600 rounded-xl transition shadow-xs"
                >
                  Đăng ký
                </Link>
              </div>
            )}

            {/* Mobile Menu Toggle Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="xl:hidden p-2 rounded-xl bg-gray-50 text-gray-700 hover:text-black border border-gray-200 transition cursor-pointer"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Search Bar */}
        <div className="md:hidden pb-3">
          <form onSubmit={handleSearchSubmit} className="relative">
            <input
              type="text"
              placeholder="Tìm kiếm giày Nike..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2 pl-4 pr-10 text-xs text-gray-900 placeholder-gray-400 focus:outline-none focus:border-pink-500"
            />
            <button
              type="submit"
              className="absolute right-3 top-2.5 text-gray-400 hover:text-pink-600 transition"
            >
              <Search className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {isMobileMenuOpen && (
        <div className="xl:hidden bg-white border-b border-gray-200 px-4 pt-2 pb-6 space-y-3">
          <div className="flex flex-col space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className="px-3 py-2.5 text-xs font-bold text-gray-800 hover:text-pink-600 hover:bg-pink-50 rounded-xl transition"
              >
                {link.name}
              </Link>
            ))}
          </div>

          {!user && (
            <div className="pt-4 border-t border-gray-100 grid grid-cols-2 gap-2">
              <Link
                href="/auth/signin"
                onClick={() => setIsMobileMenuOpen(false)}
                className="w-full text-center py-2.5 border border-gray-300 text-gray-800 rounded-xl text-xs font-bold"
              >
                Đăng nhập
              </Link>
              <Link
                href="/auth/signup"
                onClick={() => setIsMobileMenuOpen(false)}
                className="w-full text-center py-2.5 bg-black text-white rounded-xl text-xs font-bold"
              >
                Đăng ký
              </Link>
            </div>
          )}

          {user && (
            <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-pink-600 text-white font-bold flex items-center justify-center text-xs">
                  {user.full_name?.charAt(0)}
                </div>
                <span className="text-xs font-bold text-gray-800">{user.full_name}</span>
              </div>
              <button
                onClick={() => {
                  signOut();
                  setIsMobileMenuOpen(false);
                }}
                className="text-xs text-red-600 font-bold cursor-pointer"
              >
                Đăng xuất
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
};
