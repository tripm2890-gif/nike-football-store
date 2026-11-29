'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { X, Sparkles, Flame, ArrowRight, ShieldCheck, Truck } from 'lucide-react';

export const PromoAdModal: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [hasShown, setHasShown] = useState(false);

  useEffect(() => {
    // Show after slight delay for high impact
    const timer = setTimeout(() => {
      const dismissed = typeof window !== 'undefined' ? sessionStorage.getItem('nike_poster_v2_seen') : null;
      if (!dismissed) {
        setIsOpen(true);
        setHasShown(true);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  const handleClose = () => {
    setIsOpen(false);
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('nike_poster_v2_seen', 'true');
    }
  };

  const handleOpen = () => {
    setIsOpen(true);
  };

  return (
    <>
      {/* Floating Re-open Button if closed (Đặt bên góc trái để không đè lên bóng chat bên phải) */}
      <button
        onClick={handleOpen}
        aria-label="Xem lại poster giới thiệu"
        className="fixed bottom-6 left-6 z-40 px-3.5 py-2 rounded-full bg-gradient-to-r from-red-600 via-rose-600 to-pink-600 text-white font-bold text-xs uppercase tracking-wider shadow-lg hover:scale-105 transition duration-300 flex items-center gap-2 cursor-pointer border border-red-300/40"
      >
        <Sparkles className="w-4 h-4 fill-white animate-spin" style={{ animationDuration: '4s' }} />
        <span className="hidden sm:inline">Poster Giới Thiệu</span>
        <span className="sm:hidden">Poster</span>
      </button>

      {/* Full Promo Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-xl bg-white rounded-3xl overflow-hidden shadow-2xl border-2 border-red-500/80 text-gray-900 animate-scale-in max-h-[94vh] flex flex-col">
            {/* Close Button */}
            <button
              onClick={handleClose}
              className="absolute top-3.5 right-3.5 z-20 w-8 h-8 rounded-full bg-black/70 hover:bg-black text-white flex items-center justify-center transition cursor-pointer shadow-md"
              aria-label="Đóng poster giới thiệu"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Top Announcement Bar */}
            <div className="bg-gradient-to-r from-red-600 via-rose-600 to-red-600 px-4 py-2 text-center text-white font-black text-[11px] sm:text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 shrink-0 shadow-xs">
              <Sparkles className="w-3.5 h-3.5 fill-white" />
              <span>POSTER GIỚI THIỆU THƯƠNG HIỆU • KHÔNG NGỪNG BỎ CUỘC</span>
              <Sparkles className="w-3.5 h-3.5 fill-white" />
            </div>

            {/* Scrollable Content Body */}
            <div className="overflow-y-auto p-4 sm:p-6 space-y-4">
              {/* Introduction Poster Image in 16:9 */}
              <div className="relative aspect-[16/9] w-full rounded-2xl overflow-hidden border border-gray-200 shadow-md bg-black">
                <Image
                  src="/images/banners/hero_ad_poster.jpg"
                  alt="Poster giới thiệu Nike: Không Ngừng Bỏ Cuộc"
                  fill
                  priority
                  className="object-cover"
                />
                <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-red-600/90 backdrop-blur-xs text-white font-extrabold text-[10px] uppercase tracking-wider border border-white/20">
                  POSTER GIỚI THIỆU 2026
                </div>
              </div>

              {/* Title and Promo Highlights */}
              <div className="space-y-1.5 text-center">
                <span className="text-[10px] font-black uppercase tracking-widest text-red-600 block">
                  TINH THẦN BẤT DIỆT • JUST DO IT
                </span>
                <h3 className="text-lg sm:text-2xl font-black text-gray-950 uppercase tracking-tight">
                  KHÔNG NGỪNG <span className="text-red-600">BỎ CUỘC</span>
                </h3>
                <p className="text-xs text-gray-600 leading-relaxed font-medium">
                  Đánh thức bản lĩnh chiến binh trên sân cỏ. Trang bị ngay những đôi giày bóng đá Nike chính hãng đỉnh cao nhất cho <strong>Sân Cỏ Nhân Tạo (TF)</strong> và <strong>Sân Cỏ Tự Nhiên (FG)</strong>.
                </p>
              </div>

              {/* Reassurance perks */}
              <div className="grid grid-cols-2 gap-2 text-[11px] font-semibold text-gray-700 bg-red-50/60 p-3 rounded-2xl border border-red-100">
                <div className="flex items-center gap-1.5 text-red-950">
                  <ShieldCheck className="w-4 h-4 text-red-600 shrink-0" />
                  <span>Bảo hành chính hãng 12T</span>
                </div>
                <div className="flex items-center gap-1.5 text-red-950">
                  <Truck className="w-4 h-4 text-red-600 shrink-0" />
                  <span>Freeship &amp; Tặng vớ Nike</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                <Link
                  href="/products?ground=TF"
                  onClick={handleClose}
                  className="py-3 px-4 rounded-xl bg-gradient-to-r from-pink-600 to-rose-600 hover:opacity-95 text-white font-black text-xs uppercase tracking-wider transition shadow-sm flex items-center justify-center gap-2 cursor-pointer text-center"
                >
                  <Flame className="w-4 h-4 fill-white text-white" />
                  <span>Xem Giày Cỏ Nhân Tạo (TF)</span>
                </Link>

                <Link
                  href="/products?ground=FG"
                  onClick={handleClose}
                  className="py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs uppercase tracking-wider transition shadow-sm flex items-center justify-center gap-2 cursor-pointer text-center"
                >
                  <ArrowRight className="w-4 h-4" />
                  <span>Xem Giày Cỏ Tự Nhiên (FG)</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
