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
      const dismissed = typeof window !== 'undefined' ? sessionStorage.getItem('nike_cr7_ad_seen') : null;
      if (!dismissed) {
        setIsOpen(true);
        setHasShown(true);
      }
    }, 600);

    return () => clearTimeout(timer);
  }, []);

  const handleClose = () => {
    setIsOpen(false);
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('nike_cr7_ad_seen', 'true');
    }
  };

  const handleOpen = () => {
    setIsOpen(true);
  };

  return (
    <>
      {/* Floating Re-open Button if closed */}
      <button
        onClick={handleOpen}
        aria-label="Xem lại quảng cáo CR7"
        className="fixed bottom-6 left-6 z-40 px-3.5 py-2 rounded-full bg-gradient-to-r from-amber-500 to-rose-600 text-white font-bold text-xs uppercase tracking-wider shadow-lg hover:scale-105 transition duration-300 flex items-center gap-2 cursor-pointer border border-amber-300/40"
      >
        <Sparkles className="w-4 h-4 fill-amber-300 animate-spin" style={{ animationDuration: '4s' }} />
        <span className="hidden sm:inline">Siêu Phẩm CR7 Vàng</span>
        <span className="sm:hidden">CR7 GOAT</span>
      </button>

      {/* Full Promo Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-lg bg-white rounded-3xl overflow-hidden shadow-2xl border-2 border-amber-400/90 text-gray-900 animate-scale-in max-h-[92vh] flex flex-col">
            {/* Close Button */}
            <button
              onClick={handleClose}
              className="absolute top-3.5 right-3.5 z-20 w-8 h-8 rounded-full bg-black/60 hover:bg-black text-white flex items-center justify-center transition cursor-pointer shadow-md"
              aria-label="Đóng quảng cáo"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Top Announcement Bar */}
            <div className="bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-600 px-4 py-2 text-center text-black font-black text-[11px] sm:text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 shrink-0 shadow-xs">
              <Sparkles className="w-3.5 h-3.5 fill-black" />
              <span>SIÊU PHẨM QUẢNG CÁO ĐẶC BIỆT • RA MẮT 2026</span>
              <Sparkles className="w-3.5 h-3.5 fill-black" />
            </div>

            {/* Scrollable Content Body */}
            <div className="overflow-y-auto p-4 sm:p-6 space-y-4">
              {/* Advertisement Poster Image */}
              <div className="relative aspect-[3/4] w-full rounded-2xl overflow-hidden border border-amber-200/80 shadow-md bg-gradient-to-b from-amber-50 to-pink-50">
                <Image
                  src="/images/banners/cr7_golden_goat_ad.jpg"
                  alt="Tấm quảng cáo Nike Mercurial CR7 GOAT Vàng Hoàng Kim"
                  fill
                  priority
                  className="object-contain sm:object-cover"
                />
                <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-black/75 backdrop-blur-xs text-amber-400 font-extrabold text-[10px] uppercase tracking-wider border border-amber-400/50">
                  CR7 GOAT EDITION ★ LIMITED
                </div>
              </div>

              {/* Title and Promo Highlights */}
              <div className="space-y-1.5 text-center">
                <span className="text-[10px] font-black uppercase tracking-widest text-pink-600 block">
                  PHIÊN BẢN HOÀNG KIM HUYỀN THOẠI
                </span>
                <h3 className="text-lg sm:text-xl font-black text-gray-950 uppercase tracking-tight">
                  NIKE MERCURIAL CR7 &ldquo;GOAT&rdquo; GOLD EDITION
                </h3>
                <p className="text-xs text-gray-600 leading-relaxed font-medium">
                  Đôi giày mang tính biểu tượng vinh danh <strong>Cristiano Ronaldo</strong> cùng cúp vàng thế giới. Mạ vàng kim loại phản quang lấp lánh, đệm khí Zoom Air tăng tốc cực đại trên mọi mặt sân.
                </p>
              </div>

              {/* Reassurance perks */}
              <div className="grid grid-cols-2 gap-2 text-[11px] font-semibold text-gray-700 bg-amber-50/60 p-3 rounded-2xl border border-amber-200/60">
                <div className="flex items-center gap-1.5 text-amber-900">
                  <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>Bảo hành chính hãng 12T</span>
                </div>
                <div className="flex items-center gap-1.5 text-amber-900">
                  <Truck className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>Miễn phí giao hàng toàn quốc</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2 pt-1">
                <Link
                  href="/products/nike-mercurial-cr7-goat-gold-edition"
                  onClick={handleClose}
                  className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-600 to-rose-600 hover:opacity-95 text-white font-black text-xs uppercase tracking-wider transition shadow-md flex items-center justify-center gap-2 cursor-pointer text-center"
                >
                  <Flame className="w-4 h-4 fill-white text-white" />
                  <span>KHÁM PHÁ &amp; ĐẶT MUA SIÊU PHẨM NGAY</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <button
                  type="button"
                  onClick={handleClose}
                  className="w-full py-2.5 px-4 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-xs uppercase tracking-wider transition cursor-pointer"
                >
                  Vào Xem Cửa Hàng Giày Nike
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
