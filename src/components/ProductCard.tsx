'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Product } from '@/types';
import { formatPrice } from '@/lib/utils';
import { useCart } from '@/context/CartContext';
import { ShoppingBag, Check, ShieldCheck, Zap } from 'lucide-react';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart, setIsCartOpen } = useCart();

  // All 10 standard sizes: 38, 38.5, 39, 40, 40.5, 41, 42, 42.5, 43, 44
  const standardSizes = [38, 38.5, 39, 40, 40.5, 41, 42, 42.5, 43, 44];
  const outOfStock = product.out_of_stock_sizes || [];

  // Pick first available size as default
  const firstAvailable = standardSizes.find((s) => !outOfStock.includes(s)) || 40;
  const [selectedSize, setSelectedSize] = useState<number>(firstAvailable);
  const [isAdded, setIsAdded] = useState(false);

  const isTF = product.ground_type === 'TF' || product.category === 'tf';

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (outOfStock.includes(selectedSize)) return;

    addToCart(product, selectedSize, 1, product.colorway);
    setIsAdded(true);
    setTimeout(() => {
      setIsAdded(false);
      setIsCartOpen(true);
    }, 800);
  };

  return (
    <div className="group bg-white rounded-2xl border border-gray-200/80 hover:border-pink-300 shadow-2xs hover:shadow-xl transition-all duration-300 flex flex-col overflow-hidden relative">
      {/* 1. SHOE IMAGE SECTION (Clean background, uniform size) */}
      <div className="relative w-full aspect-[4/3] bg-gradient-to-b from-[#FDF8FA] via-[#FCF4F7] to-[#FCE7F3]/40 flex items-center justify-center p-3 overflow-hidden border-b border-gray-100">
        {/* Discount Badge */}
        {product.discount > 0 && (
          <div className="absolute top-2.5 left-2.5 z-10">
            <span className="bg-gradient-to-r from-pink-600 to-rose-600 text-white font-black text-[10px] sm:text-[11px] px-2.5 py-0.5 rounded-full shadow-xs">
              -{product.discount}%
            </span>
          </div>
        )}

        {/* Ground Type Badge: TF or FG with distinctive styling */}
        <div className="absolute top-2.5 right-2.5 z-10">
          <span className={`text-[10px] font-black px-2 py-0.5 rounded-md border shadow-2xs flex items-center gap-1 ${
            isTF
              ? 'bg-pink-50 text-pink-700 border-pink-200'
              : 'bg-emerald-50 text-emerald-800 border-emerald-200'
          }`}>
            <span>{isTF ? '🏟️ TF' : '🌱 FG'}</span>
          </span>
        </div>

        {/* Shoe Image (Centered, clear, uniform size, no cutoff) */}
        <Link
          href={`/products/${product.slug}`}
          className="relative w-full h-full flex items-center justify-center group-hover:scale-105 transition-transform duration-500"
        >
          <Image
            src={product.images[0] || '/images/products/boot_clean_1_1.jpg'}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-contain p-2 drop-shadow-sm"
          />
        </Link>
      </div>

      {/* 2. PRODUCT INFO SECTION */}
      <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between space-y-2 bg-white">
        <div>
          {/* Product Code / SKU & Category */}
          <div className="flex items-center justify-between text-[11px] text-gray-500 mb-1">
            <span className="font-mono text-gray-400 text-[10px]">Mã: {product.code || 'NK-FB-2026'}</span>
            <span className="text-[10px] font-bold text-gray-600 uppercase bg-gray-100 px-1.5 py-0.5 rounded">
              {product.category}
            </span>
          </div>

          {/* Product Name */}
          <Link href={`/products/${product.slug}`} className="block">
            <h3 className="text-xs sm:text-sm font-bold text-gray-900 line-clamp-2 hover:text-pink-600 transition leading-snug">
              {product.name}
            </h3>
          </Link>
        </div>

        {/* Price display: Pink sale price + strikethrough original price */}
        <div className="pt-0.5 flex items-baseline gap-2 flex-wrap">
          <span className="text-sm sm:text-base font-black text-pink-600">
            {formatPrice(product.price)}
          </span>
          {product.original_price > product.price && (
            <span className="text-[11px] sm:text-xs text-gray-400 line-through">
              {formatPrice(product.original_price)}
            </span>
          )}
        </div>

        {/* Size Selection Pills Grid (10 sizes) */}
        <div className="pt-0.5">
          <div className="flex items-center justify-between text-[10px] text-gray-500 font-medium mb-1">
            <span>Chọn Size (EU):</span>
            <span className="text-pink-600 font-bold">Đang chọn: {selectedSize}</span>
          </div>
          <div className="grid grid-cols-5 gap-1">
            {standardSizes.map((sz) => {
              const isOut = outOfStock.includes(sz);
              const isSelected = selectedSize === sz && !isOut;

              return (
                <button
                  key={sz}
                  type="button"
                  disabled={isOut}
                  onClick={(e) => {
                    e.preventDefault();
                    if (!isOut) setSelectedSize(sz);
                  }}
                  title={isOut ? `Size ${sz} (Tạm hết hàng)` : `Size ${sz}`}
                  className={`py-1 text-[10px] font-bold rounded-md text-center transition cursor-pointer ${
                    isOut
                      ? 'bg-gray-100 text-gray-300 line-through cursor-not-allowed border border-gray-200/50'
                      : isSelected
                      ? 'bg-pink-600 text-white shadow-2xs font-black'
                      : 'bg-gray-50 hover:bg-pink-50 text-gray-700 hover:text-pink-600 border border-gray-200/80'
                  }`}
                >
                  {sz}
                </button>
              );
            })}
          </div>
        </div>

        {/* Action Button: Thêm vào giỏ hàng */}
        <div className="pt-2">
          <button
            type="button"
            onClick={handleAddToCart}
            className={`w-full py-2.5 px-3 rounded-xl text-xs font-bold transition duration-200 flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs ${
              isAdded
                ? 'bg-emerald-600 text-white'
                : 'bg-black hover:bg-pink-600 text-white hover:shadow-md'
            }`}
          >
            {isAdded ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Đã thêm vào giỏ hàng!</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Thêm vào giỏ (Size {selectedSize})</span>
              </>
            )}
          </button>
        </div>

        {/* Micro Trust Policy: Freeship COD */}
        <div className="text-[10px] text-gray-400 text-center flex items-center justify-center gap-1.5 pt-0.5">
          <span>✓ Thử chân trước trả tiền</span>
          <span>•</span>
          <span>✓ Freeship COD</span>
        </div>
      </div>
    </div>
  );
};
