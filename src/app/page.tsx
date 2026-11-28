import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { getProducts } from '@/lib/db';
import { ProductCard } from '@/components/ProductCard';
import { PromoAdModal } from '@/components/PromoAdModal';
import { ArrowRight, Flame, Sparkles, TrendingUp, Zap, Trophy, ShieldCheck } from 'lucide-react';

export default async function HomePage() {
  const products = await getProducts();

  const tfProducts = products.filter((p) => p.ground_type === 'TF').slice(0, 6);
  const fgProducts = products.filter((p) => p.ground_type === 'FG').slice(0, 6);
  const tfTotal = products.filter((p) => p.ground_type === 'TF').length;
  const fgTotal = products.filter((p) => p.ground_type === 'FG').length;

  const newProducts = products.filter((p) => p.is_new).slice(0, 6);
  const bestsellers = products.filter((p) => p.is_bestseller).slice(0, 6);
  const featuredProducts = products.filter((p) => p.is_featured).slice(0, 6);

  return (
    <div className="space-y-16 pb-20 bg-white">
      {/* 0. PROMO ADVERTISEMENT MODAL (Tấm quảng cáo xuất hiện khi mở trang đầu) */}
      <PromoAdModal />

      {/* 1. TOP ANNOUNCEMENT BAR */}
      <div className="bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 py-2.5 px-4 text-center text-black font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 border-b border-amber-300">
        <Sparkles className="w-4 h-4 fill-black text-black shrink-0" />
        <span>
          SIÊU PHẨM QUẢNG CÁO: RA MẮT NIKE MERCURIAL CR7 &ldquo;GOAT&rdquo; VÀNG HOÀNG KIM • TẶNG VỚ NIKE &amp; FREESHIP TOÀN QUỐC
        </span>
        <Sparkles className="w-4 h-4 fill-black text-black shrink-0 hidden sm:inline" />
      </div>

      {/* 2. HERO BANNER - TẤM QUẢNG CÁO SIÊU PHẨM CR7 HOÀNG KIM */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#FFF5F8] via-[#FFF9FB] to-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Content */}
            <div className="lg:col-span-6 space-y-5 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-amber-100 to-pink-100 border border-amber-300 text-amber-900 text-xs font-black uppercase tracking-wider shadow-2xs">
                <Trophy className="w-4 h-4 text-amber-600 fill-amber-500" />
                <span>SIÊU PHẨM HOÀNG KIM • CR7 &ldquo;GOAT&rdquo; EDITION</span>
              </div>

              <h1 className="text-3xl sm:text-5xl xl:text-6xl font-black text-gray-950 tracking-tight uppercase leading-tight font-sans">
                CHIẾN HÀM <span className="text-amber-500 underline decoration-amber-400">HOÀNG KIM.</span>
                <br />
                BỨT TỐC <span className="text-pink-600">HUYỀN THOẠI.</span>
              </h1>

              <p className="text-gray-600 text-xs sm:text-base max-w-xl mx-auto lg:mx-0 leading-relaxed font-medium">
                Vinh danh huyền thoại vĩ đại nhất <strong>Cristiano Ronaldo (CR7 GOAT)</strong> cùng cúp vàng thế giới. Mạ vàng kim loại phản quang lấp lánh, đệm khí 3/4 Air Zoom chuyên dụng tăng tốc cực đại trên mọi mặt sân thi đấu.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 pt-2">
                <Link
                  href="/products/nike-mercurial-cr7-goat-gold-edition"
                  className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-amber-500 via-amber-600 to-rose-600 hover:opacity-95 text-white font-black uppercase tracking-wider text-xs rounded-2xl transition duration-300 shadow-md flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Flame className="w-4 h-4 fill-white" />
                  <span>Xem Chi Tiết Siêu Phẩm CR7</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  href="/products"
                  className="w-full sm:w-auto px-7 py-4 bg-white hover:bg-pink-50 text-gray-800 hover:text-pink-600 border border-gray-300 hover:border-pink-300 font-bold uppercase tracking-wider text-xs rounded-2xl transition duration-300 flex items-center justify-center gap-2 cursor-pointer shadow-2xs"
                >
                  <span>Khám Phá Toàn Bộ Giày Nike</span>
                </Link>
              </div>

              {/* Stats badges */}
              <div className="grid grid-cols-3 gap-3 pt-6 border-t border-gray-100 max-w-lg mx-auto lg:mx-0">
                <div>
                  <p className="text-lg sm:text-2xl font-black text-gray-900">100%</p>
                  <p className="text-[11px] text-gray-500 mt-0.5">Chính hãng Nike</p>
                </div>
                <div>
                  <p className="text-lg sm:text-2xl font-black text-amber-500">Gold Edition</p>
                  <p className="text-[11px] text-gray-500 mt-0.5">Mạ vàng độc quyền</p>
                </div>
                <div>
                  <p className="text-lg sm:text-2xl font-black text-pink-600">Freeship</p>
                  <p className="text-[11px] text-gray-500 mt-0.5">Tặng vớ chính hãng</p>
                </div>
              </div>
            </div>

            {/* Right Hero Image Card: The User's Advertisement Poster */}
            <div className="lg:col-span-6 relative">
              <div className="relative rounded-3xl overflow-hidden border-2 border-amber-300 shadow-2xl bg-gradient-to-b from-amber-50 via-white to-pink-50 p-2 sm:p-3 group hover:border-amber-400 transition duration-500">
                <div className="relative aspect-[3/4] sm:aspect-[4/3] lg:aspect-[4/5] w-full rounded-2xl overflow-hidden bg-black/5">
                  <Image
                    src="/images/banners/cr7_golden_goat_ad.jpg"
                    alt="Tấm quảng cáo Nike Mercurial CR7 GOAT Vàng Hoàng Kim"
                    fill
                    priority
                    className="object-contain sm:object-cover group-hover:scale-105 transition-transform duration-700"
                  />

                  {/* Floating Overlay Badge on the Poster */}
                  <div className="absolute bottom-0 inset-x-0 p-4 sm:p-5 bg-gradient-to-t from-black/85 via-black/40 to-transparent flex items-end justify-between gap-3 text-white">
                    <div>
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500 text-black font-black text-[10px] uppercase tracking-wider mb-1.5 shadow-sm">
                        ★ TẤM QUẢNG CÁO ĐẶC BIỆT
                      </span>
                      <h3 className="text-base sm:text-xl font-black tracking-tight text-white drop-shadow">
                        NIKE MERCURIAL CR7 &ldquo;GOAT&rdquo; GOLD
                      </h3>
                      <p className="text-[11px] text-amber-200 line-clamp-1">
                        Cristiano Ronaldo • Vàng Kim Loại Hoàng Gia • Cúp Vàng Thế Giới
                      </p>
                    </div>

                    <Link
                      href="/products/nike-mercurial-cr7-goat-gold-edition"
                      className="px-4 py-2 bg-gradient-to-r from-amber-500 to-rose-600 text-white font-bold text-xs rounded-xl uppercase tracking-wider shrink-0 hover:opacity-95 transition shadow-sm"
                    >
                      Đặt Mua
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2-CATEGORY PROMINENT SELECTION: SÂN CỎ NHÂN TẠO (TF) VS SÂN CỎ TỰ NHIÊN (FG / MG) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <span className="text-xs font-black text-pink-600 uppercase tracking-widest">
            PHÂN LOẠI MẶT SÂN THI ĐẤU
          </span>
          <h2 className="text-2xl sm:text-4xl font-black text-gray-950 uppercase tracking-tight mt-1">
            2 Lựa Chọn Mặt Sân Cho Khách Hàng
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Vui lòng chọn loại mặt sân bạn thường xuyên thi đấu để xem các mẫu giày phù hợp nhất
          </p>
        </div>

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
              <span>Vào Xem Giày Sân Cỏ Nhân Tạo (TF)</span>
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
              <span>Vào Xem Giày Sân Cỏ Tự Nhiên (FG)</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* SHOWCASE 1: SÂN CỎ NHÂN TẠO (TF) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-6 pb-3 border-b border-gray-100">
          <div>
            <div className="flex items-center gap-1.5 text-pink-600 text-xs font-bold uppercase tracking-wider mb-1">
              <span>🏟️ ĐINH DĂM CAO SU SÂN 5-7 NGƯỜI</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-gray-950 uppercase tracking-tight">
              Giày Đá Bóng Sân Cỏ Nhân Tạo (TF) Nổi Bật
            </h2>
          </div>
          <Link
            href="/products?ground=TF"
            className="flex items-center gap-1 text-xs font-bold text-pink-600 hover:text-pink-700 transition"
          >
            <span>Xem tất cả {tfTotal} mẫu TF</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4">
          {tfProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* SHOWCASE 2: SÂN CỎ TỰ NHIÊN (FG / MG) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-6 pb-3 border-b border-emerald-100">
          <div>
            <div className="flex items-center gap-1.5 text-emerald-700 text-xs font-bold uppercase tracking-wider mb-1">
              <span>🌱 ĐINH CAO FG/MG THI ĐẤU CHUYÊN NGHIỆP</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-gray-950 uppercase tracking-tight">
              Giày Đá Bóng Sân Cỏ Tự Nhiên (FG / MG) Mới Nhất
            </h2>
          </div>
          <Link
            href="/products?ground=FG"
            className="flex items-center gap-1 text-xs font-bold text-emerald-700 hover:text-emerald-800 transition"
          >
            <span>Xem tất cả {fgTotal} mẫu FG</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4">
          {fgProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 2. CATEGORY SPOTLIGHT (Mercurial, Phantom, Tiempo, TF, FG) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-bold text-pink-600 uppercase tracking-widest">
            DANH MỤC SẢN PHẨM
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-gray-950 uppercase tracking-tight mt-1">
            Chọn Dòng Giày Thi Đấu Của Bạn
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Đầy đủ các dòng giày cao cấp cho sân cỏ nhân tạo (TF) và sân cỏ tự nhiên (FG).
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {/* Silo 1: Mercurial Vapor */}
          <Link
            href="/products?category=mercurial"
            className="group relative h-48 rounded-2xl overflow-hidden border border-gray-100 bg-gradient-to-b from-[#FFF5F8] to-[#FCE7F3]/80 p-4 flex flex-col justify-between shadow-2xs hover:shadow-md hover:border-pink-200 transition"
          >
            <div className="relative w-full h-28">
              <Image
                src="/images/products/boot_clean_1_4.jpg"
                alt="Nike Mercurial Vapor"
                fill
                className="object-contain group-hover:scale-105 transition-transform duration-300"
              />
            </div>
            <div>
              <span className="text-[10px] font-bold text-pink-600 uppercase tracking-wider block">Bứt Tốc</span>
              <h3 className="text-xs sm:text-sm font-black text-gray-950 uppercase">Mercurial Vapor</h3>
            </div>
          </Link>

          {/* Silo 2: Phantom */}
          <Link
            href="/products?category=phantom"
            className="group relative h-48 rounded-2xl overflow-hidden border border-gray-100 bg-gradient-to-b from-[#FFF5F8] to-[#FCE7F3]/80 p-4 flex flex-col justify-between shadow-2xs hover:shadow-md hover:border-pink-200 transition"
          >
            <div className="relative w-full h-28">
              <Image
                src="/images/products/boot_clean_1_5.jpg"
                alt="Nike Phantom"
                fill
                className="object-contain group-hover:scale-105 transition-transform duration-300"
              />
            </div>
            <div>
              <span className="text-[10px] font-bold text-pink-600 uppercase tracking-wider block">Kiểm Soát</span>
              <h3 className="text-xs sm:text-sm font-black text-gray-950 uppercase">Nike Phantom</h3>
            </div>
          </Link>

          {/* Silo 3: Tiempo */}
          <Link
            href="/products?category=tiempo"
            className="group relative h-48 rounded-2xl overflow-hidden border border-gray-100 bg-gradient-to-b from-[#FFF5F8] to-[#FCE7F3]/80 p-4 flex flex-col justify-between shadow-2xs hover:shadow-md hover:border-pink-200 transition"
          >
            <div className="relative w-full h-28">
              <Image
                src="/images/products/boot_clean_1_3.jpg"
                alt="Nike Tiempo"
                fill
                className="object-contain group-hover:scale-105 transition-transform duration-300"
              />
            </div>
            <div>
              <span className="text-[10px] font-bold text-pink-600 uppercase tracking-wider block">Êm Ái</span>
              <h3 className="text-xs sm:text-sm font-black text-gray-950 uppercase">Nike Tiempo</h3>
            </div>
          </Link>

          {/* Silo 4: Sân Cỏ Nhân Tạo (TF) */}
          <Link
            href="/products?category=tf"
            className="group relative h-48 rounded-2xl overflow-hidden border border-gray-100 bg-gradient-to-b from-[#FFF5F8] to-[#FCE7F3]/80 p-4 flex flex-col justify-between shadow-2xs hover:shadow-md hover:border-pink-200 transition"
          >
            <div className="relative w-full h-28">
              <Image
                src="/images/products/boot_clean_1_2.jpg"
                alt="Cỏ nhân tạo TF"
                fill
                className="object-contain group-hover:scale-105 transition-transform duration-300"
              />
            </div>
            <div>
              <span className="text-[10px] font-bold text-pink-600 uppercase tracking-wider block">Đinh Dăm</span>
              <h3 className="text-xs sm:text-sm font-black text-gray-950 uppercase">Sân Nhân Tạo (TF)</h3>
            </div>
          </Link>

          {/* Silo 5: Sân Cỏ Tự Nhiên (FG) */}
          <Link
            href="/products?category=fg"
            className="group relative h-48 rounded-2xl overflow-hidden border border-gray-100 bg-gradient-to-b from-[#FFF5F8] to-[#FCE7F3]/80 p-4 flex flex-col justify-between shadow-2xs hover:shadow-md hover:border-pink-200 transition col-span-2 sm:col-span-1"
          >
            <div className="relative w-full h-28">
              <Image
                src="/images/products/boot_clean_3_1.jpg"
                alt="Cỏ tự nhiên FG"
                fill
                className="object-contain group-hover:scale-105 transition-transform duration-300"
              />
            </div>
            <div>
              <span className="text-[10px] font-bold text-pink-600 uppercase tracking-wider block">Đinh Cao</span>
              <h3 className="text-xs sm:text-sm font-black text-gray-950 uppercase">Sân Tự Nhiên (FG)</h3>
            </div>
          </Link>
        </div>
      </section>

      {/* 3. SẢN PHẨM MỚI NHẤT (NEW ARRIVALS - 4 to 6 columns on desktop, 2 on mobile) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-6 pb-3 border-b border-gray-100">
          <div>
            <div className="flex items-center gap-1.5 text-pink-600 text-xs font-bold uppercase tracking-wider mb-1">
              <Sparkles className="w-4 h-4" />
              <span>Vừa Cập Bến Showroom</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-gray-950 uppercase tracking-tight">
              Sản Phẩm Mới Nhất
            </h2>
          </div>
          <Link
            href="/products?filter=new"
            className="flex items-center gap-1 text-xs font-bold text-pink-600 hover:text-pink-700 transition"
          >
            <span>Xem tất cả</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* 2 cols on mobile, 3 on sm, 4 on md, 5 on lg, 6 on xl! */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4">
          {newProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 4. PROMO CALLOUT BANNER in Soft Pastel Pink */}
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
            <div className="pt-2">
              <Link
                href="/products"
                className="inline-flex items-center gap-2 px-6 py-3 bg-black hover:bg-pink-600 text-white font-extrabold text-xs uppercase tracking-wider rounded-xl transition shadow-xs"
              >
                <span>Mua sắm ngay</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5. SẢN PHẨM BÁN CHẠY (BEST SELLERS - 4 to 6 cols desktop, 2 mobile) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-6 pb-3 border-b border-gray-100">
          <div>
            <div className="flex items-center gap-1.5 text-pink-600 text-xs font-bold uppercase tracking-wider mb-1">
              <TrendingUp className="w-4 h-4" />
              <span>Được Các Cầu Thủ Săn Đón Nhất</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-gray-950 uppercase tracking-tight">
              Sản Phẩm Bán Chạy
            </h2>
          </div>
          <Link
            href="/products?filter=bestseller"
            className="flex items-center gap-1 text-xs font-bold text-pink-600 hover:text-pink-700 transition"
          >
            <span>Xem tất cả</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4">
          {bestsellers.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 6. SẢN PHẨM NỔI BẬT (FEATURED PRODUCTS - 4 to 6 cols desktop, 2 mobile) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-6 pb-3 border-b border-gray-100">
          <div>
            <div className="flex items-center gap-1.5 text-pink-600 text-xs font-bold uppercase tracking-wider mb-1">
              <Zap className="w-4 h-4" />
              <span>Phiên Bản Đỉnh Cao</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-gray-950 uppercase tracking-tight">
              Sản Phẩm Nổi Bật
            </h2>
          </div>
          <Link
            href="/products?filter=featured"
            className="flex items-center gap-1 text-xs font-bold text-pink-600 hover:text-pink-700 transition"
          >
            <span>Xem tất cả</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </div>
  );
}
