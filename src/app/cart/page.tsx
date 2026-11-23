'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useCart } from '@/context/CartContext';
import { formatPrice } from '@/lib/utils';
import {
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  ArrowRight,
  ShieldCheck,
  Truck,
  Tag,
  Check
} from 'lucide-react';

export default function CartPage() {
  const { cart, removeFromCart, updateQuantity, clearCart, totalAmount, totalItems } = useCart();
  const [promoCode, setPromoCode] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState<number>(0);
  const [promoMessage, setPromoMessage] = useState<string | null>(null);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const code = promoCode.trim().toUpperCase();
    if (code === 'NIKE10' || code === 'NIKE2026') {
      const discount = Math.round(totalAmount * 0.1);
      setAppliedDiscount(discount);
      setPromoMessage('Áp dụng mã giảm giá 10% thành công!');
    } else if (code === 'FREESHIP') {
      setAppliedDiscount(0);
      setPromoMessage('Đơn hàng đã được miễn phí ship toàn quốc!');
    } else {
      setAppliedDiscount(0);
      setPromoMessage('Mã giảm giá không hợp lệ hoặc đã hết lượt.');
    }
  };

  const finalAmount = Math.max(0, totalAmount - appliedDiscount);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 bg-white">
      {/* Title */}
      <div className="flex items-center justify-between pb-6 border-b border-gray-100 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-gray-950 uppercase tracking-tight font-sans">
            Giỏ Hàng Của Bạn
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Bạn đang có <strong className="text-pink-600 font-bold">{totalItems}</strong> sản phẩm trong giỏ hàng
          </p>
        </div>

        {cart.length > 0 && (
          <button
            onClick={clearCart}
            className="text-xs text-gray-400 hover:text-red-500 flex items-center gap-1.5 transition cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Xóa tất cả</span>
          </button>
        )}
      </div>

      {cart.length === 0 ? (
        <div className="bg-pink-50/40 border border-pink-100 rounded-3xl p-12 text-center max-w-xl mx-auto space-y-4">
          <div className="w-20 h-20 rounded-full bg-pink-100 flex items-center justify-center mx-auto text-pink-500">
            <ShoppingBag className="w-10 h-10" />
          </div>
          <h2 className="text-lg font-bold text-gray-900 uppercase">Giỏ hàng của bạn đang trống</h2>
          <p className="text-xs text-gray-500 leading-relaxed">
            Hãy khám phá các mẫu giày bóng đá Nike Mercurial, Phantom, Tiempo và chọn ngay đôi giày ưa thích của bạn!
          </p>
          <div className="pt-2">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 px-7 py-3 bg-black hover:bg-pink-600 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition shadow-sm"
            >
              <span>Mua sắm ngay</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Cart Table / Items List */}
          <div className="lg:col-span-8 space-y-3">
            {cart.map((item) => (
              <div
                key={item.id}
                className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-2xl bg-white border border-gray-200 hover:border-pink-200 shadow-2xs transition"
              >
                {/* Image & Title */}
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  <div className="relative w-20 h-20 rounded-xl bg-gradient-to-b from-[#FFF5F8] to-[#FCE7F3]/80 overflow-hidden shrink-0 border border-pink-100 flex items-center justify-center">
                    <Image
                      src={item.product.images[0] || '/images/products/boot_clean_1_1.jpg'}
                      alt={item.product.name}
                      fill
                      className="object-contain p-1"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-[10px] text-gray-400 font-mono">
                      <span>Mã: {item.product.code || 'NK-2026'}</span>
                      <span className="uppercase text-pink-600 font-bold">Nike {item.product.category}</span>
                    </div>
                    <Link
                      href={`/products/${item.product.slug}`}
                      className="block text-xs sm:text-sm font-bold text-gray-900 hover:text-pink-600 transition truncate mt-0.5"
                    >
                      {item.product.name}
                    </Link>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[11px] px-2 py-0.5 rounded bg-gray-100 text-gray-700 font-bold">
                        Size {item.size}
                      </span>
                      {item.colorway && (
                        <span className="text-[11px] px-2 py-0.5 rounded bg-pink-50 text-pink-700 border border-pink-100 font-medium truncate max-w-[140px]">
                          {item.colorway}
                        </span>
                      )}
                      <span className="text-xs text-gray-500 font-medium">
                        {formatPrice(item.product.price)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Quantity Controls & Line Total */}
                <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-t-0 border-gray-100">
                  <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden bg-white">
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      className="p-1.5 text-gray-500 hover:text-black transition cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-3 text-xs font-bold text-gray-900 font-mono">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      className="p-1.5 text-gray-500 hover:text-black transition cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="text-right">
                    <div className="text-sm font-black text-pink-600">
                      {formatPrice(item.product.price * item.quantity)}
                    </div>
                  </div>

                  <button
                    onClick={() => removeFromCart(item.id)}
                    className="p-2 text-gray-400 hover:text-red-500 rounded-lg transition cursor-pointer hover:bg-red-50"
                    title="Xóa món này"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}

            <div className="pt-3 flex justify-between items-center text-xs text-gray-500">
              <Link
                href="/products"
                className="hover:text-pink-600 transition underline flex items-center gap-1 font-medium"
              >
                <span>&larr; Tiếp tục mua sắm các sản phẩm khác</span>
              </Link>
              <span>Giỏ hàng tự động lưu trữ an toàn</span>
            </div>
          </div>

          {/* Right: Order Summary Card */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-gray-50 border border-gray-200 rounded-3xl p-6 space-y-5">
              <h3 className="text-sm font-black text-gray-950 uppercase tracking-wider pb-3 border-b border-gray-200">
                Tóm Tắt Đơn Hàng
              </h3>

              {/* Promo code input */}
              <form onSubmit={handleApplyPromo} className="space-y-2">
                <label className="block text-xs font-bold text-gray-700">
                  Mã Giảm Giá (Thử: <code className="text-pink-600 font-mono">NIKE2026</code>)
                </label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <input
                      type="text"
                      placeholder="Nhập mã giảm giá..."
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value)}
                      className="w-full bg-white border border-gray-300 rounded-xl py-2 px-3 text-xs text-gray-900 uppercase focus:outline-none focus:border-pink-500 font-mono"
                    />
                    <Tag className="w-4 h-4 text-gray-400 absolute right-3 top-2.5" />
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-black hover:bg-pink-600 text-white rounded-xl text-xs font-bold transition cursor-pointer"
                  >
                    Áp dụng
                  </button>
                </div>
                {promoMessage && (
                  <p className="text-[11px] font-semibold text-emerald-600 flex items-center gap-1 mt-1">
                    <Check className="w-3.5 h-3.5" /> {promoMessage}
                  </p>
                )}
              </form>

              {/* Pricing breakdown */}
              <div className="space-y-2.5 pt-3 border-t border-gray-200 text-xs">
                <div className="flex justify-between text-gray-600">
                  <span>Tổng tiền hàng:</span>
                  <span className="text-gray-900 font-bold">{formatPrice(totalAmount)}</span>
                </div>

                {appliedDiscount > 0 && (
                  <div className="flex justify-between text-pink-600 font-bold">
                    <span>Khuyến mãi (10%):</span>
                    <span>-{formatPrice(appliedDiscount)}</span>
                  </div>
                )}

                <div className="flex justify-between text-gray-600">
                  <span>Phí vận chuyển:</span>
                  <span className="text-emerald-600 font-bold">Miễn phí 0đ</span>
                </div>

                <div className="flex justify-between items-baseline text-base font-black text-gray-950 pt-3 border-t border-gray-200">
                  <span>Tổng cộng:</span>
                  <span className="text-xl font-black text-pink-600">{formatPrice(finalAmount)}</span>
                </div>
              </div>

              {/* Checkout button */}
              <Link
                href="/checkout"
                className="w-full py-3.5 bg-black hover:bg-pink-600 text-white text-xs font-black uppercase tracking-wider rounded-xl transition flex items-center justify-center gap-2 shadow-sm"
              >
                <span>Tiến hành đặt hàng</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              {/* Badges */}
              <div className="space-y-2 pt-2 border-t border-gray-200 text-[11px] text-gray-500">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Đổi size miễn phí tận nhà trong 7 ngày</span>
                </div>
                <div className="flex items-center gap-2">
                  <Truck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Thanh toán COD khi nhận và kiểm tra giày</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
