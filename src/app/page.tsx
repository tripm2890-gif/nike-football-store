import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { getProducts } from '@/lib/db';
import { PromoAdModal } from '@/components/PromoAdModal';
import {
  ArrowRight,
  ShieldCheck,
  Zap,
  Flame,
  PhoneCall,
  RotateCcw,
  PackageCheck,
  Sparkles,
  Clock,
  CheckCircle2
} from 'lucide-react';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function HomePage() {
  const products = await getProducts();

  const tfTotal = products.filter((p) => p.ground_type === 'TF').length;
  const fgTotal = products.filter((p) => p.ground_type === 'FG').length;

  return (
    <div className="space-y-6 sm:space-y-10 pb-16 bg-gray-50/40">
      {/* 0. PROMO ADVERTISEMENT MODAL (Tấm quảng cáo xuất hiện khi mở trang) */}
      <PromoAdModal />

      {/* 1. COMPACT HERO SECTION: SPLIT LAYOUT (LEFT: 2 CATEGORY SELECTION | RIGHT: BILLBOARD POSTER) */}
      <section className="bg-white border-b border-gray-200/80 pt-4 sm:pt-6 pb-6 sm:pb-8 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Main 2-Column Split Hero: Compact, Clean, Everything Above The Fold */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-stretch">
            
            {/* CỘT BÊN TRÁI: CÁC MỤC NẰM MỘT BÊN ĐỂ KHÁCH HÀNG DỄ LỰA CHỌN */}
            <div className="lg:col-span-5 flex flex-col justify-between space-y-4 p-5 sm:p-6 bg-gradient-to-b from-gray-50/90 via-white to-pink-50/20 rounded-3xl border border-gray-200 shadow-xs">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black text-white text-[11px] font-black uppercase tracking-wider shadow-2xs">
                    <Sparkles className="w-3.5 h-3.5 text-pink-400" />
                    <span>Nike Football Official</span>
                  </span>
                  <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                    {tfTotal + fgTotal} Mẫu Sẵn Hàng
                  </span>
                </div>

                <div>
                  <h1 className="text-2xl sm:text-3xl font-black text-gray-950 uppercase tracking-tight leading-snug">
                    Chọn Giày Thi Đấu <br />
                    <span className="text-pink-600">Theo Mặt Sân & Dòng Giày</span>
                  </h1>
                  <p className="text-xs text-gray-600 mt-1 leading-relaxed font-medium">
                    Nhấp vào mặt sân hoặc dòng giày biểu tượng để xem nhanh toàn bộ mẫu:
                  </p>
                </div>

                {/* 4 LỰA CHỌN NỔI BẬT NẰM MỘT BÊN */}
                <div className="space-y-2.5 pt-1">
                  {/* Mục 1: Giày Sân Cỏ Nhân Tạo TF */}
                  <Link
                    href="/products?ground=TF"
                    className="block group relative p-3.5 rounded-2xl border-2 border-pink-200 hover:border-pink-500 bg-white hover:bg-gradient-to-r hover:from-pink-50/70 hover:to-white transition-all duration-300 shadow-2xs hover:shadow-md cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-lg">🏟️</span>
                          <span className="text-xs sm:text-sm font-black text-gray-950 uppercase tracking-tight group-hover:text-pink-600 transition">
                            Sân Cỏ Nhân Tạo (TF)
                          </span>
                          <span className="px-2 py-0.2 rounded-full bg-pink-100 text-pink-700 font-extrabold text-[10px] tracking-wide">
                            {tfTotal} MẪU
                          </span>
                        </div>
                        <p className="text-[11px] text-gray-600 font-medium">
                          Đinh dăm bám sân cao su 5-7 người • Đệm Zoom êm chân
                        </p>
                      </div>
                      <div className="w-8 h-8 rounded-xl bg-pink-50 text-pink-600 flex items-center justify-center shrink-0 group-hover:bg-pink-600 group-hover:text-white transition shadow-2xs">
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                      </div>
                    </div>
                  </Link>

                  {/* Mục 2: Giày Sân Cỏ Tự Nhiên FG */}
                  <Link
                    href="/products?ground=FG"
                    className="block group relative p-3.5 rounded-2xl border-2 border-emerald-200 hover:border-emerald-600 bg-white hover:bg-gradient-to-r hover:from-emerald-50/70 hover:to-white transition-all duration-300 shadow-2xs hover:shadow-md cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-lg">🌱</span>
                          <span className="text-xs sm:text-sm font-black text-gray-950 uppercase tracking-tight group-hover:text-emerald-700 transition">
                            Sân Cỏ Tự Nhiên (FG)
                          </span>
                          <span className="px-2 py-0.2 rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-[10px] tracking-wide">
                            {fgTotal} MẪU
                          </span>
                        </div>
                        <p className="text-[11px] text-gray-600 font-medium">
                          Đinh tán bứt tốc sân cỏ thật 11 người • Phân khúc Elite/Pro
                        </p>
                      </div>
                      <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0 group-hover:bg-emerald-600 group-hover:text-white transition shadow-2xs">
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                      </div>
                    </div>
                  </Link>

                  {/* Mục 3: Dòng giày Cristiano Ronaldo - Nike Mercurial */}
                  <Link
                    href="/products?category=mercurial"
                    className="block group relative p-3.5 rounded-2xl border-2 border-rose-200 hover:border-rose-500 bg-white hover:bg-gradient-to-r hover:from-rose-50/70 hover:to-white transition-all duration-300 shadow-2xs hover:shadow-md cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2 flex-wrap">
                          <Zap className="w-4 h-4 text-rose-600 shrink-0" />
                          <span className="text-xs sm:text-sm font-black text-gray-950 uppercase tracking-tight group-hover:text-rose-600 transition">
                            Nike Mercurial (CR7)
                          </span>
                          <span className="px-2 py-0.2 rounded-full bg-rose-100 text-rose-700 font-extrabold text-[10px] tracking-wide">
                            BỨT TỐC ĐỘ
                          </span>
                        </div>
                        <p className="text-[11px] text-gray-600 font-medium">
                          Vapor 16 & Superfly • Trọng lượng siêu nhẹ cho tiền đạo
                        </p>
                      </div>
                      <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0 group-hover:bg-rose-600 group-hover:text-white transition shadow-2xs">
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                      </div>
                    </div>
                  </Link>

                  {/* Mục 4: Dòng giày Neymar Jr - Nike Phantom */}
                  <Link
                    href="/products?category=phantom"
                    className="block group relative p-3.5 rounded-2xl border-2 border-amber-200 hover:border-amber-500 bg-white hover:bg-gradient-to-r hover:from-amber-50/70 hover:to-white transition-all duration-300 shadow-2xs hover:shadow-md cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2 flex-wrap">
                          <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
                          <span className="text-xs sm:text-sm font-black text-gray-950 uppercase tracking-tight group-hover:text-amber-700 transition">
                            Nike Phantom (Neymar Jr)
                          </span>
                          <span className="px-2 py-0.2 rounded-full bg-amber-100 text-amber-800 font-extrabold text-[10px] tracking-wide">
                            KIỂM SOÁT BÓNG
                          </span>
                        </div>
                        <p className="text-[11px] text-gray-600 font-medium">
                          Phantom GX 2 & Luna 2 • Gripknit dính bóng, form chân bè
                        </p>
                      </div>
                      <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0 group-hover:bg-amber-600 group-hover:text-white transition shadow-2xs">
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                      </div>
                    </div>
                  </Link>
                </div>
              </div>

              {/* Thông tin hỗ trợ thực tế của Shop */}
              <div className="pt-3 border-t border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-gray-600">
                <div className="flex items-center gap-1.5 font-bold text-gray-800">
                  <PhoneCall className="w-3.5 h-3.5 text-pink-600" />
                  <span>Hotline: <span className="text-pink-600 font-extrabold">1900 5959</span></span>
                </div>
                <div className="flex items-center gap-1 text-[11px] font-semibold text-gray-500">
                  <Clock className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Vinhomes Grand Park, Q9 • 8h - 22h</span>
                </div>
              </div>
            </div>

            {/* CỘT BÊN PHẢI: POSTER QUẢNG CÁO "KHÔNG NGỪNG BỎ CUỘC" VÀ HÌNH ẢNH CR7 & NEYMAR JR NẰM DƯỚI */}
            <div className="lg:col-span-7 flex flex-col justify-between space-y-4">
              {/* Hình 1: Poster Quảng Cáo "Không Ngừng Bỏ Cuộc" */}
              <div className="relative rounded-3xl overflow-hidden shadow-xl border border-gray-900 bg-black aspect-[16/10] sm:aspect-[16/9] w-full group">
                <Image
                  src="/images/banners/hero_ad_poster.jpg"
                  alt="Poster quảng cáo Nike Football: Không Ngừng Bỏ Cuộc"
                  fill
                  priority
                  className="object-cover object-center group-hover:scale-[1.01] transition-transform duration-700"
                />
              </div>

              {/* Hình 2: NẰM DƯỚI HÌNH ẢNH KHÔNG NGỪNG BỎ CUỘC (BỘ ĐÔI CR7 & NEYMAR JR) */}
              <div className="relative rounded-3xl overflow-hidden shadow-xl border border-gray-900 bg-black aspect-[16/10] sm:aspect-[16/9] w-full group">
                <Image
                  src="/images/banners/cr7_neymar_widescreen.jpg"
                  alt="Bộ đôi biểu tượng CR7 & Neymar Jr - Tinh Thần Bất Diệt Của Huyền Thoại"
                  fill
                  className="object-cover object-center group-hover:scale-[1.01] transition-transform duration-700"
                />
                <div className="absolute bottom-3 left-3 sm:bottom-4 sm:left-4 px-3.5 py-1.5 rounded-full bg-black/75 backdrop-blur-md text-white text-[10px] sm:text-xs font-black uppercase tracking-wider border border-white/20 flex items-center gap-1.5 shadow-md">
                  <span className="text-amber-400">👑</span>
                  <span>CR7 & NEYMAR JR • BIỂU TƯỢNG NIKE FOOTBALL HOÀNG KIM</span>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 2. THANH CAM KẾT THỰC TẾ (REALISTIC E-COMMERCE GUARANTEE BAR) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 p-4 sm:p-5 rounded-2xl bg-white border border-gray-200 shadow-2xs">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-pink-50 border border-pink-200 flex items-center justify-center text-pink-600 shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-black text-gray-900 uppercase">100% Chính Hãng</p>
              <p className="text-[11px] text-gray-500">Đền gấp 10 lần nếu phát hiện giả</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 shrink-0">
              <PackageCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-black text-gray-900 uppercase">Kiểm Tra Hàng (COD)</p>
              <p className="text-[11px] text-gray-500">Thử chân ưng ý mới thanh toán</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600 shrink-0">
              <RotateCcw className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-black text-gray-900 uppercase">Đổi Size 7 Ngày</p>
              <p className="text-[11px] text-gray-500">Miễn phí đổi size tận nhà nếu không vừa</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600 shrink-0">
              <Flame className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-black text-gray-900 uppercase">Tặng Quà Đơn Hàng</p>
              <p className="text-[11px] text-gray-500">Tặng vớ chống trượt + túi rút Nike</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
