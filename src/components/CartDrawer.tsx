'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import { formatPrice } from '@/lib/utils';
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react';

export const CartDrawer: React.FC = () => {
  const { cart, removeFromCart, updateQuantity, isCartOpen, setIsCartOpen, totalAmount, totalItems } = useCart();

  if (!isCartOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        onClick={() => setIsCartOpen(false)}
        className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity"
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white border-l border-gray-200 text-gray-900 flex flex-col shadow-2xl">
          {/* Header */}
          <div className="p-5 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-pink-600" />
              <h2 className="text-base font-bold uppercase tracking-wider text-gray-900">Giỏ Hàng Của Bạn</h2>
              <span className="bg-pink-50 text-pink-700 text-xs px-2 py-0.5 rounded-full font-mono font-bold">
                {totalItems}
              </span>
            </div>
            <button
              onClick={() => setIsCartOpen(false)}
              className="p-2 text-gray-400 hover:text-gray-900 rounded-lg hover:bg-gray-100 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12">
                <div className="w-20 h-20 rounded-full bg-pink-50 flex items-center justify-center mb-4 text-pink-400">
                  <ShoppingBag className="w-10 h-10" />
                </div>
                <h3 className="text-base font-bold text-gray-800">Giỏ hàng đang trống</h3>
                <p className="text-xs text-gray-500 mt-1 max-w-xs">
                  Hãy khám phá ngay các siêu phẩm giày Nike Mercurial, Phantom, Tiempo và chọn cho mình đôi giày ưng ý nhất!
                </p>
                <button
                  onClick={() => setIsCartOpen(false)}
                  className="mt-6 px-6 py-2.5 bg-black hover:bg-pink-600 text-white text-xs font-bold rounded-xl transition cursor-pointer shadow-sm"
                >
                  Mua sắm ngay
                </button>
              </div>
            ) : (
              cart.map((item) => (
                <div
                  key={item.id}
                  className="flex gap-4 p-3 rounded-2xl bg-white border border-gray-200 hover:border-pink-200 shadow-2xs transition"
                >
                  <div className="w-20 h-20 relative bg-gradient-to-b from-[#FFF5F7] to-[#FCE7F3]/70 rounded-xl overflow-hidden shrink-0 border border-pink-100 flex items-center justify-center">
                    <Image
                      src={item.product.images[0] || '/images/products/boot_clean_1_1.jpg'}
                      alt={item.product.name}
                      fill
                      className="object-contain p-1"
                    />
                  </div>

                  <div className="flex-1 flex flex-col justify-between min-w-0">
                    <div>
                      <h4 className="text-xs font-bold text-gray-900 truncate">{item.product.name}</h4>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[11px] text-gray-600 bg-gray-100 px-2 py-0.5 rounded font-medium">
                          Size {item.size}
                        </span>
                        {item.colorway && (
                          <span className="text-[10px] bg-pink-50 text-pink-700 border border-pink-100 px-1.5 py-0.5 rounded font-medium truncate max-w-[110px]">
                            {item.colorway}
                          </span>
                        )}
                        <span className="text-xs text-pink-600 font-extrabold">
                          {formatPrice(item.product.price)}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden bg-white">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="p-1 hover:bg-gray-100 text-gray-600 transition cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-2.5 text-xs font-bold text-gray-900 font-mono">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="p-1 hover:bg-gray-100 text-gray-600 transition cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition cursor-pointer"
                        title="Xóa sản phẩm"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer & Checkout button */}
          {cart.length > 0 && (
            <div className="p-5 border-t border-gray-100 bg-gray-50/80 space-y-4">
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs text-gray-600">
                  <span>Tạm tính:</span>
                  <span className="text-gray-900 font-bold">{formatPrice(totalAmount)}</span>
                </div>
                <div className="flex justify-between text-xs text-gray-600">
                  <span>Phí giao hàng:</span>
                  <span className="text-emerald-600 font-bold">Miễn phí toàn quốc</span>
                </div>
                <div className="flex justify-between text-base font-bold text-gray-900 pt-2 border-t border-gray-200">
                  <span>Tổng thanh toán:</span>
                  <span className="text-pink-600 text-lg font-black">{formatPrice(totalAmount)}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <Link
                  href="/cart"
                  onClick={() => setIsCartOpen(false)}
                  className="w-full text-center py-2.5 border border-gray-300 hover:bg-gray-100 text-gray-800 text-xs font-bold rounded-xl transition"
                >
                  Xem giỏ hàng
                </Link>
                <Link
                  href="/checkout"
                  onClick={() => setIsCartOpen(false)}
                  className="w-full flex items-center justify-center gap-1.5 py-2.5 bg-black hover:bg-pink-600 text-white text-xs font-bold rounded-xl transition shadow-sm"
                >
                  <span>Đặt hàng</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
