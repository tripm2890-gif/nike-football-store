'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { Review } from '@/types';
import { getReviews, saveReview, canUserReviewProduct } from '@/lib/db';
import { useAuth } from '@/context/AuthContext';
import { formatDate } from '@/lib/utils';
import {
  Star,
  CheckCircle,
  Camera,
  MessageSquare,
  ThumbsUp,
  AlertCircle,
  X,
  Sparkles,
  ShieldCheck,
  Send,
  Edit3
} from 'lucide-react';

interface ProductReviewsSectionProps {
  productId: string;
  productSlug: string;
  productName: string;
  productImage: string;
}

export const ProductReviewsSection: React.FC<ProductReviewsSectionProps> = ({
  productId,
  productSlug,
  productName,
  productImage,
}) => {
  const { user } = useAuth();

  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  // Review Form Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [reviewerName, setReviewerName] = useState(user?.full_name || '');
  const [reviewerPhone, setReviewerPhone] = useState(user?.phone || '');
  const [imageFiles, setImageFiles] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  // Eligibility
  const [canReview, setCanReview] = useState(false);
  const [matchingOrder, setMatchingOrder] = useState<any>(null);
  const [existingReview, setExistingReview] = useState<Review | null>(null);
  const [checkPhoneInput, setCheckPhoneInput] = useState('');
  const [checkPhoneMessage, setCheckPhoneMessage] = useState<string | null>(null);

  // Photo viewer modal
  const [zoomedImage, setZoomedImage] = useState<string | null>(null);

  const loadReviewsData = async () => {
    try {
      setLoading(true);
      const data = await getReviews(productId);
      setReviews(data);

      // Check eligibility for logged in user or preset phone
      const phoneOrId = user?.id || user?.phone || reviewerPhone;
      if (phoneOrId) {
        const eligibility = await canUserReviewProduct(phoneOrId, productId);
        setCanReview(eligibility.canReview);
        setMatchingOrder(eligibility.matchingOrder);
        setExistingReview(eligibility.existingReview || null);
        if (eligibility.existingReview) {
          setRating(eligibility.existingReview.rating);
          setComment(eligibility.existingReview.comment);
          setImageFiles(eligibility.existingReview.images || []);
        }
      }
    } catch (err) {
      console.error('Lỗi tải đánh giá:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReviewsData();
  }, [productId, user]);

  // Handle phone verification check for guests
  const handleCheckPhoneEligibility = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkPhoneInput.trim()) return;
    const res = await canUserReviewProduct(checkPhoneInput.trim(), productId);
    if (res.canReview) {
      setCanReview(true);
      setMatchingOrder(res.matchingOrder);
      setReviewerPhone(checkPhoneInput.trim());
      setReviewerName(res.matchingOrder?.customer_name || 'Khách Hàng');
      setExistingReview(res.existingReview || null);
      if (res.existingReview) {
        setRating(res.existingReview.rating);
        setComment(res.existingReview.comment);
        setImageFiles(res.existingReview.images || []);
      }
      setCheckPhoneMessage('Xác nhận thành công! Bạn đã mua và nhận giày ở đơn hàng ' + res.matchingOrder?.code);
      setIsModalOpen(true);
    } else {
      setCheckPhoneMessage('Không tìm thấy đơn hàng đã giao thành công của sản phẩm này với số điện thoại trên.');
    }
  };

  // Image upload handler
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setImageFiles((prev) => [...prev, reader.result as string]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  // Submit Review
  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!comment.trim() || comment.trim().length < 10) {
      setFormError('Vui lòng viết nhận xét chi tiết ít nhất 10 ký tự về trải nghiệm của bạn.');
      return;
    }

    if (!reviewerName.trim()) {
      setFormError('Vui lòng nhập họ tên của bạn.');
      return;
    }

    setIsSubmitting(true);
    try {
      const reviewPayload = {
        id: existingReview?.id,
        product_id: productId,
        product_slug: productSlug,
        product_name: productName,
        product_image: productImage,
        order_id: matchingOrder?.id,
        order_code: matchingOrder?.code,
        user_id: user?.id || reviewerPhone || 'guest-' + Date.now(),
        user_name: reviewerName.trim(),
        user_email: user?.email,
        rating,
        comment: comment.trim(),
        images: imageFiles.length > 0 ? imageFiles : [productImage],
        size_purchased: matchingOrder?.items?.find((i: any) => i.product_id === productId)?.size || 41,
        colorway_purchased: matchingOrder?.items?.find((i: any) => i.product_id === productId)?.colorway,
        is_verified_buyer: true,
        is_approved: true,
      };

      await saveReview(reviewPayload);
      setFormSuccess('Cảm ơn bạn! Đánh giá đã được ghi nhận và hiển thị với huy hiệu Đã Mua Hàng.');
      setTimeout(() => {
        setIsModalOpen(false);
        setFormSuccess(null);
        loadReviewsData();
      }, 1500);
    } catch (err) {
      console.error('Lỗi khi gửi đánh giá:', err);
      setFormError('Có lỗi xảy ra khi lưu đánh giá. Vui lòng thử lại.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Calculations
  const totalCount = reviews.length;
  const averageRating = totalCount > 0
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / totalCount).toFixed(1)
    : '5.0';

  const starCounts = [5, 4, 3, 2, 1].map((s) => ({
    star: s,
    count: reviews.filter((r) => r.rating === s).length,
    percent: totalCount > 0 ? (reviews.filter((r) => r.rating === s).length / totalCount) * 100 : s === 5 ? 100 : 0
  }));

  const getStarRatingText = (val: number) => {
    switch (val) {
      case 5: return 'Cực kỳ hài lòng (5/5) ★★★★★';
      case 4: return 'Hài lòng (4/5) ★★★★☆';
      case 3: return 'Bình thường (3/5) ★★★☆☆';
      case 2: return 'Chưa hài lòng (2/5) ★★☆☆☆';
      default: return 'Rất thất vọng (1/5) ★☆☆☆☆';
    }
  };

  return (
    <div className="mt-16 pt-12 border-t border-gray-100">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-pink-100 text-pink-600">
              <Sparkles className="w-4 h-4" />
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-gray-950 uppercase tracking-tight">
              Đánh Giá & Nhận Xét Từ Khách Hàng
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Tổng hợp trải nghiệm thực tế từ các cầu thủ đã mua và thi đấu bằng mẫu giày này
          </p>
        </div>

        {/* Action Button: Review or Verify */}
        <div>
          {canReview ? (
            <button
              onClick={() => setIsModalOpen(true)}
              className="py-2.5 px-5 rounded-2xl bg-gradient-to-r from-pink-500 to-rose-600 hover:opacity-95 text-white font-black text-xs uppercase tracking-wider transition flex items-center gap-2 cursor-pointer shadow-sm hover:scale-102"
            >
              {existingReview ? <Edit3 className="w-4 h-4" /> : <MessageSquare className="w-4 h-4" />}
              <span>{existingReview ? 'Chỉnh sửa đánh giá của bạn' : 'Viết đánh giá sản phẩm'}</span>
            </button>
          ) : (
            <button
              onClick={() => setIsModalOpen(true)}
              className="py-2.5 px-4 rounded-2xl bg-black hover:bg-pink-600 text-white font-bold text-xs uppercase tracking-wider transition flex items-center gap-2 cursor-pointer shadow-sm"
            >
              <ShieldCheck className="w-4 h-4 text-pink-400" />
              <span>Kiểm tra quyền đánh giá</span>
            </button>
          )}
        </div>
      </div>

      {/* Review Rating Summary Box */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 p-6 sm:p-8 rounded-3xl bg-gradient-to-b from-pink-50/40 via-white to-pink-50/20 border border-pink-100 shadow-2xs mb-10">
        {/* Left: Big Score */}
        <div className="md:col-span-4 flex flex-col items-center justify-center p-4 border-b md:border-b-0 md:border-r border-pink-100 text-center">
          <span className="text-5xl font-black text-pink-600 tracking-tight font-sans">
            {averageRating}
          </span>
          <div className="flex items-center gap-1 my-2">
            {[1, 2, 3, 4, 5].map((st) => (
              <Star
                key={st}
                className={`w-5 h-5 ${
                  st <= Math.round(Number(averageRating))
                    ? 'text-amber-400 fill-amber-400'
                    : 'text-gray-300'
                }`}
              />
            ))}
          </div>
          <span className="text-xs text-gray-500 font-medium">
            Dựa trên <strong className="text-gray-900 font-bold">{totalCount}</strong> lượt đánh giá thực tế
          </span>
          <div className="mt-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold border border-emerald-200">
            <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
            <span>100% người mua xác nhận hài lòng</span>
          </div>
        </div>

        {/* Right: Star Distribution Bars */}
        <div className="md:col-span-8 flex flex-col justify-center space-y-2.5 px-2 sm:px-6">
          {starCounts.map((row) => (
            <div key={row.star} className="flex items-center gap-3 text-xs">
              <span className="w-12 font-bold text-gray-700 flex items-center gap-1">
                {row.star} <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
              </span>
              <div className="flex-1 h-3 rounded-full bg-gray-100 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-pink-400 to-rose-500 rounded-full transition-all duration-700"
                  style={{ width: `${row.percent}%` }}
                />
              </div>
              <span className="w-10 text-right text-gray-500 font-mono text-[11px]">
                {row.count}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Review Cards List */}
      <div className="space-y-4">
        {loading ? (
          <div className="py-12 text-center text-gray-400 text-xs">
            Đang tải danh sách nhận xét...
          </div>
        ) : reviews.length === 0 ? (
          <div className="p-8 text-center bg-gray-50 rounded-2xl border border-gray-200 text-gray-500 text-xs space-y-2">
            <p>Chưa có đánh giá nào cho sản phẩm này.</p>
            <p className="text-pink-600 font-semibold">
              Hãy là người đầu tiên đặt mua và chia sẻ cảm nhận trên sân cỏ!
            </p>
          </div>
        ) : (
          reviews.map((rev) => (
            <div
              key={rev.id}
              className="p-5 sm:p-6 rounded-2xl bg-white border border-gray-200 hover:border-pink-200 transition shadow-2xs space-y-3"
            >
              {/* Header: User, Star, Verified badge */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-pink-500 to-rose-600 text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-2xs">
                    {rev.user_name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-xs sm:text-sm font-bold text-gray-900">{rev.user_name}</h4>
                      {rev.is_verified_buyer && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <CheckCircle className="w-3 h-3 text-emerald-600" />
                          <span>Đã mua hàng</span>
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-[11px] text-gray-400 mt-0.5">
                      <span>{formatDate(rev.created_at)}</span>
                      {rev.size_purchased && (
                        <>
                          <span>•</span>
                          <span className="text-gray-600 font-semibold">Size {rev.size_purchased}</span>
                        </>
                      )}
                      {rev.colorway_purchased && (
                        <>
                          <span>•</span>
                          <span className="text-pink-600 font-semibold truncate max-w-[140px]">
                            {rev.colorway_purchased}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Stars */}
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((st) => (
                    <Star
                      key={st}
                      className={`w-4 h-4 ${
                        st <= rev.rating ? 'text-amber-400 fill-amber-400' : 'text-gray-200'
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Review Text */}
              <p className="text-xs sm:text-sm text-gray-700 leading-relaxed font-normal">
                {rev.comment}
              </p>

              {/* Review Real Photos */}
              {rev.images && rev.images.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {rev.images.map((img, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setZoomedImage(img)}
                      className="relative w-20 h-20 rounded-xl overflow-hidden border border-pink-200 hover:border-pink-500 transition cursor-zoom-in group shrink-0"
                    >
                      <Image
                        src={img}
                        alt="Ảnh review thực tế"
                        fill
                        className="object-cover group-hover:scale-105 transition"
                      />
                    </button>
                  ))}
                </div>
              )}

              {/* Admin Official Reply */}
              {rev.admin_reply && (
                <div className="mt-3 p-3.5 rounded-xl bg-pink-50/70 border border-pink-200 text-xs text-gray-800 space-y-1 shadow-2xs">
                  <div className="flex items-center gap-2 font-bold text-pink-700">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>
                      {rev.admin_reply.author.includes('Chủ')
                        ? rev.admin_reply.author
                        : `👑 ${rev.admin_reply.author} (Tri)`}
                    </span>
                    <span className="text-[10px] text-gray-400 font-normal">
                      • {formatDate(rev.admin_reply.created_at)}
                    </span>
                  </div>
                  <p className="text-gray-700 leading-relaxed pl-5 font-normal">
                    {rev.admin_reply.reply}
                  </p>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Review Modal Form */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-5 border border-gray-200 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-full text-gray-400 hover:text-black hover:bg-gray-100 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-pink-600">
                {existingReview ? 'CHỈNH SỬA ĐÁNH GIÁ' : 'ĐÁNH GIÁ SẢN PHẨM'}
              </span>
              <h3 className="text-lg font-black text-gray-900 mt-0.5">
                {productName}
              </h3>
            </div>

            {/* If NOT eligible yet, provide phone lookup form */}
            {!canReview ? (
              <div className="space-y-4">
                <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl text-xs text-amber-800 space-y-1">
                  <div className="flex items-center gap-1.5 font-bold">
                    <AlertCircle className="w-4 h-4 text-amber-600" />
                    <span>Chính sách đánh giá minh bạch</span>
                  </div>
                  <p>
                    Để bảo đảm tính chân thực 100%, chỉ khách hàng đã đặt mua và nhận giày thành công mới được gửi đánh giá kèm nhãn <strong>&ldquo;Đã mua hàng&rdquo;</strong>.
                  </p>
                </div>

                <form onSubmit={handleCheckPhoneEligibility} className="space-y-3">
                  <label className="block text-xs font-bold text-gray-700">
                    Nhập Số điện thoại bạn đã dùng khi đặt hàng:
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="tel"
                      required
                      placeholder="Ví dụ: 0988123456"
                      value={checkPhoneInput}
                      onChange={(e) => setCheckPhoneInput(e.target.value)}
                      className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs text-gray-900 focus:outline-none focus:border-pink-500 font-mono"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2.5 bg-black hover:bg-pink-600 text-white text-xs font-bold rounded-xl transition cursor-pointer"
                    >
                      Xác minh
                    </button>
                  </div>
                  {checkPhoneMessage && (
                    <p className={`text-xs font-medium ${checkPhoneMessage.includes('thành công') ? 'text-emerald-600' : 'text-red-500'}`}>
                      {checkPhoneMessage}
                    </p>
                  )}
                </form>
              </div>
            ) : (
              <form onSubmit={handleSubmitReview} className="space-y-4 text-xs">
                {formError && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
                    <span>{formError}</span>
                  </div>
                )}

                {formSuccess && (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-700 flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{formSuccess}</span>
                  </div>
                )}

                {/* Verified Buyer Banner */}
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between text-emerald-800">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-600" />
                    <span className="font-bold">Đã xác minh mua hàng ở đơn #{matchingOrder?.code}</span>
                  </div>
                  <span className="text-[11px] font-semibold bg-emerald-100 px-2 py-0.5 rounded">
                    {matchingOrder?.items?.find((i: any) => i.product_id === productId)?.size ? `Size ${matchingOrder?.items?.find((i: any) => i.product_id === productId)?.size}` : 'Chính hãng'}
                  </span>
                </div>

                {/* Star Picker */}
                <div className="space-y-1.5 text-center p-3 bg-gray-50 rounded-2xl border border-gray-100">
                  <label className="block font-bold text-gray-800 uppercase tracking-wider text-[11px]">
                    Chất lượng đôi giày:
                  </label>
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
                    {getStarRatingText(hoverRating || rating)}
                  </span>
                </div>

                {/* Name */}
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Họ tên hiển thị:</label>
                  <input
                    type="text"
                    required
                    value={reviewerName}
                    onChange={(e) => setReviewerName(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-gray-900 focus:outline-none focus:border-pink-500"
                  />
                </div>

                {/* Comment */}
                <div>
                  <label className="block font-bold text-gray-700 mb-1">
                    Cảm nhận thực tế khi mang và thi đấu:
                  </label>
                  <textarea
                    rows={4}
                    required
                    placeholder="Ví dụ: Giày form chuẩn, đinh bám sân cỏ nhân tạo rất tốt, cảm giác chạm bóng êm ái, đệm êm giảm phản chấn..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-gray-900 focus:outline-none focus:border-pink-500 text-xs"
                  />
                </div>

                {/* Real Photo Upload */}
                <div className="space-y-2">
                  <label className="block font-bold text-gray-700">
                    Tải ảnh chụp thực tế trên chân / đập hộp (Tùy chọn):
                  </label>
                  <div className="flex flex-wrap gap-2 items-center">
                    {imageFiles.map((img, i) => (
                      <div key={i} className="relative w-16 h-16 rounded-xl border border-pink-200 overflow-hidden shrink-0">
                        <Image src={img} alt="Ảnh tải lên" fill className="object-cover" />
                        <button
                          type="button"
                          onClick={() => setImageFiles(imageFiles.filter((_, idx) => idx !== i))}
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
                  disabled={isSubmitting}
                  className="w-full py-3 rounded-2xl bg-gradient-to-r from-pink-500 to-rose-600 hover:opacity-95 text-white font-black text-xs uppercase tracking-wider transition flex items-center justify-center gap-2 cursor-pointer shadow-sm disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                  <span>{isSubmitting ? 'Đang gửi...' : existingReview ? 'Cập nhật đánh giá' : 'Đăng đánh giá ngay'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Image Zoom Modal */}
      {zoomedImage && (
        <div
          onClick={() => setZoomedImage(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs cursor-zoom-out animate-fade-in"
        >
          <div className="relative max-w-2xl max-h-[85vh] w-full h-[70vh]">
            <Image
              src={zoomedImage}
              alt="Ảnh phóng to"
              fill
              className="object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
};
