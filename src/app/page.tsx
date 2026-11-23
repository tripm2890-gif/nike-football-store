import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { getProducts } from '@/lib/db';
import { ProductCard } from '@/components/ProductCard';
import { ArrowRight, Flame, Sparkles, TrendingUp, Zap } from 'lucide-react';

export default async function HomePage() {
  const products = await getProducts();

  const newProducts = products.filter((p) => p.is_new).slice(0, 6);
  const bestsellers = products.filter((p) => p.is_bestseller).slice(0, 6);
  const featuredProducts = products.filter((p) => p.is_featured).slice(0, 6);

  return (
    <div className="space-y-16 pb-20 bg-white">
      {/* 1. HERO BANNER (White Theme & Soft Pastel Pink Highlights) */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#FFF5F8] via-[#FFF8FA] to-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-5 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-pink-100/80 border border-pink-200 text-pink-700 text-xs font-bold uppercase tracking-wider">
                <Flame className="w-4 h-4 text-pink-600 fill-pink-600" />
                <span>BỘ SƯU TẬP GIÀY NIKE CHÍNH HÃNG 2026</span>
              </div>

              <h1 className="text-3xl sm:text-5xl xl:text-6xl font-black text-gray-950 tracking-tight uppercase leading-tight font-sans">
                TỐC ĐỘ <span className="text-pink-600">ĐỘT PHÁ.</span>
                <br />
                ĐỈNH CAO <span className="underline decoration-pink-500 decoration-4">KIỂM SOÁT.</span>
              </h1>

              <p className="text-gray-600 text-sm sm:text-base max-w-xl mx-auto lg:mx-0 leading-relaxed font-medium">
                Khám phá các dòng giày bóng đá Nike mới nhất với đệm 3/4 Air Zoom và da dệt Gripknit độc quyền. Lựa chọn hàng đầu của Kylian Mbappé, Erling Haaland &amp; Cristiano Ronaldo.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 pt-2">
                <Link
                  href="/products"
                  className="w-full sm:w-auto px-7 py-3.5 bg-black hover:bg-pink-600 text-white font-extrabold uppercase tracking-wider text-xs rounded-xl transition duration-300 shadow-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Khám phá ngay</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  href="/products?category=tf"
                  className="w-full sm:w-auto px-7 py-3.5 bg-white hover:bg-pink-50 text-gray-800 hover:text-pink-600 border border-gray-300 hover:border-pink-300 font-bold uppercase tracking-wider text-xs rounded-xl transition duration-300 flex items-center justify-center gap-2 cursor-pointer shadow-2xs"
                >
                  <span>Giày Sân Cỏ Nhân Tạo TF</span>
                </Link>
              </div>

              {/* Stats badges */}
              <div className="grid grid-cols-3 gap-4 pt-6 border-t border-gray-100 max-w-lg mx-auto lg:mx-0">
                <div>
                  <p className="text-xl sm:text-2xl font-black text-gray-900">100%</p>
                  <p className="text-xs text-gray-500 mt-0.5">Chính hãng Nike</p>
                </div>
                <div>
                  <p className="text-xl sm:text-2xl font-black text-pink-600">7 Ngày</p>
                  <p className="text-xs text-gray-500 mt-0.5">Đổi size tận nhà</p>
                </div>
                <div>
                  <p className="text-xl sm:text-2xl font-black text-gray-900">0đ</p>
                  <p className="text-xs text-gray-500 mt-0.5">Freeship toàn quốc</p>
                </div>
              </div>
            </div>

            {/* Right Hero Image Card */}
            <div className="lg:col-span-5 relative">
              <div className="relative aspect-[4/3] max-w-md mx-auto rounded-3xl overflow-hidden border border-pink-100 shadow-xl bg-gradient-to-b from-[#FFF0F5] to-[#FCE7F3] p-4 flex items-center justify-center group">
                <Image
                  src="/images/products/boot_clean_1_1.jpg"
                  alt="Nike Phantom 6 Pro TF Đỏ Đen"
                  fill
                  priority
                  className="object-contain p-4 group-hover:scale-105 transition-transform duration-500 drop-shadow-md"
                />

                <div className="absolute bottom-4 left-4 right-4 p-3.5 rounded-2xl bg-white/95 backdrop-blur-md border border-gray-100 shadow-md flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-pink-600 uppercase tracking-wider">
                      Flagship 2026
                    </span>
                    <h3 className="text-xs font-extrabold text-gray-900">
                      Nike Phantom 6 Pro TF
                    </h3>
                    <p className="text-[11px] text-gray-500">Mã: HJ4123-600 | Đệm React &amp; Vân Sần</p>
                  </div>
                  <Link
                    href="/products/nike-phantom-6-pro-tf-hj4123-600"
                    className="px-3.5 py-1.5 bg-black hover:bg-pink-600 text-white text-[11px] font-bold rounded-lg transition"
                  >
                    Xem ngay
                  </Link>
                </div>
              </div>
            </div>
          </div>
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
