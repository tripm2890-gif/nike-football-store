'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { createOrder } from '@/lib/db';
import { formatPrice } from '@/lib/utils';
import { PaymentMethod, Order } from '@/types';
import confetti from 'canvas-confetti';
import {
  ShieldCheck,
  Truck,
  CheckCircle2,
  ShoppingBag,
  ArrowRight,
  Banknote,
  QrCode,
  AlertCircle,
  Copy,
  Check,
  Clock,
  ExternalLink,
  ChevronRight,
  Lock,
  LogIn,
  UserPlus
} from 'lucide-react';

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, totalAmount, clearCart, updateQuantity, removeFromCart } = useCart();
  const { user, isLoading } = useAuth();

  const [fullName, setFullName] = useState(user?.full_name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [city, setCity] = useState('Hồ Chí Minh');
  const [address, setAddress] = useState(user?.address || '');
  const [note, setNote] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('COD');

  // Auto-fill user information when authenticated
  useEffect(() => {
    if (user) {
      if (user.full_name && !fullName) setFullName(user.full_name);
      if (user.phone && !phone) setPhone(user.phone);
      if (user.address && !address) setAddress(user.address);
    }
  }, [user]);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);
  const [copiedBank, setCopiedBank] = useState(false);
  const [copiedContent, setCopiedContent] = useState(false);

  // Bank Info Config
  const BANK_CONFIG = {
    bankName: 'MB Bank (Ngân Hàng Quân Đội)',
    accountNumber: '098812345688',
    accountName: 'CONG TY TNHH NIKE FOOTBALL VIETNAM',
  };

  const copyToClipboard = (text: string, type: 'bank' | 'content') => {
    navigator.clipboard.writeText(text);
    if (type === 'bank') {
      setCopiedBank(true);
      setTimeout(() => setCopiedBank(false), 2000);
    } else {
      setCopiedContent(true);
      setTimeout(() => setCopiedContent(false), 2000);
    }
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!fullName.trim() || fullName.trim().length < 2) {
      setErrorMessage('Vui lòng nhập họ tên người nhận hàng.');
      return;
    }

    const cleanPhone = phone.trim().replace(/\s+/g, '');
    if (!cleanPhone || cleanPhone.length < 9) {
      setErrorMessage('Vui lòng nhập số điện thoại hợp lệ để nhân viên liên hệ giao hàng.');
      return;
    }

    if (!address.trim() || address.trim().length < 5) {
      setErrorMessage('Vui lòng nhập địa chỉ giao hàng chi tiết (số nhà, tên đường, phường/xã).');
      return;
    }

    if (cart.length === 0) {
      setErrorMessage('Giỏ hàng của bạn đang trống.');
      return;
    }

    setIsSubmitting(true);

    try {
      const fullShippingAddress = `${address.trim()}, ${city}`;
      const orderItems = cart.map((item) => ({
        product_id: item.product.id,
        name: item.product.name,
        code: item.product.code,
        price: item.product.price,
        size: item.size,
        colorway: item.colorway || item.product.colorway,
        quantity: item.quantity,
        image: item.product.images[0] || '/images/products/boot_clean_1_1.jpg',
      }));

      const newOrder = await createOrder({
        user_id: user?.id || null,
        customer_name: fullName.trim(),
        phone: cleanPhone,
        address: fullShippingAddress,
        note: note.trim() || undefined,
        payment_method: paymentMethod,
        total_amount: totalAmount,
        items: orderItems,
      });

      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
      });

      setCompletedOrder(newOrder);
      clearCart();
    } catch (err: unknown) {
      console.error('Lỗi khi tạo đơn hàng:', err);
      setErrorMessage('Có lỗi xảy ra khi lưu đơn hàng. Vui lòng thử lại.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // SUCCESS SCREEN
  if (completedOrder) {
    const transferSyntax = `DH ${completedOrder.code} ${completedOrder.phone}`;
    const qrUrl = `https://img.vietqr.io/image/MB-098812345688-compact2.png?amount=${completedOrder.total_amount}&addInfo=DH%20${completedOrder.code}&accountName=CONG%20TY%20TNHH%20NIKE%20FOOTBALL`;

    return (
      <div className="max-w-4xl mx-auto px-4 py-12 bg-white animate-fade-in">
        <div className="bg-white border border-gray-200 rounded-3xl p-6 sm:p-10 shadow-xl space-y-8 text-center">
          <div className="w-20 h-20 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center mx-auto animate-bounce">
            <CheckCircle2 className="w-12 h-12" />
          </div>

          <div>
            <span className="text-xs font-bold text-pink-600 uppercase tracking-widest">
              XÁC NHẬN ĐẶT HÀNG THÀNH CÔNG
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-gray-950 uppercase mt-1">
              Cảm Ơn Bạn Đã Mua Sắm Tại NIKE FOOTBALL STORE!
            </h1>
            <p className="text-xs sm:text-sm text-gray-500 mt-2">
              Mã theo dõi đơn hàng:{' '}
              <span className="font-mono font-black text-pink-600 bg-pink-50 px-3 py-1 rounded-lg border border-pink-200 text-sm">
                #{completedOrder.code}
              </span>
            </p>
          </div>

          {/* PAYMENT DETAILS CARD */}
          {completedOrder.payment_method === 'BANKING' ? (
            <div className="bg-gradient-to-b from-sky-50/50 to-white p-6 sm:p-8 rounded-3xl border border-sky-200 text-left space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-sky-100">
                <div className="flex items-center gap-2">
                  <QrCode className="w-6 h-6 text-sky-600" />
                  <h3 className="text-sm font-black text-gray-900 uppercase">
                    Hướng Dẫn Chuyển Khoản Ngân Hàng (VietQR 24/7)
                  </h3>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Trạng thái: Chờ thanh toán</span>
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                {/* QR Code image */}
                <div className="md:col-span-5 flex flex-col items-center justify-center p-4 bg-white rounded-2xl border border-sky-100 shadow-2xs">
                  <div className="relative w-48 h-48 sm:w-56 sm:h-56">
                    <Image
                      src={qrUrl}
                      alt="Mã QR Chuyển Khoản VietQR"
                      fill
                      className="object-contain"
                    />
                  </div>
                  <span className="text-[11px] text-gray-400 mt-2">Quét mã bằng ứng dụng Ngân hàng bất kỳ</span>
                </div>

                {/* Account Info */}
                <div className="md:col-span-7 space-y-3 text-xs">
                  <div className="p-3 bg-white rounded-xl border border-gray-200 flex items-center justify-between">
                    <div>
                      <span className="text-gray-500 block">Ngân hàng thụ hưởng:</span>
                      <strong className="text-gray-900 font-bold">{BANK_CONFIG.bankName}</strong>
                    </div>
                  </div>

                  <div className="p-3 bg-white rounded-xl border border-gray-200 flex items-center justify-between">
                    <div>
                      <span className="text-gray-500 block">Số tài khoản:</span>
                      <strong className="text-gray-900 font-mono text-sm font-bold">{BANK_CONFIG.accountNumber}</strong>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyToClipboard(BANK_CONFIG.accountNumber, 'bank')}
                      className="text-sky-600 hover:text-sky-800 flex items-center gap-1 text-[11px] font-bold cursor-pointer"
                    >
                      {copiedBank ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedBank ? 'Đã chép' : 'Sao chép'}</span>
                    </button>
                  </div>

                  <div className="p-3 bg-white rounded-xl border border-gray-200">
                    <span className="text-gray-500 block">Tên chủ tài khoản:</span>
                    <strong className="text-gray-900 font-bold uppercase">{BANK_CONFIG.accountName}</strong>
                  </div>

                  <div className="p-3 bg-white rounded-xl border border-gray-200 flex items-center justify-between">
                    <div>
                      <span className="text-gray-500 block">Nội dung chuyển khoản (bắt buộc):</span>
                      <strong className="text-pink-600 font-mono font-black text-sm">{transferSyntax}</strong>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyToClipboard(transferSyntax, 'content')}
                      className="text-sky-600 hover:text-sky-800 flex items-center gap-1 text-[11px] font-bold cursor-pointer"
                    >
                      {copiedContent ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedContent ? 'Đã chép' : 'Sao chép'}</span>
                    </button>
                  </div>

                  <div className="p-3 bg-white rounded-xl border border-gray-200 flex items-center justify-between">
                    <span className="text-gray-500">Số tiền cần chuyển:</span>
                    <strong className="text-pink-600 font-black text-base">{formatPrice(completedOrder.total_amount)}</strong>
                  </div>
                </div>
              </div>

              {/* Crucial Verification Notice */}
              <div className="p-4 bg-amber-50/80 border border-amber-200 rounded-2xl text-xs text-amber-900 flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <p>
                  <strong>Quy trình xác nhận chuyển khoản:</strong> Hệ thống không tự động đánh dấu đã thanh toán. Nhân viên kế toán của NIKE FOOTBALL STORE sẽ đối soát sao kê thực tế từ ngân hàng và chuyển trạng thái sang <strong>&ldquo;Đã thanh toán&rdquo;</strong> trong vòng 1-5 phút sau khi nhận được tiền.
                </p>
              </div>
            </div>
          ) : (
            /* COD INFO CARD */
            <div className="bg-gradient-to-b from-emerald-50/50 to-white p-6 sm:p-8 rounded-3xl border border-emerald-200 text-left space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-emerald-100">
                <div className="flex items-center gap-2">
                  <Banknote className="w-6 h-6 text-emerald-600" />
                  <h3 className="text-sm font-black text-gray-900 uppercase">
                    Thanh Toán Tiền Mặt Khi Nhận Hàng (COD)
                  </h3>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Trạng thái: Chờ xác nhận</span>
                </span>
              </div>
              <p className="text-xs text-gray-700 leading-relaxed">
                Đơn hàng của bạn đã được chuyển đến bộ phận đóng gói. Quý khách vui lòng chuẩn bị số tiền <strong>{formatPrice(completedOrder.total_amount)}</strong> để thanh toán tiền mặt cho bưu tá khi nhận giày. Quý khách có quyền mở hộp kiểm tra đúng mẫu và thử size trước khi thanh toán.
              </p>
            </div>
          )}

          {/* Receipt Info Card */}
          <div className="bg-gray-50 p-6 rounded-2xl border border-gray-200 text-left space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-4 border-b border-gray-200">
              <div>
                <span className="text-gray-500">Khách hàng nhận:</span>
                <p className="font-bold text-gray-900 text-sm mt-0.5">{completedOrder.customer_name}</p>
                <p className="text-gray-600 font-mono">{completedOrder.phone}</p>
              </div>
              <div>
                <span className="text-gray-500">Địa chỉ giao hàng:</span>
                <p className="font-semibold text-gray-900 mt-0.5">{completedOrder.address}</p>
                {completedOrder.note && <p className="text-gray-500 italic mt-1">Ghi chú: {completedOrder.note}</p>}
              </div>
            </div>

            <div>
              <span className="text-gray-500 block mb-2 font-bold">Danh sách giày bóng đá đã đặt:</span>
              <div className="space-y-2">
                {completedOrder.items.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between p-2 bg-white rounded-xl border border-gray-200">
                    <div className="flex items-center gap-3">
                      <div className="relative w-10 h-10 rounded-lg bg-pink-50 border border-pink-100 overflow-hidden shrink-0 flex items-center justify-center">
                        <Image src={item.image || '/images/products/boot_clean_1_1.jpg'} alt={item.name} fill className="object-contain p-0.5" />
                      </div>
                      <div>
                        <span className="font-bold text-gray-900 block truncate max-w-xs">{item.name}</span>
                        <div className="flex items-center gap-2 text-[10px] text-gray-500">
                          <span>Size: {item.size}</span>
                          {item.colorway && <span>• Màu: {item.colorway}</span>}
                          <span>• SL: {item.quantity}</span>
                        </div>
                      </div>
                    </div>
                    <span className="font-bold text-pink-600 font-mono">
                      {formatPrice(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
            <Link
              href={`/orders?code=${completedOrder.code}`}
              className="py-3 px-6 bg-gradient-to-r from-pink-500 to-rose-600 hover:opacity-95 text-white rounded-2xl text-xs font-black uppercase tracking-wider transition shadow-sm flex items-center justify-center gap-2"
            >
              <Truck className="w-4 h-4" />
              <span>Theo dõi lộ trình giao hàng (7 bước)</span>
            </Link>

            <Link
              href="/products"
              className="py-3 px-6 bg-black hover:bg-gray-900 text-white rounded-2xl text-xs font-bold uppercase tracking-wider transition shadow-sm"
            >
              Tiếp tục mua sắm
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // EMPTY CART
  if (cart.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4 bg-white">
        <div className="w-16 h-16 rounded-full bg-pink-50 flex items-center justify-center mx-auto text-pink-500">
          <ShoppingBag className="w-8 h-8" />
        </div>
        <h2 className="text-lg font-bold text-gray-900 uppercase">Giỏ hàng đang trống</h2>
        <p className="text-xs text-gray-500">Vui lòng chọn ít nhất một mẫu giày bóng đá trước khi tiến hành thanh toán.</p>
        <Link
          href="/products"
          className="inline-block px-6 py-3 bg-black hover:bg-pink-600 text-white text-xs font-bold uppercase tracking-wider rounded-xl transition"
        >
          Khám phá bộ sưu tập giày bóng đá
        </Link>
      </div>
    );
  }

  // AUTH REQUIREMENT CHECK
  if (isLoading) {
    return (
      <div className="max-w-md mx-auto px-4 py-24 text-center space-y-3 bg-white">
        <div className="w-8 h-8 border-4 border-pink-500 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs text-gray-500 font-medium">Đang kiểm tra phiên đăng nhập...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 sm:py-24 text-center bg-white animate-fade-in">
        <div className="bg-white border border-gray-200 rounded-3xl p-8 sm:p-12 shadow-xl space-y-6">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-pink-500 to-rose-600 text-white flex items-center justify-center mx-auto shadow-md">
            <Lock className="w-8 h-8" />
          </div>

          <div>
            <span className="text-[11px] font-black text-pink-600 uppercase tracking-widest bg-pink-50 px-3 py-1 rounded-full border border-pink-200">
              YÊU CẦU ĐĂNG NHẬP ĐỂ MUA HÀNG
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-gray-950 uppercase mt-3 font-sans">
              Vui Lòng Đăng Nhập Hoặc Đăng Ký
            </h1>
            <p className="text-xs sm:text-sm text-gray-600 mt-2 leading-relaxed max-w-lg mx-auto">
              Để bảo đảm quyền lợi bảo hành chính hãng, lưu thông tin địa chỉ và theo dõi tiến trình giao hàng 7 bước, bạn cần đăng nhập tài khoản trước khi hoàn tất đặt giày.
            </p>
          </div>

          {/* Action Buttons: Sign In or Sign Up */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 max-w-md mx-auto">
            <Link
              href="/auth/signin?redirect=/checkout"
              className="py-3.5 px-6 rounded-2xl bg-black hover:bg-pink-600 text-white font-black text-xs uppercase tracking-wider transition flex items-center justify-center gap-2 shadow-sm"
            >
              <LogIn className="w-4 h-4" />
              <span>Đăng nhập ngay</span>
            </Link>

            <Link
              href="/auth/signup?redirect=/checkout"
              className="py-3.5 px-6 rounded-2xl bg-gradient-to-r from-pink-500 to-rose-600 hover:opacity-95 text-white font-black text-xs uppercase tracking-wider transition flex items-center justify-center gap-2 shadow-sm"
            >
              <UserPlus className="w-4 h-4" />
              <span>Tạo tài khoản mới</span>
            </Link>
          </div>

          {/* Preserved Cart Notice */}
          <div className="p-4 bg-pink-50/60 rounded-2xl border border-pink-100 text-left space-y-2 text-xs max-w-md mx-auto">
            <div className="flex items-center justify-between font-bold text-gray-900">
              <span>Giỏ hàng của bạn đang được lưu an toàn:</span>
              <span className="text-pink-600 font-mono font-bold">{cart.length} món • {formatPrice(totalAmount)}</span>
            </div>
            <p className="text-gray-500 text-[11px]">
              Đừng lo! Các mẫu giày bạn đã chọn trong giỏ hàng sẽ không bị mất khi bạn đăng nhập.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 bg-white">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 text-xs text-gray-500 mb-2">
          <Link href="/cart" className="hover:text-black">
            Giỏ hàng
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-gray-900 font-medium">Đặt hàng & Thanh toán</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-gray-950 uppercase tracking-tight">
          Thông Tin Đặt Hàng & Thanh Toán
        </h1>
        <p className="text-xs sm:text-sm text-gray-500 mt-1">
          Vui lòng điền địa chỉ người nhận và chọn hình thức thanh toán phù hợp
        </p>
      </div>

      {/* Logged in User Bar */}
      {user && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center justify-between text-xs text-emerald-800 mb-8">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              Đang đặt hàng với tài khoản: <strong>{user.full_name}</strong> ({user.email})
            </span>
          </div>
          <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">
            Đã Đăng Nhập
          </span>
        </div>
      )}

      <form onSubmit={handleSubmitOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left: Shipping & Payment Form */}
        <div className="lg:col-span-7 space-y-8">
          {/* 1. Recipient Info */}
          <div className="bg-white border border-gray-200 rounded-3xl p-6 sm:p-8 space-y-4 shadow-2xs">
            <h2 className="text-sm font-black text-gray-900 uppercase tracking-wider flex items-center gap-2 pb-3 border-b border-gray-100">
              <span className="w-6 h-6 rounded-full bg-black text-white text-xs flex items-center justify-center">
                1
              </span>
              <span>Thông Tin Người Nhận Giày</span>
            </h2>

            {errorMessage && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-600 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">
                  Họ và Tên người nhận <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: Trần Văn Hoàng"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2.5 px-3.5 text-xs text-gray-900 focus:outline-none focus:border-pink-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">
                  Số điện thoại nhận hàng <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  required
                  placeholder="Ví dụ: 0988123456"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2.5 px-3.5 text-xs text-gray-900 focus:outline-none focus:border-pink-500 font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">
                  Tỉnh / Thành Phố
                </label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2.5 px-3.5 text-xs text-gray-900 focus:outline-none focus:border-pink-500 cursor-pointer"
                >
                  <option value="Hồ Chí Minh">TP. Hồ Chí Minh</option>
                  <option value="Hà Nội">Hà Nội</option>
                  <option value="Đà Nẵng">Đà Nẵng</option>
                  <option value="Hải Phòng">Hải Phòng</option>
                  <option value="Cần Thơ">Cần Thơ</option>
                  <option value="Bình Dương">Bình Dương</option>
                  <option value="Đồng Nai">Đồng Nai</option>
                  <option value="Khác">Các tỉnh thành khác (Freeship)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">
                  Địa chỉ cụ thể (Số nhà, đường, phường/xã) <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: 125 Lê Duẩn, Phường Bến Nghé, Quận 1"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2.5 px-3.5 text-xs text-gray-900 focus:outline-none focus:border-pink-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1.5">
                Ghi chú cho shipper (Tùy chọn)
              </label>
              <textarea
                rows={2}
                placeholder="Ví dụ: Giao sau 17h, gọi trước khi đến 10 phút..."
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2.5 px-3.5 text-xs text-gray-900 focus:outline-none focus:border-pink-500"
              />
            </div>
          </div>

          {/* 2. Payment Method Selector */}
          <div className="bg-white border border-gray-200 rounded-3xl p-6 sm:p-8 space-y-4 shadow-2xs">
            <h2 className="text-sm font-black text-gray-900 uppercase tracking-wider flex items-center gap-2 pb-3 border-b border-gray-100">
              <span className="w-6 h-6 rounded-full bg-black text-white text-xs flex items-center justify-center">
                2
              </span>
              <span>Chọn Phương Thức Thanh Toán</span>
            </h2>

            <div className="space-y-3">
              {/* Option 1: COD */}
              <label
                onClick={() => setPaymentMethod('COD')}
                className={`flex items-start gap-3.5 p-4 rounded-2xl border transition cursor-pointer ${
                  paymentMethod === 'COD'
                    ? 'bg-pink-50/50 border-pink-500 ring-1 ring-pink-500'
                    : 'bg-white border-gray-200 hover:border-gray-300'
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === 'COD'}
                  onChange={() => setPaymentMethod('COD')}
                  className="mt-1 accent-pink-600"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2 font-bold text-gray-900 text-xs">
                    <Banknote className="w-4 h-4 text-emerald-600" />
                    <span>A. Thanh toán khi nhận hàng (COD)</span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold border border-emerald-200">
                      Khuyên Dùng
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-500 mt-1">
                    Nhận giày tại nhà, mở hộp kiểm tra đúng mẫu mã và kích cỡ rồi mới thanh toán tiền mặt cho nhân viên bưu tá.
                  </p>
                </div>
              </label>

              {/* Option 2: Bank transfer */}
              <label
                onClick={() => setPaymentMethod('BANKING')}
                className={`flex items-start gap-3.5 p-4 rounded-2xl border transition cursor-pointer ${
                  paymentMethod === 'BANKING'
                    ? 'bg-pink-50/50 border-pink-500 ring-1 ring-pink-500'
                    : 'bg-white border-gray-200 hover:border-gray-300'
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  checked={paymentMethod === 'BANKING'}
                  onChange={() => setPaymentMethod('BANKING')}
                  className="mt-1 accent-pink-600"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2 font-bold text-gray-900 text-xs">
                    <QrCode className="w-4 h-4 text-sky-600" />
                    <span>B. Chuyển khoản ngân hàng (VietQR 24/7)</span>
                  </div>
                  <p className="text-[11px] text-gray-500 mt-1">
                    Chuyển khoản tiện lợi qua mã QR. Đơn hàng ở trạng thái <em>Chờ thanh toán</em> và sẽ được Admin đối soát xác nhận ngay khi nhận được tiền.
                  </p>
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* Right: Order Summary & Confirm */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-gray-50 border border-gray-200 rounded-3xl p-6 space-y-5 sticky top-28 shadow-2xs">
            <h3 className="text-sm font-black text-gray-950 uppercase tracking-wider pb-3 border-b border-gray-200">
              Chi Tiết Đơn Hàng ({cart.length} món)
            </h3>

            {/* Items list */}
            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {cart.map((item) => (
                <div key={item.id} className="flex items-center gap-3 bg-white p-2.5 rounded-2xl border border-gray-200">
                  <div className="relative w-14 h-14 rounded-xl bg-gradient-to-b from-[#FFF5F8] to-[#FCE7F3]/80 overflow-hidden shrink-0 border border-pink-100 flex items-center justify-center">
                    <Image
                      src={item.product.images[0] || '/images/products/boot_clean_1_1.jpg'}
                      alt={item.product.name}
                      fill
                      className="object-contain p-1"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-xs font-bold text-gray-900 truncate">{item.product.name}</h4>
                    <p className="text-[11px] text-gray-500">
                      Size: <span className="text-gray-900 font-bold">{item.size}</span>
                      {item.colorway && <span className="ml-1 text-pink-600 font-medium">({item.colorway})</span>}
                    </p>
                    <div className="flex items-center justify-between mt-1">
                      <div className="flex items-center gap-1.5 border border-gray-200 rounded-lg px-2 py-0.5 bg-gray-50 text-[10px]">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="hover:text-black font-bold"
                        >
                          -
                        </button>
                        <span className="font-bold">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="hover:text-black font-bold"
                        >
                          +
                        </button>
                      </div>
                      <span className="font-extrabold text-pink-600 text-xs font-mono">
                        {formatPrice(item.product.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Price Calculations */}
            <div className="pt-4 border-t border-gray-200 space-y-2 text-xs">
              <div className="flex justify-between text-gray-600">
                <span>Tạm tính hàng hóa:</span>
                <span className="font-medium text-gray-900">{formatPrice(totalAmount)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Phí giao hàng toàn quốc:</span>
                <span className="text-emerald-600 font-bold">MIỄN PHÍ (Freeship)</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Bảo hiểm kiện hàng & Đổi size:</span>
                <span className="text-emerald-600 font-bold">MIỄN PHÍ</span>
              </div>
              <div className="pt-3 border-t border-gray-200 flex justify-between items-baseline">
                <span className="text-sm font-black text-gray-900 uppercase">Tổng Thanh Toán:</span>
                <span className="text-xl font-black text-pink-600 font-sans">
                  {formatPrice(totalAmount)}
                </span>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-4 rounded-2xl bg-black hover:bg-pink-600 text-white font-black text-xs uppercase tracking-wider transition flex items-center justify-center gap-2 cursor-pointer shadow-sm group disabled:opacity-50"
            >
              <span>{isSubmitting ? 'Đang Xử Lý Đơn Hàng...' : 'XÁC NHẬN ĐẶT HÀNG NGAY'}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
            </button>

            <div className="pt-2 text-[11px] text-gray-500 space-y-1.5 text-center">
              <p className="flex items-center justify-center gap-1.5 text-gray-600 font-medium">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                Cam kết giày đá bóng Nike chính hãng 100%
              </p>
              <p>Được mở hộp kiểm tra đúng mẫu & thử size trước khi nhận</p>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
