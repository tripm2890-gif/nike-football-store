'use client';

import React, { useEffect, useState, useTransition, Suspense } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { getOrders, getUserOrders, saveReview, getAllReviews, cancelOrder } from '@/lib/db';
import { Order, OrderStatus, Review } from '@/types';
import { formatPrice, formatDate } from '@/lib/utils';
import {
  Package,
  Clock,
  CheckCircle2,
  Truck,
  XCircle,
  ArrowRight,
  Search,
  MapPin,
  CreditCard,
  Banknote,
  QrCode,
  ShieldCheck,
  Star,
  Camera,
  MessageSquare,
  AlertCircle,
  Check,
  ChevronRight,
  ExternalLink,
  X
} from 'lucide-react';

const SEVEN_STEPS: { status: OrderStatus; stepNumber: number; title: string; desc: string }[] = [
  { status: 'placed', stepNumber: 1, title: 'Đơn hàng đã được đặt', desc: 'Hệ thống đã tiếp nhận đơn hàng thành công' },
  { status: 'confirmed', stepNumber: 2, title: 'Cửa hàng đã xác nhận đơn', desc: 'Nhân viên đã gọi điện chốt size và thông tin' },
  { status: 'preparing', stepNumber: 3, title: 'Đang chuẩn bị hàng', desc: 'Kiểm tra kỹ đinh dăm, lót giày và đóng hộp 2 lớp' },
  { status: 'dispatched', stepNumber: 4, title: 'Đã bàn giao cho ĐVVC', desc: 'Kiện hàng đã quét mã bàn giao cho bưu cục' },
  { status: 'in_transit', stepNumber: 5, title: 'Đang vận chuyển', desc: 'Đang luân chuyển qua các trung tâm phân loại bưu điện' },
  { status: 'out_for_delivery', stepNumber: 6, title: 'Đang giao đến khách hàng', desc: 'Bưu tá đang trên đường giao tận tay quý khách' },
  { status: 'delivered', stepNumber: 7, title: 'Giao hàng thành công', desc: 'Kiện hàng đã giao thành công và khách đã nhận giày' },
];

function OrdersContent() {
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const initialCode = searchParams.get('code') || '';

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(initialCode);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  // Review Modal State
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [reviewProduct, setReviewProduct] = useState<{ id: string; name: string; image: string; size: number; colorway?: string } | null>(null);
  const [reviewOrder, setReviewOrder] = useState<Order | null>(null);
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [reviewImages, setReviewImages] = useState<string[]>([]);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState<string | null>(null);
  const [existingReviews, setExistingReviews] = useState<Review[]>([]);

  // Cancellation Modal State
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [orderToCancel, setOrderToCancel] = useState<Order | null>(null);
  const [cancelReason, setCancelReason] = useState<string>('Đổi ý, không muốn mua nữa');
  const [cancelNote, setCancelNote] = useState<string>('');
  const [isCancelling, setIsCancelling] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);
  const [cancelSuccessMsg, setCancelSuccessMsg] = useState<string | null>(null);

  const CANCEL_REASONS = [
    'Đổi ý, không muốn mua nữa',
    'Muốn thay đổi kích cỡ (size) hoặc màu sắc',
    'Muốn đổi sang mẫu giày Nike khác',
    'Tìm thấy giá tốt hơn ở nơi khác',
    'Điền sai thông tin người nhận hoặc địa chỉ giao hàng',
    'Thời gian nhận hàng không kịp lịch thi đấu',
    'Lý do khác (ghi rõ bên dưới)',
  ];

  const isCancellable = (order?: Order | null) => {
    if (!order) return false;
    return ['placed', 'confirmed', 'preparing'].includes(order.status);
  };

  const handleOpenCancelModal = (order: Order) => {
    setOrderToCancel(order);
    setCancelReason('Đổi ý, không muốn mua nữa');
    setCancelNote('');
    setCancelError(null);
    setCancelSuccessMsg(null);
    setCancelModalOpen(true);
  };

  const handleConfirmCancel = async () => {
    if (!orderToCancel) return;
    setIsCancelling(true);
    setCancelError(null);
    try {
      const fullReason = cancelNote.trim()
        ? `${cancelReason} - Ghi chú: ${cancelNote.trim()}`
        : cancelReason;

      const updated = await cancelOrder(orderToCancel.id, fullReason);
      if (updated) {
        setOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)));
        if (selectedOrder?.id === updated.id) {
          setSelectedOrder(updated);
        }
        setCancelSuccessMsg('Hủy đơn hàng thành công!');
        setTimeout(() => {
          setCancelModalOpen(false);
          setOrderToCancel(null);
          setCancelSuccessMsg(null);
        }, 1200);
      } else {
        setCancelError('Không tìm thấy đơn hàng hoặc đơn hàng đã thay đổi.');
      }
    } catch (err: any) {
      setCancelError(err?.message || 'Có lỗi xảy ra khi hủy đơn hàng.');
    } finally {
      setIsCancelling(false);
    }
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const [allOrders, allRevs] = await Promise.all([getOrders(), getAllReviews()]);
      setExistingReviews(allRevs);

      // If phone/email logged in, prioritize user orders, else show all
      let filteredOrders = allOrders;
      if (user?.id) {
        const userOrds = await getUserOrders(user.id);
        if (userOrds.length > 0) filteredOrders = userOrds;
      }
      setOrders(filteredOrders);

      // If initial code present, pre-select that order
      if (initialCode) {
        const match = allOrders.find(
          (o) => o.code.toUpperCase() === initialCode.toUpperCase() || o.id === initialCode
        );
        if (match) setSelectedOrder(match);
      } else if (filteredOrders.length > 0) {
        setSelectedOrder(filteredOrders[0]);
      }
    } catch (err) {
      console.error('Lỗi khi tải đơn hàng:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user]);

  // Filter display orders
  const displayOrders = orders.filter((o) => {
    const matchSearch =
      searchQuery.trim() === '' ||
      o.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.phone.includes(searchQuery.trim()) ||
      o.customer_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.items.some((i) => i.name.toLowerCase().includes(searchQuery.toLowerCase()));

    if (!matchSearch) return false;

    if (statusFilter === 'all') return true;
    if (statusFilter === 'pending_payment') return o.payment_status === 'pending';
    if (statusFilter === 'shipping') return ['dispatched', 'in_transit', 'out_for_delivery'].includes(o.status);
    if (statusFilter === 'delivered') return o.status === 'delivered';
    if (statusFilter === 'cancelled') return o.status === 'cancelled';
    return o.status === statusFilter;
  });

  // Calculate current active step index for progress tracker
  const getStepIndex = (status: OrderStatus) => {
    const idx = SEVEN_STEPS.findIndex((s) => s.status === status);
    return idx === -1 ? 0 : idx;
  };

  // Open Review modal for product
  const handleOpenReview = (order: Order, item: { product_id: string; name: string; image: string; size: number; colorway?: string }) => {
    setReviewOrder(order);
    setReviewProduct({
      id: item.product_id,
      name: item.name,
      image: item.image,
      size: item.size,
      colorway: item.colorway
    });

    // Check if existing review
    const existing = existingReviews.find(
      (r) => r.product_id === item.product_id && (r.order_id === order.id || r.order_code === order.code)
    );

    if (existing) {
      setRating(existing.rating);
      setComment(existing.comment);
      setReviewImages(existing.images || []);
    } else {
      setRating(5);
      setComment('');
      setReviewImages([item.image || '/images/products/boot_clean_1_1.jpg']);
    }

    setReviewModalOpen(true);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setReviewImages((prev) => [...prev, reader.result as string]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewProduct || !reviewOrder) return;

    setIsSubmittingReview(true);
    try {
      const existing = existingReviews.find(
        (r) => r.product_id === reviewProduct.id && (r.order_id === reviewOrder.id || r.order_code === reviewOrder.code)
      );

      await saveReview({
        id: existing?.id,
        product_id: reviewProduct.id,
        product_name: reviewProduct.name,
        product_image: reviewProduct.image,
        order_id: reviewOrder.id,
        order_code: reviewOrder.code,
        user_id: user?.id || reviewOrder.phone,
        user_name: reviewOrder.customer_name,
        user_email: user?.email,
        rating,
        comment: comment.trim(),
        images: reviewImages,
        size_purchased: reviewProduct.size,
        colorway_purchased: reviewProduct.colorway,
        is_verified_buyer: true,
        is_approved: true,
      });

      setReviewSuccess('Đánh giá của bạn đã được ghi nhận thành công với huy hiệu ĐÃ MUA HÀNG!');
      const updatedRevs = await getAllReviews();
      setExistingReviews(updatedRevs);

      setTimeout(() => {
        setReviewModalOpen(false);
        setReviewSuccess(null);
      }, 1500);
    } catch (err) {
      console.error('Lỗi khi gửi đánh giá:', err);
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const getStatusBadge = (order: Order) => {
    if (order.status === 'cancelled') {
      return (
        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
          <XCircle className="w-3.5 h-3.5" /> Đã hủy đơn
        </span>
      );
    }
    if (order.status === 'delivered') {
      return (
        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
          <CheckCircle2 className="w-3.5 h-3.5" /> Giao hàng thành công
        </span>
      );
    }
    if (['dispatched', 'in_transit', 'out_for_delivery'].includes(order.status)) {
      return (
        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-purple-50 text-purple-700 border border-purple-200">
          <Truck className="w-3.5 h-3.5" /> Đang vận chuyển
        </span>
      );
    }
    if (order.status === 'preparing') {
      return (
        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">
          <Package className="w-3.5 h-3.5" /> Đang chuẩn bị hàng
        </span>
      );
    }
    if (order.status === 'confirmed') {
      return (
        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-sky-50 text-sky-700 border border-sky-200">
          <CheckCircle2 className="w-3.5 h-3.5" /> Đã xác nhận đơn
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
        <Clock className="w-3.5 h-3.5" /> Chờ xử lý ({order.payment_method === 'BANKING' ? 'Chờ đối soát CK' : 'Chờ gọi xác nhận'})
      </span>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 bg-white">
      {/* Page Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-gray-100 mb-8">
        <div>
          <div className="flex items-center gap-2 text-xs text-gray-500 mb-1">
            <Link href="/" className="hover:text-black">Trang chủ</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-gray-900 font-medium">Đơn hàng của tôi</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-gray-950 uppercase tracking-tight">
            Theo Dõi Đơn Hàng & Lộ Trình Giao Nhận
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Tra cứu tiến trình 7 bước giao nhận thực tế, trạng thái thanh toán và đánh giá giày bóng đá đã nhận
          </p>
        </div>

        <Link
          href="/products"
          className="px-5 py-2.5 rounded-2xl bg-black hover:bg-pink-600 text-white font-bold text-xs uppercase tracking-wider transition shadow-sm inline-flex items-center gap-2 w-fit"
        >
          <span>Mua thêm giày</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Search and Filters Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between mb-8">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Tìm theo Mã đơn (NF26-...), SĐT hoặc tên giày..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-gray-50 border border-gray-200 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-gray-900 focus:outline-none focus:border-pink-500"
          />
        </div>

        <div className="flex flex-wrap gap-1.5 text-xs">
          {[
            { id: 'all', label: 'Tất cả' },
            { id: 'pending_payment', label: 'Chờ thanh toán' },
            { id: 'preparing', label: 'Đang đóng gói' },
            { id: 'shipping', label: 'Đang vận chuyển' },
            { id: 'delivered', label: 'Đã nhận giày' },
            { id: 'cancelled', label: 'Đã hủy' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1.5 rounded-xl font-bold transition cursor-pointer text-xs ${
                statusFilter === tab.id
                  ? 'bg-black text-white shadow-xs'
                  : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Grid: Orders List on Left (4 cols), Selected Order 7-Step Tracker on Right (8 cols) */}
      {loading ? (
        <div className="py-20 text-center space-y-3">
          <div className="w-10 h-10 border-4 border-pink-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-gray-500 font-medium">Đang đồng bộ dữ liệu giao hàng từ hệ thống...</p>
        </div>
      ) : displayOrders.length === 0 ? (
        <div className="bg-gradient-to-b from-pink-50/40 to-white border border-pink-100 rounded-3xl p-12 text-center max-w-lg mx-auto space-y-4">
          <div className="w-16 h-16 rounded-full bg-pink-100 text-pink-600 flex items-center justify-center mx-auto">
            <Package className="w-8 h-8" />
          </div>
          <h3 className="text-base font-black text-gray-900 uppercase">Không tìm thấy đơn hàng nào</h3>
          <p className="text-xs text-gray-500 leading-relaxed">
            Bạn chưa có đơn hàng nào khớp với điều kiện tìm kiếm. Hãy chọn cho mình một đôi giày bóng đá Nike ưng ý nhé!
          </p>
          <Link
            href="/products"
            className="inline-block px-6 py-3 bg-black hover:bg-pink-600 text-white rounded-xl text-xs font-black uppercase tracking-wider transition shadow-sm"
          >
            Khám phá giày Nike ngay
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Orders List (5 cols) */}
          <div className="lg:col-span-5 space-y-3 max-h-[850px] overflow-y-auto pr-1">
            <div className="text-xs text-gray-500 font-semibold px-1">
              Hiển thị {displayOrders.length} đơn hàng:
            </div>

            {displayOrders.map((ord) => {
              const isSelected = selectedOrder?.id === ord.id;
              return (
                <div
                  key={ord.id}
                  onClick={() => setSelectedOrder(ord)}
                  className={`p-4 rounded-2xl border transition cursor-pointer text-left ${
                    isSelected
                      ? 'bg-pink-50/40 border-pink-500 ring-2 ring-pink-200 shadow-sm'
                      : 'bg-white border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-gray-100">
                    <span className="font-mono font-bold text-gray-900 text-xs">
                      #{ord.code}
                    </span>
                    {getStatusBadge(ord)}
                  </div>

                  <div className="pt-2.5 flex items-center gap-3">
                    <div className="relative w-12 h-12 rounded-xl bg-gradient-to-b from-[#FFF5F8] to-[#FCE7F3]/80 border border-pink-100 overflow-hidden shrink-0 flex items-center justify-center">
                      <Image
                        src={ord.items[0]?.image || '/images/products/boot_clean_1_1.jpg'}
                        alt={ord.items[0]?.name || 'Giày'}
                        fill
                        className="object-contain p-1"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-bold text-gray-900 truncate">
                        {ord.items[0]?.name}
                      </h4>
                      <p className="text-[11px] text-gray-500">
                        {ord.items.length > 1
                          ? `và ${ord.items.length - 1} sản phẩm khác`
                          : `Size ${ord.items[0]?.size} • ${ord.items[0]?.colorway || 'Original'}`}
                      </p>
                      <div className="flex items-center justify-between mt-1">
                        <span className="font-extrabold text-pink-600 text-xs font-mono">
                          {formatPrice(ord.total_amount)}
                        </span>
                        <span className="text-[10px] text-gray-400">
                          {formatDate(ord.created_at)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Column: Detailed 7-Step Delivery Progress Tracker (7 cols) */}
          <div className="lg:col-span-7">
            {selectedOrder ? (
              <div className="bg-white border border-gray-200 rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm sticky top-28">
                {/* Header with Code and Status */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-gray-100">
                  <div>
                    <span className="text-[10px] font-bold text-pink-600 uppercase tracking-widest block">
                      CHI TIẾT LỘ TRÌNH ĐƠN HÀNG
                    </span>
                    <h2 className="text-xl font-black text-gray-950 font-mono mt-0.5">
                      #{selectedOrder.code}
                    </h2>
                    <p className="text-xs text-gray-500">
                      Ngày đặt hàng: {formatDate(selectedOrder.created_at)}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {getStatusBadge(selectedOrder)}
                    {isCancellable(selectedOrder) && (
                      <button
                        type="button"
                        onClick={() => handleOpenCancelModal(selectedOrder)}
                        className="px-3.5 py-1.5 rounded-xl border border-rose-300 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs transition cursor-pointer flex items-center gap-1.5 shadow-2xs"
                      >
                        <XCircle className="w-3.5 h-3.5 text-rose-600" />
                        <span>Hủy đơn</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Cancelled Alert Banner if status === 'cancelled' */}
                {selectedOrder.status === 'cancelled' && (
                  <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 space-y-1.5">
                    <div className="flex items-center gap-2 font-black text-xs uppercase text-rose-700">
                      <XCircle className="w-4 h-4 text-rose-600" />
                      <span>ĐƠN HÀNG ĐÃ ĐƯỢC HỦY</span>
                    </div>
                    <p className="text-xs text-rose-700 leading-relaxed">
                      {selectedOrder.status_history.find((h) => h.status === 'cancelled')?.description ||
                        'Đơn hàng này đã được hủy thành công theo yêu cầu của quý khách.'}
                    </p>
                    {selectedOrder.payment_method === 'BANKING' && (
                      <p className="text-[11px] text-rose-600 pt-1 border-t border-rose-200">
                        * Đối với đơn hàng chuyển khoản VietQR, tiền sẽ được hoàn trả về tài khoản gốc của bạn trong vòng 24 giờ. Cửa hàng sẽ chủ động liên hệ hỗ trợ.
                      </p>
                    )}
                  </div>
                )}

                {/* 7-STEP PROGRESS TRACKER BAR */}
                <div className="p-4 sm:p-6 bg-gradient-to-b from-pink-50/30 via-white to-pink-50/20 rounded-2xl border border-pink-100 space-y-4">
                  <div className="flex items-center justify-between text-xs font-bold text-gray-900 pb-2 border-b border-pink-100">
                    <span className="flex items-center gap-2">
                      <Truck className="w-4 h-4 text-pink-600" />
                      <span>Lộ trình giao nhận 7 bước:</span>
                    </span>
                    <span className="text-pink-600 text-[11px] font-semibold">
                      Bước {getStepIndex(selectedOrder.status) + 1}/7: {SEVEN_STEPS[getStepIndex(selectedOrder.status)]?.title}
                    </span>
                  </div>

                  {/* Horizontal visual stepper on desktop */}
                  <div className="hidden sm:grid grid-cols-7 gap-1 pt-2">
                    {SEVEN_STEPS.map((step, idx) => {
                      const currentIdx = getStepIndex(selectedOrder.status);
                      const isCompleted = idx <= currentIdx && selectedOrder.status !== 'cancelled';
                      const isCurrent = idx === currentIdx && selectedOrder.status !== 'cancelled';

                      return (
                        <div key={step.status} className="flex flex-col items-center text-center">
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs transition duration-300 ${
                              isCurrent
                                ? 'bg-pink-600 text-white ring-4 ring-pink-200 animate-pulse font-black'
                                : isCompleted
                                ? 'bg-emerald-600 text-white shadow-2xs'
                                : 'bg-gray-100 text-gray-400 border border-gray-200'
                            }`}
                          >
                            {isCompleted && !isCurrent ? <Check className="w-4 h-4" /> : step.stepNumber}
                          </div>
                          <span className={`text-[10px] mt-1.5 leading-tight font-bold line-clamp-2 ${isCurrent ? 'text-pink-600' : isCompleted ? 'text-gray-900' : 'text-gray-400'}`}>
                            {step.title}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Vertical Timeline with Timestamps & Locations */}
                  <div className="pt-4 border-t border-pink-100 space-y-4">
                    <div className="text-[11px] font-bold text-gray-700 uppercase tracking-wider">
                      Nhật ký vận chuyển chi tiết:
                    </div>
                    <div className="space-y-3 relative pl-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-pink-200">
                      {selectedOrder.status_history.map((hist, i) => (
                        <div key={i} className="relative text-xs space-y-0.5">
                          <span className="absolute -left-6 top-1 w-2.5 h-2.5 rounded-full bg-pink-500 ring-2 ring-white" />
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="font-bold text-gray-900">{hist.title}</span>
                            <span className="text-[10px] text-gray-400 font-mono shrink-0">
                              {formatDate(hist.updated_at)}
                            </span>
                          </div>
                          <p className="text-gray-600 text-[11px]">{hist.description}</p>
                          {hist.location && (
                            <p className="text-gray-400 text-[10px] flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-pink-500" />
                              <span>{hist.location}</span>
                            </p>
                          )}
                        </div>
                      ))}
                    </div>

                    <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 text-[11px] text-gray-500 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Truck className="w-4 h-4 text-gray-400" />
                        <span>ĐVVC: <strong className="text-gray-800">{selectedOrder.carrier_name || 'Giao Hàng Nhanh (GHN Express)'}</strong></span>
                      </div>
                      <div className="font-mono text-gray-700 font-bold">
                        Mã vận đơn: {selectedOrder.tracking_code || 'GHN-CHO-CAP'}
                      </div>
                    </div>
                    <p className="text-[10px] text-gray-400 italic text-center">
                      * Dữ liệu vận chuyển được đồng bộ trực tiếp từ hệ thống quản trị kho NIKE FOOTBALL STORE.
                    </p>
                  </div>
                </div>

                {/* Delivery & Payment Info Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200 space-y-1.5">
                    <span className="font-bold text-gray-900 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-pink-600" /> Địa chỉ người nhận
                    </span>
                    <p className="font-bold text-gray-900">{selectedOrder.customer_name}</p>
                    <p className="text-gray-600 font-mono">{selectedOrder.phone}</p>
                    <p className="text-gray-700 leading-relaxed">{selectedOrder.address}</p>
                    {selectedOrder.note && (
                      <p className="text-amber-700 italic pt-1 border-t border-gray-200">
                        Ghi chú: {selectedOrder.note}
                      </p>
                    )}
                  </div>

                  <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200 space-y-1.5">
                    <span className="font-bold text-gray-900 flex items-center gap-1.5">
                      <CreditCard className="w-3.5 h-3.5 text-pink-600" /> Phương thức & Thanh toán
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-gray-600">Hình thức:</span>
                      <strong className="text-gray-900">
                        {selectedOrder.payment_method === 'COD' ? 'Tiền mặt (COD khi nhận)' : 'Chuyển khoản (VietQR)'}
                      </strong>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-gray-600">Trạng thái tiền:</span>
                      {selectedOrder.payment_status === 'paid' ? (
                        <span className="text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 text-[10px]">
                          ✓ ĐÃ THANH TOÁN
                        </span>
                      ) : selectedOrder.payment_status === 'failed' ? (
                        <span className="text-rose-700 font-bold bg-rose-50 px-2 py-0.5 rounded border border-rose-200 text-[10px]">
                          ✗ THẤT BÀI / ĐÃ HỦY
                        </span>
                      ) : (
                        <span className="text-amber-700 font-bold bg-amber-50 px-2 py-0.5 rounded border border-amber-200 text-[10px]">
                          ⏳ CHỜ THANH TOÁN
                        </span>
                      )}
                    </div>
                    {selectedOrder.payment_note && (
                      <p className="text-gray-500 text-[11px] italic pt-1 border-t border-gray-200">
                        {selectedOrder.payment_note}
                      </p>
                    )}
                  </div>
                </div>

                {/* Ordered Items List with Review Action */}
                <div className="space-y-3 pt-2">
                  <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider">
                    Sản phẩm trong đơn hàng:
                  </h3>
                  <div className="space-y-2.5">
                    {selectedOrder.items.map((item, idx) => {
                      const hasReviewed = existingReviews.some(
                        (r) => r.product_id === item.product_id && (r.order_id === selectedOrder.id || r.order_code === selectedOrder.code)
                      );

                      return (
                        <div
                          key={idx}
                          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-2xl bg-white border border-gray-200 hover:border-pink-200 transition"
                        >
                          <div className="flex items-center gap-3">
                            <div className="relative w-14 h-14 rounded-xl bg-gradient-to-b from-[#FFF5F8] to-[#FCE7F3]/80 border border-pink-100 overflow-hidden shrink-0 flex items-center justify-center">
                              <Image
                                src={item.image || '/images/products/boot_clean_1_1.jpg'}
                                alt={item.name}
                                fill
                                className="object-contain p-1"
                              />
                            </div>
                            <div>
                              <h4 className="text-xs font-bold text-gray-900">{item.name}</h4>
                              <div className="flex items-center gap-2 text-[11px] text-gray-500 mt-0.5">
                                <span className="bg-gray-100 px-2 py-0.5 rounded font-bold">
                                  Size {item.size}
                                </span>
                                {item.colorway && (
                                  <span className="text-pink-600 font-medium">
                                    {item.colorway}
                                  </span>
                                )}
                                <span>• SL: {item.quantity}</span>
                              </div>
                              <span className="text-xs font-black text-pink-600 font-mono mt-1 block">
                                {formatPrice(item.price * item.quantity)}
                              </span>
                            </div>
                          </div>

                          {/* Review Action Button (Only enabled when order is delivered!) */}
                          <div className="pt-2 sm:pt-0 border-t sm:border-t-0 border-gray-100 flex items-center justify-end">
                            {selectedOrder.status === 'delivered' ? (
                              <button
                                type="button"
                                onClick={() => handleOpenReview(selectedOrder, item)}
                                className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition flex items-center gap-1.5 cursor-pointer shadow-2xs ${
                                  hasReviewed
                                    ? 'bg-pink-50 text-pink-700 hover:bg-pink-100 border border-pink-200'
                                    : 'bg-gradient-to-r from-pink-500 to-rose-600 hover:opacity-95 text-white'
                                }`}
                              >
                                <Star className="w-3.5 h-3.5 fill-current" />
                                <span>{hasReviewed ? 'Sửa đánh giá' : 'Đánh giá giày'}</span>
                              </button>
                            ) : (
                              <span className="text-[11px] text-gray-400 italic">
                                Nhận giày thành công để đánh giá
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Total Summary & Cancellation Actions */}
                <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <span className="text-xs font-black text-gray-900 uppercase block">Tổng Thanh Toán Đơn Hàng:</span>
                    <span className="text-[11px] text-gray-500">Bao gồm đinh giày chuẩn hãng, hộp 2 lớp & miễn phí ship</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-lg font-black text-pink-600 font-sans">
                      {formatPrice(selectedOrder.total_amount)}
                    </span>
                    {isCancellable(selectedOrder) && (
                      <button
                        type="button"
                        onClick={() => handleOpenCancelModal(selectedOrder)}
                        className="px-4 py-2 rounded-xl border border-rose-200 bg-white hover:bg-rose-50 text-rose-600 font-bold text-xs transition cursor-pointer flex items-center gap-1.5 shadow-2xs"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Hủy đơn</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-12 text-center bg-gray-50 rounded-3xl border border-gray-200 text-gray-400 text-xs">
                Chọn một đơn hàng bên trái để xem lộ trình giao nhận chi tiết.
              </div>
            )}
          </div>
        </div>
      )}

      {/* REVIEW MODAL POPUP */}
      {reviewModalOpen && reviewProduct && reviewOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-5 border border-gray-200 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setReviewModalOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-full text-gray-400 hover:text-black hover:bg-gray-100 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-pink-600">
                ĐÁNH GIÁ SẢN PHẨM ĐÃ MUA
              </span>
              <h3 className="text-base font-black text-gray-900 mt-0.5">
                {reviewProduct.name}
              </h3>
              <p className="text-xs text-gray-500 font-mono">
                Đơn hàng #{reviewOrder.code} • Size {reviewProduct.size}
              </p>
            </div>

            {reviewSuccess ? (
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-700 text-xs text-center space-y-2">
                <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                <p className="font-bold">{reviewSuccess}</p>
              </div>
            ) : (
              <form onSubmit={handleSubmitReview} className="space-y-4 text-xs">
                {/* Verified Buyer Badge notice */}
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-2 text-emerald-800 font-semibold">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>Xác minh đơn hàng hợp lệ: Bạn sẽ có nhãn &ldquo;Đã mua hàng&rdquo;</span>
                </div>

                {/* Rating Stars */}
                <div className="text-center p-3 bg-gray-50 rounded-2xl border border-gray-100 space-y-1">
                  <span className="font-bold text-gray-700 text-[11px] uppercase tracking-wider block">
                    Đánh giá số sao (1 đến 5 sao):
                  </span>
                  <div className="flex items-center justify-center gap-2 py-1">
                    {[1, 2, 3, 4, 5].map((st) => (
                      <button
                        key={st}
                        type="button"
                        onMouseEnter={() => setHoverRating(st)}
                        onMouseLeave={() => setHoverRating(0)}
                        onClick={() => setRating(st)}
                        className="p-1 transition transform hover:scale-125 cursor-pointer"
                      >
                        <Star
                          className={`w-7 h-7 ${
                            st <= (hoverRating || rating)
                              ? 'text-amber-400 fill-amber-400'
                              : 'text-gray-300'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                  <span className="text-pink-600 font-bold block text-xs">
                    {rating === 5 ? 'Cực kỳ hài lòng (5/5)' : rating === 4 ? 'Hài lòng (4/5)' : rating === 3 ? 'Bình thường (3/5)' : 'Chưa hài lòng'}
                  </span>
                </div>

                {/* Comment */}
                <div>
                  <label className="block font-bold text-gray-700 mb-1">
                    Cảm nhận thực tế khi mang và thi đấu:
                  </label>
                  <textarea
                    rows={4}
                    required
                    placeholder="Chia sẻ về độ êm, form ôm chân, độ bám sân của đinh dăm cao su hoặc đinh FG..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-gray-900 focus:outline-none focus:border-pink-500 text-xs"
                  />
                </div>

                {/* Photo upload */}
                <div className="space-y-2">
                  <label className="block font-bold text-gray-700">
                    Ảnh chụp thực tế sản phẩm (đập hộp / trên sân):
                  </label>
                  <div className="flex flex-wrap gap-2 items-center">
                    {reviewImages.map((img, i) => (
                      <div key={i} className="relative w-16 h-16 rounded-xl border border-pink-200 overflow-hidden shrink-0">
                        <Image src={img} alt="Ảnh review" fill className="object-cover" />
                        <button
                          type="button"
                          onClick={() => setReviewImages(reviewImages.filter((_, idx) => idx !== i))}
                          className="absolute top-1 right-1 w-4 h-4 rounded-full bg-black/70 text-white flex items-center justify-center text-[10px]"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                    <label className="w-16 h-16 rounded-xl border-2 border-dashed border-gray-300 hover:border-pink-500 flex flex-col items-center justify-center text-gray-400 hover:text-pink-600 transition cursor-pointer shrink-0">
                      <Camera className="w-5 h-5 mb-0.5" />
                      <span className="text-[9px] font-bold">Thêm ảnh</span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmittingReview}
                  className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-pink-500 to-rose-600 hover:opacity-95 text-white font-black text-xs uppercase tracking-wider transition shadow-sm disabled:opacity-50 cursor-pointer"
                >
                  {isSubmittingReview ? 'Đang gửi đánh giá...' : 'Hoàn Tất Đánh Giá'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* CANCEL ORDER MODAL POPUP */}
      {cancelModalOpen && orderToCancel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-5 border border-gray-200 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => {
                if (!isCancelling) {
                  setCancelModalOpen(false);
                  setOrderToCancel(null);
                }
              }}
              disabled={isCancelling}
              className="absolute top-5 right-5 p-2 rounded-full text-gray-400 hover:text-black hover:bg-gray-100 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-rose-600">
                XÁC NHẬN HỦY ĐƠN HÀNG
              </span>
              <h3 className="text-lg font-black text-gray-900 mt-0.5">
                Đơn hàng #{orderToCancel.code}
              </h3>
              <p className="text-xs text-gray-500">
                Tổng thanh toán: <strong className="text-pink-600 font-mono">{formatPrice(orderToCancel.total_amount)}</strong> • {orderToCancel.items.length} sản phẩm
              </p>
            </div>

            {cancelSuccessMsg ? (
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-700 text-xs text-center space-y-2">
                <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                <p className="font-bold text-sm">{cancelSuccessMsg}</p>
                <p className="text-[11px] text-emerald-600">Đơn hàng đã được chuyển sang trạng thái ĐÃ HỦY.</p>
              </div>
            ) : (
              <div className="space-y-4 text-xs">
                {/* Warning Reassurance */}
                <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 space-y-1">
                  <div className="flex items-center gap-1.5 font-bold">
                    <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>Lưu ý khi hủy đơn hàng:</span>
                  </div>
                  <p className="text-[11px] text-amber-800 leading-relaxed">
                    Sau khi bấm xác nhận, đơn hàng sẽ dừng xử lý ngay lập tức. Nếu bạn đã chuyển khoản trước, bộ phận CSKH sẽ chủ động liên hệ hoàn trả 100% tiền trong vòng 24 giờ.
                  </p>
                </div>

                {/* Reasons List */}
                <div className="space-y-2">
                  <label className="block font-bold text-gray-700 text-xs">
                    Vui lòng chọn lý do hủy đơn:
                  </label>
                  <div className="space-y-1.5">
                    {CANCEL_REASONS.map((reason) => (
                      <label
                        key={reason}
                        onClick={() => setCancelReason(reason)}
                        className={`flex items-center gap-2.5 p-3 rounded-xl border text-xs cursor-pointer transition ${
                          cancelReason === reason
                            ? 'bg-rose-50/60 border-rose-300 text-rose-950 font-bold'
                            : 'bg-gray-50/70 border-gray-200 text-gray-700 hover:bg-gray-100'
                        }`}
                      >
                        <input
                          type="radio"
                          name="cancelReason"
                          checked={cancelReason === reason}
                          onChange={() => setCancelReason(reason)}
                          className="accent-rose-600 cursor-pointer"
                        />
                        <span>{reason}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Additional notes */}
                <div>
                  <label className="block font-bold text-gray-700 mb-1 text-xs">
                    Ghi chú chi tiết thêm (tùy chọn):
                  </label>
                  <textarea
                    rows={2}
                    placeholder="VD: Muốn đổi sang mẫu Vapor 16 Pro TF size 42..."
                    value={cancelNote}
                    onChange={(e) => setCancelNote(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl p-2.5 text-gray-900 focus:outline-none focus:border-rose-400 text-xs"
                  />
                </div>

                {cancelError && (
                  <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs">
                    {cancelError}
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setCancelModalOpen(false);
                      setOrderToCancel(null);
                    }}
                    disabled={isCancelling}
                    className="flex-1 py-3 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-xs uppercase tracking-wider transition cursor-pointer"
                  >
                    Giữ lại đơn hàng
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmCancel}
                    disabled={isCancelling}
                    className="flex-1 py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs uppercase tracking-wider transition shadow-sm disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
                  >
                    {isCancelling ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>Đang hủy...</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4" />
                        <span>Xác nhận Hủy Đơn</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function OrdersPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-xs text-gray-400">Đang tải trang đơn hàng...</div>}>
      <OrdersContent />
    </Suspense>
  );
}
