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
      <div className="bg-gradient-to-r from-red-600 via-rose-600 to-red-600 py-2.5 px-4 text-center text-white font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 border-b border-red-700">
        <Sparkles className="w-4 h-4 fill-white text-white shrink-0" />
        <span>
          🔥 POSTER GIỚI THIỆU BỘ SƯU TẬP 2026: KHÔNG NGỪNG BỎ CUỘC • KHÁM PHÁ TOÀN BỘ GIÀY ĐÁ BÓNG NIKE SÂN CỎ NHÂN TẠO &amp; CỎ TỰ NHIÊN • FREESHIP TOÀN QUỐC
        </span>
        <Sparkles className="w-4 h-4 fill-white text-white shrink-0 hidden sm:inline" />
      </div>

      {/* 2. HERO BANNER - POSTER GIỚI THIỆU CHÍNH: KHÔNG NGỪNG BỎ CUỘC */}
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
              <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/35 to-transparent flex flex-col justify-end p-5 sm:p-8 lg:p-12">
                <div className="max-w-3xl space-y-3 sm:space-y-4">
                  <div className="inline-flex items-center gap-2 px-3 py-1 sm:px-4 sm:py-1.5 rounded-full bg-red-600 text-white text-[11px] sm:text-xs font-black uppercase tracking-wider shadow-md w-fit">
                    <Flame className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-white" />
                    <span>POSTER GIỚI THIỆU THƯƠNG HIỆU 2026</span>
                  </div>

                  <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight uppercase leading-tight drop-shadow-md">
                    KHÔNG NGỪNG <span className="text-red-500">BỎ CUỘC.</span>
                    <br />
                    BỨT PHÁ <span className="text-pink-400">MỌI GIỚI HẠN.</span>
                  </h1>

                  <p className="text-gray-200 text-xs sm:text-sm lg:text-base font-medium max-w-2xl leading-relaxed drop-shadow hidden sm:block">
                    Tinh thần bất diệt của những chân sút kiên cường nhất. Khám phá ngay bộ sưu tập giày bóng đá Nike chính hãng đỉnh cao dành riêng cho <strong>Sân Cỏ Nhân Tạo (TF)</strong> và <strong>Sân Cỏ Tự Nhiên (FG)</strong>.
                  </p>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <Link
                      href="/products?ground=TF"
                      className="px-5 sm:px-8 py-3 sm:py-4 bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700 text-white font-black uppercase tracking-wider text-xs rounded-2xl transition shadow-lg flex items-center gap-2 cursor-pointer"
                    >
                      <span>🏟️ Giày Sân Cỏ Nhân Tạo (TF) ({tfTotal} mẫu)</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>

                    <Link
                      href="/products?ground=FG"
                      className="px-5 sm:px-8 py-3 sm:py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-black uppercase tracking-wider text-xs rounded-2xl transition shadow-lg flex items-center gap-2 cursor-pointer"
                    >
                      <span>🌱 Giày Sân Cỏ Tự Nhiên (FG) ({fgTotal} mẫu)</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>

                    <Link
                      href="/products"
                      className="px-5 sm:px-7 py-3 sm:py-4 bg-white/90 hover:bg-white text-gray-950 font-bold uppercase tracking-wider text-xs rounded-2xl transition shadow-md flex items-center gap-2 cursor-pointer backdrop-blur-xs"
                    >
                      <span>Tất Cả Sản Phẩm ({products.length})</span>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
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
                <p className="text-[11px] text-gray-500">Hơn 70 mẫu cập nhật</p>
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

      {/* 3. ĐẶC BIỆT: HÌNH ẢNH GIỚI THIỆU PHIÊN BẢN TRƯNG BÀY CR7 GOAT (KHÔNG BÁN) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-3xl overflow-hidden border-2 border-amber-300 bg-gradient-to-br from-amber-50/80 via-white to-pink-50/50 shadow-xl p-6 sm:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Image: The 4-panel CR7 photo */}
            <div className="lg:col-span-5 relative">
              <div className="relative rounded-2xl overflow-hidden border-2 border-amber-400 shadow-2xl bg-black aspect-[3/4] max-w-sm mx-auto group">
                <Image
                  src="/images/banners/cr7_intro_showcase.jpg"
                  alt="Hình ảnh giới thiệu phiên bản trưng bày Nike Mercurial CR7 GOAT Vàng Hoàng Kim"
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-black/85 text-amber-400 font-black text-[10px] uppercase tracking-wider border border-amber-400/60 shadow-md">
                  ★ HÌNH ẢNH GIỚI THIỆU • KHÔNG BÁN
                </div>
                <div className="absolute bottom-3 inset-x-3 p-3 rounded-xl bg-black/80 backdrop-blur-xs text-white text-center">
                  <p className="text-xs font-black text-amber-300 uppercase tracking-wider">
                    PHIÊN BẢN TRƯNG BÀY LƯU NIỆM
                  </p>
                  <p className="text-[10px] text-gray-300 mt-0.5">
                    Cristiano Ronaldo &bull; World Cup Golden Trophy Edition
                  </p>
                </div>
              </div>
            </div>

            {/* Right Content */}
            <div className="lg:col-span-7 space-y-4 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-100 text-amber-900 text-xs font-black uppercase tracking-wider border border-amber-300">
                <Trophy className="w-4 h-4 text-amber-600 fill-amber-500" />
                <span>HÌNH ẢNH GIỚI THIỆU • PHIÊN BẢN TRƯNG BÀY TRI ÂN (KHÔNG BÁN)</span>
              </div>

              <h2 className="text-2xl sm:text-4xl font-black text-gray-950 uppercase tracking-tight">
                SIÊU PHẨM HOÀNG KIM CR7 &ldquo;GOAT&rdquo;
                <br />
                <span className="text-amber-600 text-lg sm:text-2xl font-bold">
                  (PHIÊN BẢN GIỚI THIỆU BIỂU TƯỢNG • KHÔNG BÁN THƯƠNG MẠI)
                </span>
              </h2>

              <p className="text-xs sm:text-sm text-gray-600 leading-relaxed font-medium">
                Đây là <strong>hình ảnh giới thiệu phiên bản đặc biệt</strong> được tạo riêng nhằm tôn vinh sự nghiệp huyền thoại của <strong>Cristiano Ronaldo</strong> cùng Cúp Vàng Thế Giới. Đôi giày mạ vàng kim loại phản quang lấp lánh mang tính biểu tượng văn hóa bóng đá của bảo tàng Nike.
              </p>

              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200/80 space-y-1.5 text-xs text-amber-950 font-medium">
                <p className="flex items-center gap-2 font-bold text-amber-900">
                  <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>Lưu ý quý khách: Tấm hình này chỉ nhằm mục đích giới thiệu &amp; trưng bày nghệ thuật, cửa hàng KHÔNG mở bán sản phẩm này.</span>
                </p>
                <p className="text-[11px] text-gray-600">
                  Quý khách có nhu cầu mua giày thi đấu thực tế vui lòng tham khảo các mẫu giày chính hãng sẵn hàng bên dưới (đầy đủ đinh dăm TF và đinh tán FG).
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-2">
                <Link
                  href="/products?ground=TF"
                  className="px-6 py-3.5 rounded-2xl bg-pink-600 hover:bg-pink-700 text-white font-black text-xs uppercase tracking-wider transition shadow-md flex items-center gap-2"
                >
                  <span>Xem Giày Cỏ Nhân Tạo (TF) Đang Bán</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  href="/products?ground=FG"
                  className="px-6 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs uppercase tracking-wider transition shadow-md flex items-center gap-2"
                >
                  <span>Xem Giày Cỏ Tự Nhiên (FG) Đang Bán</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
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
