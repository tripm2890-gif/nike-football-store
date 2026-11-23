'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Product } from '@/types';
import { formatPrice } from '@/lib/utils';
import { useCart } from '@/context/CartContext';
import { ShoppingBag, Check } from 'lucide-react';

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
    <div className="group bg-white rounded-2xl border border-gray-100 hover:border-pink-200 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col overflow-hidden relative">
      {/* 1. SHOE IMAGE SECTION (Occupies ~55-60% of card, pastel pink background) */}
      <div className="relative w-full aspect-[4/3] bg-gradient-to-b from-[#FFF5F7] via-[#FFF0F4] to-[#FCE7F3]/60 flex items-center justify-center p-3 overflow-hidden">
        {/* Discount Badge */}
        {product.discount > 0 && (
          <div className="absolute top-2.5 left-2.5 z-10">
            <span className="bg-gradient-to-r from-pink-500 to-rose-500 text-white font-extrabold text-[10px] sm:text-[11px] px-2 py-0.5 rounded-full shadow-sm">
              -{product.discount}%
            </span>
          </div>
        )}

        {/* Ground Type Badge: TF or FG */}
        <div className="absolute top-2.5 right-2.5 z-10">
          <span className="bg-white/90 backdrop-blur-xs text-gray-700 font-bold text-[10px] px-2 py-0.5 rounded-md border border-gray-200/80 shadow-xs">
            {product.ground_type || (product.category === 'tf' ? 'TF' : 'FG')}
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
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
            className="object-contain p-2 drop-shadow-sm"
          />
        </Link>
      </div>

      {/* 2. PRODUCT INFO SECTION */}
      <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between space-y-2 bg-white">
        <div>
          {/* Product Code / SKU */}
          <div className="flex items-center justify-between text-[11px] text-gray-500 mb-1">
            <span className="font-mono text-gray-400">Mã: {product.code || 'NK-FB-2026'}</span>
            <span className="uppercase text-[10px] font-semibold text-pink-600 bg-pink-50 px-1.5 py-0.5 rounded">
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
        <div className="pt-1 flex items-baseline gap-2 flex-wrap">
          <span className="text-sm sm:text-base font-extrabold text-pink-600">
            {formatPrice(product.price)}
          </span>
          {product.original_price > product.price && (
            <span className="text-[11px] sm:text-xs text-gray-400 line-through">
              {formatPrice(product.original_price)}
            </span>
          )}
        </div>

        {/* Size Selection Pills Grid (38, 38.5, 39, 40, 40.5, 41, 42, 42.5, 43, 44) */}
        <div className="pt-1">
          <span className="text-[10px] text-gray-500 font-medium block mb-1">
            Chọn Size (EU):
          </span>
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
                      ? 'bg-pink-600 text-white shadow-xs font-black'
                      : 'bg-gray-50 hover:bg-pink-50 text-gray-700 hover:text-pink-600 border border-gray-200/80'
                  }`}
                >
                  {sz}
                </button>
              );
            })}
          </div>
        </div>

        {/* Action Button: Thêm vào giỏ hàng (Black with white text, pink on hover) */}
        <div className="pt-2">
          <button
            type="button"
            onClick={handleAddToCart}
            className={`w-full py-2 px-3 rounded-xl text-xs font-bold transition duration-200 flex items-center justify-center gap-1.5 cursor-pointer shadow-xs ${
              isAdded
                ? 'bg-emerald-600 text-white'
                : 'bg-black hover:bg-pink-600 text-white'
            }`}
          >
            {isAdded ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Đã thêm vào giỏ!</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Thêm vào giỏ (Size {selectedSize})</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
