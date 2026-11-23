'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Product } from '@/types';
import { formatPrice } from '@/lib/utils';
import { useCart } from '@/context/CartContext';
import { ProductCard } from '@/components/ProductCard';
import { ProductReviewsSection } from '@/components/ProductReviewsSection';
import { STANDARD_SIZES } from '@/data/products';
import {
  Star,
  ShieldCheck,
  Truck,
  RotateCcw,
  Check,
  ShoppingBag,
  Zap,
  ArrowRight,
  Plus,
  Minus,
  Sparkles,
  ChevronRight,
  Ruler
} from 'lucide-react';

interface ProductDetailClientProps {
  product: Product;
  relatedProducts: Product[];
}

export const ProductDetailClient: React.FC<ProductDetailClientProps> = ({
  product,
  relatedProducts,
}) => {
  const router = useRouter();
  const { addToCart, setIsCartOpen } = useCart();

  const [selectedImage, setSelectedImage] = useState(0);

  const standardSizes = STANDARD_SIZES;
  const outOfStock = product.out_of_stock_sizes || [];
  const firstAvailable = standardSizes.find((s) => !outOfStock.includes(s)) || 40;

  const [selectedSize, setSelectedSize] = useState<number>(firstAvailable);
  const [selectedColorway, setSelectedColorway] = useState<string>(product.colorway || 'Original Nike');
  const [quantity, setQuantity] = useState(1);
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);

  const handleAddToCart = () => {
    if (outOfStock.includes(selectedSize)) return;
    addToCart(product, selectedSize, quantity, selectedColorway);
    setIsCartOpen(true);
  };

  const handleBuyNow = () => {
    if (outOfStock.includes(selectedSize)) return;
    addToCart(product, selectedSize, quantity, selectedColorway);
    router.push('/checkout');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 bg-white">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-gray-500 mb-8 overflow-x-auto whitespace-nowrap">
        <Link href="/" className="hover:text-black transition">
          Trang chủ
        </Link>
        <ChevronRight className="w-3.5 h-3.5 shrink-0" />
        <Link href="/products" className="hover:text-black transition">
          Sản phẩm
        </Link>
        <ChevronRight className="w-3.5 h-3.5 shrink-0" />
        <Link
          href={`/products?category=${product.category}`}
          className="uppercase text-pink-600 font-bold hover:underline shrink-0"
        >
          {product.category}
        </Link>
        <ChevronRight className="w-3.5 h-3.5 shrink-0" />
        <span className="text-gray-900 font-medium truncate">{product.name}</span>
      </nav>

      {/* Main Product Showcase */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 xl:gap-14">
        {/* Left: Images Gallery */}
        <div className="lg:col-span-7 space-y-4">
          {/* Main Large Image on Soft Pastel Pink background */}
          <div className="relative aspect-square w-full rounded-3xl bg-gradient-to-b from-[#FFF5F8] via-[#FFF0F4] to-[#FCE7F3]/70 border border-pink-100 overflow-hidden shadow-sm flex items-center justify-center p-6 group">
            <Image
              src={product.images[selectedImage] || product.images[0]}
              alt={product.name}
              fill
              priority
              className="object-contain p-6 group-hover:scale-105 transition-transform duration-500 drop-shadow-md"
            />
            {product.discount > 0 && (
              <span className="absolute top-4 left-4 px-3 py-1 bg-gradient-to-r from-pink-500 to-rose-600 text-white font-extrabold text-xs uppercase tracking-wider rounded-full shadow-sm">
                Giảm {product.discount}%
              </span>
            )}
            <span className="absolute top-4 right-4 px-3 py-1 bg-white/90 backdrop-blur-xs text-gray-800 font-bold text-xs uppercase tracking-wider rounded-lg border border-gray-200">
              {product.ground_type}
            </span>
          </div>

          {/* Thumbnails row */}
          {product.images.length > 1 && (
            <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedImage(idx)}
                  className={`relative aspect-square rounded-2xl overflow-hidden bg-pink-50/50 border-2 transition cursor-pointer p-1 ${
                    selectedImage === idx
                      ? 'border-pink-500 shadow-xs'
                      : 'border-gray-200 hover:border-pink-300'
                  }`}
                >
                  <Image src={img} alt={`${product.name} - ảnh ${idx + 1}`} fill className="object-contain p-1" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Product Actions & Specs */}
        <div className="lg:col-span-5 space-y-5">
          {/* Category & Rating */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-pink-50 text-pink-700 border border-pink-200 text-xs font-black uppercase tracking-wider">
                Nike {product.category}
              </span>
              <span className="font-mono text-xs text-gray-400">
                Mã: {product.code || 'NK-2026'}
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-amber-500 text-xs font-bold">
              <Star className="w-4 h-4 fill-amber-400" />
              <span>{product.rating}</span>
              <span className="text-gray-400 font-normal">({product.reviews_count} đánh giá)</span>
            </div>
          </div>

          {/* Title */}
          <h1 className="text-xl sm:text-2xl xl:text-3xl font-black text-gray-950 leading-tight uppercase font-sans">
            {product.name}
          </h1>

          {/* Pricing in prominent pink */}
          <div className="p-4 rounded-2xl bg-pink-50/50 border border-pink-100 flex items-baseline gap-3">
            <span className="text-2xl sm:text-3xl font-black text-pink-600">
              {formatPrice(product.price)}
            </span>
            {product.original_price > product.price && (
              <span className="text-sm text-gray-400 line-through">
                {formatPrice(product.original_price)}
              </span>
            )}
            <span className="ml-auto text-xs font-bold text-emerald-600 flex items-center gap-1">
              <Check className="w-4 h-4" /> Còn hàng ({product.stock} đôi)
            </span>
          </div>

          {/* Ground Type & Colorway */}
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 bg-gray-50 rounded-xl border border-gray-200">
              <span className="text-gray-500 block">Mặt sân thi đấu:</span>
              <span className="font-bold text-gray-900 mt-0.5 block">{product.ground_type === 'TF' ? 'Sân cỏ nhân tạo TF' : 'Sân cỏ tự nhiên FG'}</span>
            </div>
            <div className="p-3 bg-gray-50 rounded-xl border border-gray-200">
              <span className="text-gray-500 block">Phối màu chính thức:</span>
              <span className="font-bold text-gray-900 mt-0.5 block truncate">{product.colorway || 'Original Nike'}</span>
            </div>
          </div>

          {/* Size Selector with 10 standard sizes */}
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-gray-900 uppercase tracking-wider">
                Chọn Kích Thước (Size EU):
              </span>
              <button
                type="button"
                onClick={() => setIsSizeGuideOpen(!isSizeGuideOpen)}
                className="text-pink-600 hover:text-pink-700 flex items-center gap-1 transition cursor-pointer font-semibold"
              >
                <Ruler className="w-3.5 h-3.5" />
                <span>Bảng đo size chân</span>
              </button>
            </div>

            <div className="grid grid-cols-5 gap-1.5">
              {standardSizes.map((sz) => {
                const isOut = outOfStock.includes(sz);
                const isSelected = selectedSize === sz && !isOut;

                return (
                  <button
                    key={sz}
                    type="button"
                    disabled={isOut}
                    onClick={() => {
                      if (!isOut) setSelectedSize(sz);
                    }}
                    className={`py-2 text-xs font-bold rounded-xl transition cursor-pointer ${
                      isOut
                        ? 'bg-gray-100 text-gray-300 line-through cursor-not-allowed border border-gray-200'
                        : isSelected
                        ? 'bg-pink-600 text-white shadow-xs scale-105 font-black ring-2 ring-pink-300'
                        : 'bg-gray-50 hover:bg-pink-50 text-gray-800 hover:text-pink-600 border border-gray-200'
                    }`}
                  >
                    {sz}
                  </button>
                );
              })}
            </div>

            {/* Size guide popup tip */}
            {isSizeGuideOpen && (
              <div className="p-4 bg-gray-50 border border-pink-200 rounded-2xl text-xs space-y-2 text-gray-700 animate-fade-in">
                <p className="font-bold text-gray-900">Cách đo chiều dài bàn chân (cm):</p>
                <p>Size 38: 24cm | 38.5: 24.3cm | 39: 24.5cm | 40: 25cm | 40.5: 25.5cm | 41: 26cm | 42: 26.5cm | 42.5: 27cm | 43: 27.5cm | 44: 28cm.</p>
                <p className="text-pink-700 font-semibold">
                  * Mẹo: Cầu thủ có mu bàn chân dày hoặc bè ngang nên chọn tăng thêm 0.5 - 1 size để thi đấu thoải mái nhất.
                </p>
              </div>
            )}
          </div>

          {/* Quantity Selector */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-gray-900 uppercase tracking-wider">
              Số Lượng:
            </label>
            <div className="flex items-center w-36 bg-gray-50 border border-gray-200 rounded-xl overflow-hidden">
              <button
                type="button"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="p-2.5 text-gray-500 hover:text-black hover:bg-gray-100 transition cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="flex-1 text-center font-bold text-gray-900 text-sm">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                className="p-2.5 text-gray-500 hover:text-black hover:bg-gray-100 transition cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Action Buttons: Add To Cart & Buy Now */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <button
              type="button"
              onClick={handleAddToCart}
              className="py-3.5 px-6 rounded-2xl bg-black hover:bg-pink-600 text-white font-extrabold text-xs uppercase tracking-wider transition flex items-center justify-center gap-2 cursor-pointer shadow-sm group"
            >
              <ShoppingBag className="w-4 h-4 text-pink-400 group-hover:text-white transition" />
              <span>Thêm vào giỏ</span>
            </button>

            <button
              type="button"
              onClick={handleBuyNow}
              className="py-3.5 px-6 rounded-2xl bg-gradient-to-r from-pink-500 to-rose-600 hover:opacity-95 text-white font-black text-xs uppercase tracking-wider transition flex items-center justify-center gap-2 cursor-pointer shadow-sm hover:scale-102"
            >
              <Zap className="w-4 h-4 fill-white" />
              <span>Mua ngay</span>
            </button>
          </div>

          {/* Trust Guarantees */}
          <div className="pt-4 border-t border-gray-100 space-y-2 text-xs text-gray-600">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Bảo hành chính hãng 12 tháng, cam kết 100% Nike Global</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Truck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Giao hàng COD tận tay toàn quốc, được mở kiểm tra trước khi nhận</span>
            </div>
            <div className="flex items-center gap-2.5">
              <RotateCcw className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Hỗ trợ đổi size trong vòng 7 ngày hoàn toàn miễn phí</span>
            </div>
          </div>
        </div>
      </div>

      {/* Description & Technical Specs */}
      <div className="mt-16 pt-12 border-t border-gray-100 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7 space-y-5">
          <h2 className="text-xl font-black text-gray-950 uppercase tracking-tight flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-pink-600" />
            <span>Mô Tả Chi Tiết Sản Phẩm</span>
          </h2>
          <div className="text-sm text-gray-700 leading-relaxed space-y-4">
            <p>{product.description}</p>
          </div>

          {product.features && product.features.length > 0 && (
            <div className="space-y-3 pt-4">
              <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider text-pink-600">
                Đặc Điểm Kỹ Thuật Đột Phá:
              </h3>
              <ul className="space-y-2">
                {product.features.map((feat, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-xs text-gray-600">
                    <span className="w-1.5 h-1.5 rounded-full bg-pink-500 mt-1.5 shrink-0" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Coach Advice */}
        <div className="lg:col-span-5 bg-gradient-to-b from-pink-50/50 to-white border border-pink-100 rounded-3xl p-6 space-y-4 h-fit shadow-2xs">
          <h3 className="text-sm font-bold text-gray-900 uppercase">Lời Khuyên Từ Huấn Luyện Viên</h3>
          <p className="text-xs text-gray-600 leading-relaxed">
            Để giày có độ bền và hiệu suất cao nhất:
          </p>
          <ul className="space-y-2 text-xs text-gray-600 list-disc list-inside">
            <li>Nên xỏ thử giày cùng tất bóng đá dệt kim bạn hay mang để kiểm tra độ ôm gót chân.</li>
            <li>Sau trận đấu nên lau sạch vết bẩn bằng khăn ẩm mềm và nhét báo giữ form giày.</li>
            <li>Không phơi giày trực tiếp dưới ánh nắng gay gắt hoặc sấy nhiệt độ cao.</li>
          </ul>
        </div>
      </div>

      {/* Product Reviews & Ratings with Verified Buyer */}
      <ProductReviewsSection
        productId={product.id}
        productSlug={product.slug}
        productName={product.name}
        productImage={product.images[0] || '/images/products/boot_clean_1_1.jpg'}
      />

      {/* Related Products Grid (4-6 cols desktop, 2 mobile) */}
      {relatedProducts.length > 0 && (
        <div className="mt-20 pt-12 border-t border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl sm:text-2xl font-black text-gray-950 uppercase tracking-tight">
              Sản Phẩm Tương Tự
            </h2>
            <Link
              href={`/products?category=${product.category}`}
              className="text-xs font-bold text-pink-600 hover:text-pink-700 flex items-center gap-1"
            >
              <span>Xem thêm dòng {product.category}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
