import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { getProducts } from '@/lib/db';
import { PromoAdModal } from '@/components/PromoAdModal';
import { ArrowRight, Flame, Zap, Trophy, ShieldCheck } from 'lucide-react';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function HomePage() {
  const products = await getProducts();

  const tfTotal = products.filter((p) => p.ground_type === 'TF').length;
  const fgTotal = products.filter((p) => p.ground_type === 'FG').length;

  return (
    <div className="space-y-12 sm:space-y-16 pb-20 bg-white">
      {/* 0. PROMO ADVERTISEMENT MODAL (Tấm quảng cáo xuất hiện khi mở trang đầu) */}
      <PromoAdModal />

      {/* 1. HERO BANNER - POSTER GIỚI THIỆU CHÍNH: KHÔNG NGỪNG BỎ CUỘC */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#FFF5F8] via-[#FFF9FB] to-white border-b border-gray-100 py-6 sm:py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          {/* Main Hero Billboard Poster */}
          <div className="relative rounded-3xl overflow-hidden shadow-2xl border-2 border-gray-900 bg-black group">
            <div className="relative aspect-[16/9] w-full max-h-[640px]">
              <Image
                src="/images/banners/hero_ad_poster.jpg"
                alt="Poster giới thiệu Nike Football: Không Ngừng Bỏ Cuộc"
                fill
                priority
                className="object-cover object-center group-hover:scale-[1.01] transition-transform duration-700"
              />
            </div>
          </div>

          {/* 2 Surface Category Action Buttons below the poster */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4 max-w-3xl mx-auto pt-1">
            <Link
              href="/products?ground=TF"
              className="py-4 px-6 bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700 text-white font-black uppercase tracking-wider text-xs sm:text-sm rounded-2xl transition shadow-lg hover:shadow-xl flex items-center justify-center gap-2.5 cursor-pointer group"
            >
              <span>🏟️ Giày Sân Cỏ Nhân Tạo ({tfTotal} mẫu)</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>

            <Link
              href="/products?ground=FG"
              className="py-4 px-6 bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white font-black uppercase tracking-wider text-xs sm:text-sm rounded-2xl transition shadow-lg hover:shadow-xl flex items-center justify-center gap-2.5 cursor-pointer group"
            >
              <span>🌱 Giày Sân Cỏ Tự Nhiên ({fgTotal} mẫu)</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          {/* Quick Value Props Banner */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-5 rounded-2xl bg-white border border-gray-150 shadow-xs">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-pink-50 border border-pink-200 flex items-center justify-center text-pink-600 shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-black text-gray-900 uppercase">100% Chính Hãng</p>
                <p className="text-[11px] text-gray-500">Bảo hành 12 tháng</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 shrink-0">
                <Zap className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-black text-gray-900 uppercase">2 Loại Mặt Sân</p>
                <p className="text-[11px] text-gray-500">Đinh TF &amp; FG chuyên biệt</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600 shrink-0">
                <Trophy className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-black text-gray-900 uppercase">Bộ Sưu Tập Mới</p>
                <p className="text-[11px] text-gray-500">{tfTotal + fgTotal} mẫu cập nhật 2026</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600 shrink-0">
                <Flame className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-black text-gray-900 uppercase">Freeship Toàn Quốc</p>
                <p className="text-[11px] text-gray-500">Tặng kèm vớ đá bóng</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. 2-CATEGORY PROMINENT SELECTION: SÂN CỎ NHÂN TẠO (TF) VS SÂN CỎ TỰ NHIÊN (FG / MG) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Card 1: Sân cỏ nhân tạo TF */}
          <div className="relative rounded-3xl overflow-hidden border-2 border-gray-200 hover:border-pink-500 p-6 sm:p-8 bg-gradient-to-br from-pink-50/50 via-white to-pink-50/30 transition duration-300 shadow-sm hover:shadow-xl group flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="px-3 py-1 rounded-full bg-pink-100 text-pink-700 font-black text-[10px] uppercase tracking-wider">
                  PHỔ BIẾN SỐ 1 VIỆT NAM
                </span>
                <span className="font-mono text-xs font-bold text-gray-500">
                  {tfTotal} Mẫu Giày Sẵn Hàng
                </span>
              </div>
              <h3 className="text-2xl sm:text-3xl font-black text-gray-950 uppercase tracking-tight flex items-center gap-2">
                <span>🏟️ SÂN CỎ NHÂN TẠO (TF)</span>
              </h3>
              <p className="text-xs sm:text-sm text-gray-600 leading-relaxed font-medium">
                Đế đinh dăm cao su đúc nguyên khối chống trơn trượt trên sân cỏ nhân tạo 5-7 người. Tích hợp đệm Air Zoom / React bảo vệ tối đa đầu gối và mắt cá chân.
              </p>
              <ul className="text-xs text-gray-700 space-y-1.5 pt-1">
                <li className="flex items-center gap-2">✓ Đinh dăm TF bám sân cao su không đau mỏi bàn chân</li>
                <li className="flex items-center gap-2">✓ Đầy đủ Vapor 16, Vapor 17, Tiempo và Phantom mới nhất</li>
                <li className="flex items-center gap-2">✓ Giá ưu đãi từ 1.390.000đ đến 3.650.000đ</li>
              </ul>
            </div>

            <Link
              href="/products?ground=TF"
              className="w-full py-4 px-6 rounded-2xl bg-black hover:bg-pink-600 text-white font-black text-xs uppercase tracking-wider transition shadow-md flex items-center justify-center gap-2 group-hover:scale-[1.02]"
            >
              <span>Vào Xem Giày Sân Cỏ Nhân Tạo (TF) ({tfTotal} mẫu)</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Card 2: Sân cỏ tự nhiên FG / MG */}
          <div className="relative rounded-3xl overflow-hidden border-2 border-emerald-300 hover:border-emerald-600 p-6 sm:p-8 bg-gradient-to-br from-emerald-50/50 via-white to-emerald-50/30 transition duration-300 shadow-sm hover:shadow-xl group flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 font-black text-[10px] uppercase tracking-wider">
                  THI ĐẤU CHUYÊN NGHIỆP 11 NGƯỜI
                </span>
                <span className="font-mono text-xs font-bold text-gray-500">
                  {fgTotal} Mẫu Giày Sẵn Hàng
                </span>
              </div>
              <h3 className="text-2xl sm:text-3xl font-black text-gray-950 uppercase tracking-tight flex items-center gap-2">
                <span>🌱 SÂN CỎ TỰ NHIÊN (FG / MG)</span>
              </h3>
              <p className="text-xs sm:text-sm text-gray-600 leading-relaxed font-medium">
                Đế đinh tán cao FG, MG, AG cắm sâu vào mặt cỏ thật, bứt tốc và hãm phanh tức thì. Đầy đủ các phân khúc Elite, Pro, Academy vinh danh Mbappé, Vini Jr và Haaland.
              </p>
              <ul className="text-xs text-gray-700 space-y-1.5 pt-1">
                <li className="flex items-center gap-2">✓ Đinh tán FG, MG, AG bứt tốc siêu hạng trên sân cỏ thật</li>
                <li className="flex items-center gap-2">✓ Phân khúc Elite &amp; Pro thi đấu V-League, World Cup</li>
                <li className="flex items-center gap-2">✓ Giá khuyến mãi từ 2.150.000đ đến 5.790.000đ</li>
              </ul>
            </div>

            <Link
              href="/products?ground=FG"
              className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-emerald-900 to-black hover:from-emerald-700 hover:to-emerald-950 text-white font-black text-xs uppercase tracking-wider transition shadow-md flex items-center justify-center gap-2 group-hover:scale-[1.02]"
            >
              <span>Vào Xem Giày Sân Cỏ Tự Nhiên (FG) ({fgTotal} mẫu)</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 3. BIỂU TƯỢNG NIKE FOOTBALL - CR7 GOLDEN EMBLEM */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-center">
          <div className="relative rounded-3xl overflow-hidden border-2 border-amber-300 shadow-2xl bg-black aspect-[3/4] w-full max-w-sm sm:max-w-md group hover:border-amber-400 hover:shadow-amber-200/50 transition-all duration-500">
            <Image
              src="/images/banners/cr7_intro_showcase.jpg"
              alt="Biểu tượng Nike Football - Cristiano Ronaldo CR7"
              fill
              className="object-cover group-hover:scale-[1.02] transition-transform duration-700"
            />
          </div>
        </div>
      </section>

      {/* 4. PROMO CALLOUT BANNER with 2 direct options */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-pink-50 via-rose-50 to-pink-100 border border-pink-200/80 p-6 sm:p-10 shadow-xs">
          <div className="relative z-10 max-w-2xl space-y-3">
            <span className="px-3 py-1 rounded-full bg-pink-600 text-white text-[11px] font-extrabold uppercase tracking-wider">
              ƯU ĐÃI ĐẶC BIỆT THÀNH VIÊN
            </span>
            <h3 className="text-2xl sm:text-3xl font-black text-gray-950 uppercase leading-snug">
              TẶNG NGAY VỚ CHỐNG TRƯỢT &amp; TÚI RÚT NIKE CHO MỌI ĐƠN HÀNG
            </h3>
            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed font-medium">
              Áp dụng cho tất cả đơn hàng giày bóng đá Nike Mercurial, Phantom và Tiempo. Đầy đủ size từ 38 đến 44, bảo hành 12 tháng chính hãng.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                href="/products?ground=TF"
                className="inline-flex items-center gap-2 px-6 py-3 bg-pink-600 hover:bg-black text-white font-extrabold text-xs uppercase tracking-wider rounded-xl transition shadow-xs"
              >
                <span>Xem Giày Cỏ Nhân Tạo (TF)</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/products?ground=FG"
                className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-700 hover:bg-black text-white font-extrabold text-xs uppercase tracking-wider rounded-xl transition shadow-xs"
              >
                <span>Xem Giày Cỏ Tự Nhiên (FG)</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
