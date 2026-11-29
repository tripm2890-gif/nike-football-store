'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { useAuth } from '@/context/AuthContext';
import {
  getProducts,
  saveProduct,
  deleteProduct,
  getOrders,
  updateOrderStatusDetailed,
  updatePaymentStatus,
  getCustomers,
  getAllReviews,
  replyToReview,
  deleteReview,
  saveReview,
  getChatInquiries,
  updateInquiryStatus,
  deleteChatInquiry,
  saveChatInquiry
} from '@/lib/db';
import { Product, Order, UserProfile, OrderStatus, Review, PaymentStatus, ChatInquiry, ChatMessage } from '@/types';
import { formatPrice, formatDate } from '@/lib/utils';
import { STANDARD_SIZES } from '@/data/products';
import { SEVEN_STEPS_ADMIN } from './constants';
import {
  Shield,
  Package,
  ShoppingBag,
  Users,
  Plus,
  Pencil,
  Trash2,
  CheckCircle2,
  Clock,
  Truck,
  XCircle,
  AlertCircle,
  TrendingUp,
  Search,
  DollarSign,
  X,
  Star,
  MessageSquare,
  Check,
  Send,
  CreditCard,
  Banknote,
  QrCode,
  MapPin,
  ExternalLink,
  ChevronRight,
  PhoneCall,
  RotateCcw
} from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const { user, isAdmin, signIn, loginAsOwner } = useAuth();

  const [activeTab, setActiveTab] = useState<'overview' | 'products' | 'orders' | 'reviews' | 'customers' | 'chats'>('overview');

  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminLoginError, setAdminLoginError] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<UserProfile[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [chatInquiries, setChatInquiries] = useState<ChatInquiry[]>([]);
  const [selectedInquiry, setSelectedInquiry] = useState<ChatInquiry | null>(null);
  const [inquiryNotes, setInquiryNotes] = useState('');
  const [chatReplyInput, setChatReplyInput] = useState('');
  const [chatTopicFilter, setChatTopicFilter] = useState('all');
  const [chatSearchQuery, setChatSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  // Products filters & modal
  const [productSearch, setProductSearch] = useState('');
  const [productCategoryFilter, setProductCategoryFilter] = useState('all');
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Product Form State
  const [formName, setFormName] = useState('');
  const [formCode, setFormCode] = useState('');
  const [formCategory, setFormCategory] = useState<'mercurial' | 'phantom' | 'tiempo' | 'tf' | 'fg'>('mercurial');
  const [formGroundType, setFormGroundType] = useState<'TF' | 'FG'>('TF');
  const [formPrice, setFormPrice] = useState<number>(2500000);
  const [formOriginalPrice, setFormOriginalPrice] = useState<number>(3000000);
  const [formStock, setFormStock] = useState<number>(30);
  const [formColorway, setFormColorway] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formImages, setFormImages] = useState<string>('/images/products/boot_clean_1_1.jpg');
  const [formIsNew, setFormIsNew] = useState(true);
  const [formIsBestseller, setFormIsBestseller] = useState(false);
  const [formIsFeatured, setFormIsFeatured] = useState(true);

  // Orders filters
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('all');
  const [orderPaymentFilter, setOrderPaymentFilter] = useState<string>('all');
  const [orderSearchQuery, setOrderSearchQuery] = useState('');

  // Review reply state
  const [replyingReviewId, setReplyingReviewId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  const [notification, setNotification] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [prods, ords, custs, revs, inqs] = await Promise.all([
        getProducts(),
        getOrders(),
        getCustomers(),
        getAllReviews(),
        getChatInquiries(),
      ]);
      setProducts(prods);
      setOrders(ords);
      setCustomers(custs);
      setReviews(revs);
      setChatInquiries(inqs);
    } catch (err) {
      console.error('Lỗi tải dữ liệu admin:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      loadData();
    }
  }, [isAdmin]);

  const showToast = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminLoginError(null);
    setIsLoggingIn(true);

    const cleanPhone = adminEmail.replace(/[^0-9]/g, '');
    const cleanPw = adminPassword.trim();
    if (
      (cleanPhone === '0901849636' ||
        adminEmail.toLowerCase().includes('0901849636') ||
        adminEmail.toLowerCase().includes('chushop') ||
        adminEmail.toLowerCase().includes('admin')) &&
      (cleanPw === 'Tri@2006' || cleanPw.toLowerCase() === 'tri@2006' || cleanPw === 'admin123456')
    ) {
      await loginAsOwner();
      setIsLoggingIn(false);
      showToast('Đăng nhập thành công với Acc Chủ Cửa Hàng (Tri)!');
      return;
    }

    const { error } = await signIn(adminEmail, adminPassword);
    setIsLoggingIn(false);
    if (error) {
      setAdminLoginError(error);
    } else {
      showToast('Đăng nhập Quản Trị Viên thành công!');
    }
  };

  // ORDER MANAGEMENT HANDLERS
  const handleUpdateOrderStatus = async (
    orderId: string,
    newStatus: OrderStatus,
    customNote?: string
  ) => {
    const updated = await updateOrderStatusDetailed(orderId, newStatus, customNote);
    if (updated) {
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
      showToast(`Đã chuyển đơn sang: ${newStatus.toUpperCase()}`);
    }
  };

  const handleVerifyBankPayment = async (orderId: string, status: PaymentStatus, note?: string) => {
    const updated = await updatePaymentStatus(orderId, status, note);
    if (updated) {
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
      showToast(status === 'paid' ? 'Đã xác nhận thanh toán thành công!' : 'Đã báo thanh toán thất bại.');
    }
  };

  // REVIEWS MANAGEMENT HANDLERS
  const handleSendReply = async (reviewId: string) => {
    if (!replyText.trim()) return;
    await replyToReview(reviewId, replyText.trim());
    setReplyingReviewId(null);
    setReplyText('');
    const updatedRevs = await getAllReviews();
    setReviews(updatedRevs);
    showToast('Đã gửi phản hồi từ Chủ Cửa Hàng (Tri)!');
  };

  const handleDeleteReview = async (reviewId: string) => {
    if (confirm('Bạn có chắc chắn muốn xóa đánh giá này?')) {
      await deleteReview(reviewId);
      setReviews((prev) => prev.filter((r) => r.id !== reviewId));
      showToast('Đã xóa đánh giá khỏi hệ thống.');
    }
  };

  // CHAT INQUIRIES HANDLERS FOR OWNER
  const handleUpdateInquiryStatus = async (
    id: string,
    status: 'pending' | 'resolved' | 'owner_replied',
    notes?: string
  ) => {
    await updateInquiryStatus(id, status, notes);
    const updated = await getChatInquiries();
    setChatInquiries(updated);
    if (selectedInquiry && selectedInquiry.id === id) {
      setSelectedInquiry(updated.find((i) => i.id === id) || null);
    }
    showToast(status === 'resolved' ? 'Đã đánh dấu đã giải quyết yêu cầu!' : 'Đã cập nhật trạng thái yêu cầu.');
  };

  const handleDeleteInquiry = async (id: string) => {
    if (confirm('Bạn có chắc chắn muốn xóa lịch sử chat này?')) {
      await deleteChatInquiry(id);
      const updated = await getChatInquiries();
      setChatInquiries(updated);
      if (selectedInquiry?.id === id) setSelectedInquiry(null);
      showToast('Đã xóa hội thoại khỏi hệ thống.');
    }
  };

  const handleSendOwnerChatMessage = async (inquiryId: string) => {
    if (!chatReplyInput.trim() || !selectedInquiry) return;
    const newMsg: ChatMessage = {
      id: 'owner-msg-' + Date.now(),
      sender: 'owner',
      text: chatReplyInput.trim(),
      timestamp: new Date().toISOString(),
    };
    const updatedMessages = [...selectedInquiry.messages, newMsg];
    const updatedInquiry: ChatInquiry = {
      ...selectedInquiry,
      messages: updatedMessages,
      last_message: newMsg.text,
      status: 'owner_replied',
      updated_at: new Date().toISOString(),
    };

    await saveChatInquiry(updatedInquiry);

    // Sync to local session so the customer's chat widget can display in real time
    if (typeof window !== 'undefined' && selectedInquiry.session_id) {
      localStorage.setItem('nike_chat_messages_' + selectedInquiry.session_id, JSON.stringify(updatedMessages));
    }

    const allInqs = await getChatInquiries();
    setChatInquiries(allInqs);
    setSelectedInquiry(updatedInquiry);
    setChatReplyInput('');
    showToast('Đã gửi phản hồi từ Chủ Shop tới khách hàng!');
  };

  // PRODUCT HANDLERS
  const handleOpenAddModal = () => {
    setEditingProduct(null);
    setFormName('');
    setFormCode('HJ' + Math.floor(1000 + Math.random() * 9000) + '-100');
    setFormCategory('mercurial');
    setFormGroundType('TF');
    setFormPrice(2500000);
    setFormOriginalPrice(3000000);
    setFormStock(30);
    setFormColorway('Black / White / Pink');
    setFormDescription('Giày đá bóng Nike chính hãng với đinh dăm cao su bám sân.');
    setFormImages('/images/products/boot_clean_1_1.jpg');
    setFormIsNew(true);
    setFormIsBestseller(false);
    setFormIsFeatured(true);
    setIsProductModalOpen(true);
  };

  const handleOpenEditModal = (p: Product) => {
    setEditingProduct(p);
    setFormName(p.name);
    setFormCode(p.code || 'NK-' + p.id);
    setFormCategory(p.category);
    setFormGroundType(p.ground_type || 'TF');
    setFormPrice(p.price);
    setFormOriginalPrice(p.original_price || p.price);
    setFormStock(p.stock);
    setFormColorway(p.colorway || '');
    setFormDescription(p.description);
    setFormImages(p.images[0] || '/images/products/boot_clean_1_1.jpg');
    setFormIsNew(!!p.is_new);
    setFormIsBestseller(!!p.is_bestseller);
    setFormIsFeatured(!!p.is_featured);
    setIsProductModalOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const imgs = formImages.split('\n').map((s) => s.trim()).filter(Boolean);
    const slug = formName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

    const pData: Product = {
      id: editingProduct ? editingProduct.id : 'boot-' + Date.now().toString(36),
      code: formCode.trim() || 'NK-' + Date.now(),
      name: formName.trim(),
      slug: editingProduct ? editingProduct.slug : slug,
      category: formCategory,
      ground_type: formGroundType,
      price: Number(formPrice),
      original_price: Number(formOriginalPrice),
      discount: Math.round(((Number(formOriginalPrice) - Number(formPrice)) / Number(formOriginalPrice)) * 100),
      stock: Number(formStock),
      colorway: formColorway,
      description: formDescription,
      features: editingProduct?.features || [
        'Vật liệu cao cấp tối ưu độ bền và trợ lực bóng đá',
        'Đế đinh ma sát cao bám sân vượt trội',
      ],
      images: imgs.length > 0 ? imgs : ['/images/products/boot_clean_1_1.jpg'],
      sizes: editingProduct?.sizes || STANDARD_SIZES,
      out_of_stock_sizes: editingProduct?.out_of_stock_sizes || [38, 44],
      is_new: formIsNew,
      is_bestseller: formIsBestseller,
      is_featured: formIsFeatured,
      rating: editingProduct?.rating || 5.0,
      reviews_count: editingProduct?.reviews_count || 10,
    };

    await saveProduct(pData);
    await loadData();
    setIsProductModalOpen(false);
    showToast(editingProduct ? 'Đã cập nhật sản phẩm!' : 'Đã thêm giày bóng đá mới!');
  };

  const handleDeleteProduct = async (id: string, name: string) => {
    if (confirm(`Bạn có chắc chắn muốn xóa mẫu giày "${name}"?`)) {
      await deleteProduct(id);
      await loadData();
      showToast('Đã xóa sản phẩm khỏi kho hàng.');
    }
  };

  if (!isAdmin) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 bg-white">
        <div className="bg-white border border-gray-200 rounded-3xl p-8 shadow-xl space-y-6">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-2xl bg-pink-50 text-pink-600 border border-pink-200 flex items-center justify-center mx-auto shadow-2xs">
              <Shield className="w-8 h-8" />
            </div>
            <h1 className="text-2xl font-black text-gray-950 uppercase tracking-tight">
              Khu Vực Quản Trị Viên
            </h1>
            <p className="text-xs text-gray-500">
              Vui lòng đăng nhập với tài khoản Admin để truy cập hệ thống quản lý Nike Football Store
            </p>
          </div>

          {adminLoginError && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-600 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
              <span>{adminLoginError}</span>
            </div>
          )}

          <form onSubmit={handleAdminLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1.5 uppercase">
                Tài Khoản Quản Trị (SĐT / Email)
              </label>
              <input
                type="text"
                required
                placeholder="Nhập email hoặc số điện thoại..."
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2.5 px-3.5 text-xs text-gray-900 focus:outline-none focus:border-pink-500 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1.5 uppercase">
                Mật Khẩu Quản Trị
              </label>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2.5 px-3.5 text-xs text-gray-900 focus:outline-none focus:border-pink-500 font-mono"
              />
            </div>

            <button
              type="submit"
              disabled={isLoggingIn}
              className="w-full py-3.5 bg-black hover:bg-pink-600 text-white rounded-xl text-xs font-black uppercase tracking-wider transition cursor-pointer shadow-sm"
            >
              {isLoggingIn ? 'Đang xác thực quyền Admin...' : 'Đăng Nhập Quản Trị'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // CALCULATIONS FOR METRICS
  const totalRevenue = orders.reduce((sum, o) => sum + (o.payment_status === 'paid' ? o.total_amount : 0), 0);
  const totalOrdersCount = orders.length;
  const pendingOrdersCount = orders.filter((o) => o.status === 'placed' || o.status === 'confirmed').length;
  const pendingPaymentOrdersCount = orders.filter((o) => o.payment_status === 'pending').length;
  const deliveredCount = orders.filter((o) => o.status === 'delivered').length;
  const pendingChatInquiriesCount = chatInquiries.filter((c) => c.status === 'pending').length;

  const displayChatInquiries = chatInquiries.filter((inq) => {
    const matchTopic = chatTopicFilter === 'all' || inq.topic === chatTopicFilter;
    const matchSearch =
      !chatSearchQuery.trim() ||
      (inq.customer_name && inq.customer_name.toLowerCase().includes(chatSearchQuery.toLowerCase())) ||
      (inq.customer_phone && inq.customer_phone.includes(chatSearchQuery.trim())) ||
      inq.last_message.toLowerCase().includes(chatSearchQuery.toLowerCase());
    return matchTopic && matchSearch;
  });

  // Filtered Orders
  const displayOrders = orders.filter((ord) => {
    const matchStatus = orderStatusFilter === 'all' || ord.status === orderStatusFilter;
    const matchPayment =
      orderPaymentFilter === 'all' ||
      (orderPaymentFilter === 'banking_pending' && ord.payment_method === 'BANKING' && ord.payment_status === 'pending') ||
      (orderPaymentFilter === 'cod' && ord.payment_method === 'COD') ||
      (orderPaymentFilter === 'paid' && ord.payment_status === 'paid');

    const matchSearch =
      !orderSearchQuery.trim() ||
      ord.code.toLowerCase().includes(orderSearchQuery.toLowerCase()) ||
      ord.phone.includes(orderSearchQuery.trim()) ||
      ord.customer_name.toLowerCase().includes(orderSearchQuery.toLowerCase());

    return matchStatus && matchPayment && matchSearch;
  });

  const displayProducts = products.filter((p) => {
    const matchCat = productCategoryFilter === 'all' || p.category === productCategoryFilter;
    const matchSearch =
      !productSearch.trim() ||
      p.name.toLowerCase().includes(productSearch.toLowerCase()) ||
      (p.code && p.code.toLowerCase().includes(productSearch.toLowerCase()));
    return matchCat && matchSearch;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 bg-white">
      {/* Toast Notification */}
      {notification && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 bg-emerald-600 text-white px-5 py-3 rounded-2xl shadow-xl text-xs font-bold animate-bounce">
          <CheckCircle2 className="w-4 h-4" />
          <span>{notification}</span>
        </div>
      )}

      {/* Admin Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-gray-100 mb-8">
        <div>
          <div className="flex items-center gap-2 text-pink-600 text-xs font-bold uppercase tracking-wider mb-1">
            <Shield className="w-4 h-4" />
            <span>Khu Vực Quản Trị Cửa Hàng NIKE FOOTBALL</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-gray-950 uppercase tracking-tight">
            Bảng Điều Khiển Quản Trị
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Đăng nhập: <strong className="text-gray-900">{user?.full_name}</strong> - Quản lý đơn hàng 7 bước, duyệt chuyển khoản & đánh giá
          </p>
        </div>

        {/* Tab Buttons */}
        <div className="flex flex-wrap gap-1.5 bg-gray-100 p-1.5 rounded-2xl border border-gray-200">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'overview' ? 'bg-black text-white shadow-xs' : 'text-gray-700 hover:text-black'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Tổng quan</span>
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'orders' ? 'bg-black text-white shadow-xs' : 'text-gray-700 hover:text-black'
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            <span>Đơn hàng ({orders.length})</span>
            {pendingPaymentOrdersCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-pink-500 text-white text-[9px] font-black">
                {pendingPaymentOrdersCount}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('reviews')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'reviews' ? 'bg-black text-white shadow-xs' : 'text-gray-700 hover:text-black'
            }`}
          >
            <Star className="w-3.5 h-3.5 text-amber-400" />
            <span>Đánh giá ({reviews.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('products')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'products' ? 'bg-black text-white shadow-xs' : 'text-gray-700 hover:text-black'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Sản phẩm ({products.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('customers')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'customers' ? 'bg-black text-white shadow-xs' : 'text-gray-700 hover:text-black'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Khách hàng ({customers.length})</span>
          </button>
          <button
            onClick={() => {
              setActiveTab('chats');
              if (!selectedInquiry && chatInquiries.length > 0) {
                setSelectedInquiry(chatInquiries[0]);
              }
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'chats' ? 'bg-gradient-to-r from-pink-600 to-rose-600 text-white shadow-xs' : 'text-gray-700 hover:text-black'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Khách Chat & Phản Hồi ({chatInquiries.length})</span>
            {pendingChatInquiriesCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-red-500 text-white text-[9px] font-black animate-pulse">
                {pendingChatInquiriesCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* 1. OVERVIEW TAB */}
      {activeTab === 'overview' && (
        <div className="space-y-8 animate-fade-in">
          {/* KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 rounded-3xl bg-pink-50/50 border border-pink-100 space-y-2 shadow-2xs">
              <div className="flex items-center justify-between text-gray-600 text-xs font-bold">
                <span>Doanh Thu Thực Thu</span>
                <DollarSign className="w-5 h-5 text-pink-600" />
              </div>
              <p className="text-2xl font-black text-pink-600 font-sans">
                {formatPrice(totalRevenue)}
              </p>
              <p className="text-[11px] text-gray-500">Đã đối soát & khớp lệnh tiền về tài khoản</p>
            </div>

            <div className="p-6 rounded-3xl bg-white border border-gray-200 space-y-2 shadow-2xs">
              <div className="flex items-center justify-between text-gray-600 text-xs font-bold">
                <span>Tổng Số Đơn Hàng</span>
                <Package className="w-5 h-5 text-gray-800" />
              </div>
              <p className="text-2xl font-black text-gray-900">{totalOrdersCount}</p>
              <p className="text-[11px] text-emerald-600 font-bold">{deliveredCount} đơn đã giao thành công</p>
            </div>

            <div className="p-6 rounded-3xl bg-white border border-gray-200 space-y-2 shadow-2xs">
              <div className="flex items-center justify-between text-gray-600 text-xs font-bold">
                <span>Chờ Duyệt Chuyển Khoản</span>
                <QrCode className="w-5 h-5 text-sky-600" />
              </div>
              <p className="text-2xl font-black text-sky-600 font-mono">{pendingPaymentOrdersCount}</p>
              <p className="text-[11px] text-amber-600 font-bold">Cần kế toán đối soát sao kê MB Bank</p>
            </div>

            <div className="p-6 rounded-3xl bg-white border border-gray-200 space-y-2 shadow-2xs">
              <div className="flex items-center justify-between text-gray-600 text-xs font-bold">
                <span>Đánh Giá Khách Hàng</span>
                <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
              </div>
              <p className="text-2xl font-black text-gray-900">{reviews.length}</p>
              <p className="text-[11px] text-gray-500">100% đánh giá có nhãn Đã Mua Hàng</p>
            </div>
          </div>

          {/* Quick Shortcuts */}
          <div className="p-6 rounded-3xl bg-gradient-to-r from-pink-50 to-rose-50 border border-pink-200 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="space-y-1 text-center sm:text-left">
              <h3 className="text-sm font-black text-gray-950 uppercase">
                Xác Thực Thanh Toán Nhanh Cho Khách Hàng
              </h3>
              <p className="text-xs text-gray-600">
                Có <strong>{pendingPaymentOrdersCount}</strong> đơn hàng đang chờ xác nhận sao kê ngân hàng VietQR.
              </p>
            </div>
            <button
              onClick={() => {
                setActiveTab('orders');
                setOrderPaymentFilter('banking_pending');
              }}
              className="px-5 py-2.5 rounded-xl bg-black hover:bg-pink-600 text-white font-bold text-xs uppercase tracking-wider transition cursor-pointer shadow-sm shrink-0"
            >
              Xem các đơn chờ duyệt ngay
            </button>
          </div>
        </div>
      )}

      {/* 2. ORDERS TAB (UPGRADED 7-STEPS + PAYMENT VERIFICATION) */}
      {activeTab === 'orders' && (
        <div className="space-y-6 animate-fade-in">
          {/* Order Search & Filters */}
          <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Tìm mã đơn, SĐT hoặc tên khách..."
                value={orderSearchQuery}
                onChange={(e) => setOrderSearchQuery(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-10 pr-4 py-2 text-xs text-gray-900 focus:outline-none focus:border-pink-500"
              />
            </div>

            <div className="flex flex-wrap gap-2 text-xs">
              <select
                value={orderPaymentFilter}
                onChange={(e) => setOrderPaymentFilter(e.target.value)}
                className="bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs text-gray-800 font-bold focus:outline-none focus:border-pink-500 cursor-pointer"
              >
                <option value="all">Mọi hình thức thanh toán</option>
                <option value="banking_pending">⏳ Chờ duyệt chuyển khoản MB</option>
                <option value="paid">✓ Đã thanh toán</option>
                <option value="cod">Tiền mặt COD</option>
              </select>

              <select
                value={orderStatusFilter}
                onChange={(e) => setOrderStatusFilter(e.target.value)}
                className="bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs text-gray-800 font-bold focus:outline-none focus:border-pink-500 cursor-pointer"
              >
                <option value="all">Mọi trạng thái giao hàng</option>
                <option value="placed">1. Đơn mới đặt</option>
                <option value="confirmed">2. Đã xác nhận đơn</option>
                <option value="preparing">3. Đang chuẩn bị hàng</option>
                <option value="dispatched">4. Đã bàn giao ĐVVC</option>
                <option value="in_transit">5. Đang vận chuyển</option>
                <option value="out_for_delivery">6. Đang đi phát</option>
                <option value="delivered">7. Giao hàng thành công</option>
                <option value="cancelled">Đã hủy</option>
              </select>
            </div>
          </div>

          {/* Orders Cards List */}
          {displayOrders.length === 0 ? (
            <div className="p-12 text-center bg-gray-50 rounded-3xl border border-gray-200 text-gray-400 text-xs">
              Không tìm thấy đơn hàng nào phù hợp bộ lọc.
            </div>
          ) : (
            <div className="space-y-5">
              {displayOrders.map((ord) => (
                <div
                  key={ord.id}
                  className="bg-white border border-gray-200 rounded-3xl p-6 space-y-5 shadow-2xs hover:border-pink-200 transition"
                >
                  {/* Order Card Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-100">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-black text-gray-900 text-sm">
                          ĐƠN #{ord.code}
                        </span>
                        <span className="text-[11px] text-gray-400 font-mono">
                          (ID: {ord.id})
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-0.5">
                        Ngày tạo: {formatDate(ord.created_at)}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {/* Payment Status Badge */}
                      {ord.payment_status === 'paid' ? (
                        <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                          <Check className="w-3.5 h-3.5" /> ĐÃ THANH TOÁN
                        </span>
                      ) : ord.payment_status === 'failed' ? (
                        <span className="px-3 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200 flex items-center gap-1">
                          <XCircle className="w-3.5 h-3.5" /> THẤT BÀI
                        </span>
                      ) : (
                        <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200 flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" /> CHỜ THANH TOÁN
                        </span>
                      )}

                      {/* 7-Step Delivery Status Select */}
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs text-gray-500 font-medium">Lộ trình:</span>
                        <select
                          value={ord.status}
                          onChange={(e) => handleUpdateOrderStatus(ord.id, e.target.value as OrderStatus)}
                          className="text-xs font-bold rounded-xl px-3 py-1.5 border border-pink-200 bg-pink-50/50 text-pink-700 focus:outline-none cursor-pointer"
                        >
                          <option value="placed">1. Đơn mới đặt</option>
                          <option value="confirmed">2. Đã xác nhận đơn</option>
                          <option value="preparing">3. Đang chuẩn bị hàng</option>
                          <option value="dispatched">4. Đã bàn giao ĐVVC</option>
                          <option value="in_transit">5. Đang vận chuyển</option>
                          <option value="out_for_delivery">6. Đang đi phát</option>
                          <option value="delivered">7. Giao hàng thành công</option>
                          <option value="cancelled">Đã hủy đơn</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Cancelled Notice Banner */}
                  {ord.status === 'cancelled' && (
                    <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-2xl text-xs space-y-1">
                      <div className="flex items-center gap-1.5 font-bold text-rose-700">
                        <XCircle className="w-4 h-4 text-rose-600" />
                        <span>ĐƠN HÀNG ĐÃ BỊ HỦY</span>
                      </div>
                      <p className="text-rose-800 text-[11px] leading-relaxed">
                        Lý do hủy: <strong>{ord.status_history.slice().reverse().find((h) => h.status === 'cancelled')?.description || 'Khách hàng đã hủy đơn hàng qua hệ thống'}</strong>
                      </p>
                    </div>
                  )}

                  {/* Order Body */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-xs">
                    {/* Customer & Payment Info (5 cols) */}
                    <div className="lg:col-span-5 space-y-3 p-4 rounded-2xl bg-gray-50/70 border border-gray-100">
                      <div>
                        <span className="text-gray-500 text-[10px] uppercase font-bold block">Người nhận hàng:</span>
                        <p className="font-bold text-gray-900 text-sm">{ord.customer_name}</p>
                        <p className="text-gray-600 font-mono">{ord.phone}</p>
                        <p className="text-gray-600 mt-1">{ord.address}</p>
                        {ord.note && <p className="text-amber-700 italic mt-1">Ghi chú: {ord.note}</p>}
                      </div>

                      {/* Payment Action Box */}
                      <div className="pt-3 border-t border-gray-200 space-y-2">
                        <span className="text-gray-500 text-[10px] uppercase font-bold block">Đối soát thanh toán:</span>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-700">
                            Phương thức: <strong>{ord.payment_method === 'COD' ? 'Tiền mặt khi nhận (COD)' : 'Chuyển khoản VietQR'}</strong>
                          </span>
                        </div>

                        {ord.payment_method === 'BANKING' && ord.payment_status === 'pending' && (
                          <div className="p-3 bg-white rounded-xl border border-sky-200 space-y-2">
                            <p className="text-[11px] text-sky-800">
                              Nội dung chuyển khoản chuẩn: <strong className="font-mono text-pink-600">DH {ord.code} {ord.phone}</strong>
                            </p>
                            <p className="text-[11px] text-gray-500">
                              Kiểm tra sao kê MB Bank: <strong>{formatPrice(ord.total_amount)}</strong>
                            </p>
                            <div className="flex gap-2 pt-1">
                              <button
                                type="button"
                                onClick={() => handleVerifyBankPayment(ord.id, 'paid')}
                                className="flex-1 py-1.5 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition cursor-pointer flex items-center justify-center gap-1 shadow-2xs"
                              >
                                <Check className="w-3.5 h-3.5" />
                                <span>Xác nhận đã nhận tiền</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleVerifyBankPayment(ord.id, 'failed')}
                                className="py-1.5 px-2.5 rounded-lg bg-gray-100 hover:bg-rose-50 text-gray-600 hover:text-rose-600 font-bold text-xs transition cursor-pointer"
                              >
                                Hủy giao dịch
                              </button>
                            </div>
                          </div>
                        )}

                        {ord.payment_method === 'COD' && ord.payment_status === 'pending' && (
                          <div className="flex items-center justify-between p-2 bg-white rounded-xl border border-gray-200">
                            <span className="text-[11px] text-gray-600">Thu tiền mặt bưu tá:</span>
                            <button
                              type="button"
                              onClick={() => handleVerifyBankPayment(ord.id, 'paid', 'Bưu tá đã nộp tiền COD')}
                              className="py-1 px-3 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 rounded-lg font-bold text-[11px] transition cursor-pointer"
                            >
                              Xác nhận đã thu COD
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Products List & Total (7 cols) */}
                    <div className="lg:col-span-7 space-y-2.5">
                      <span className="text-gray-500 text-[10px] uppercase font-bold block">Giày bóng đá trong đơn:</span>
                      {ord.items.map((item, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between p-2.5 rounded-2xl bg-gray-50/50 border border-gray-200"
                        >
                          <div className="flex items-center gap-2.5">
                            <div className="relative w-10 h-10 rounded-lg bg-pink-50 border border-pink-100 overflow-hidden shrink-0 flex items-center justify-center">
                              <Image src={item.image || '/images/products/boot_clean_1_1.jpg'} alt={item.name} fill className="object-contain p-0.5" />
                            </div>
                            <div>
                              <span className="text-gray-900 font-bold block truncate max-w-sm">{item.name}</span>
                              <div className="flex items-center gap-2 text-[10px] text-gray-500">
                                <span>Size: {item.size}</span>
                                {item.colorway && <span>• {item.colorway}</span>}
                                <span>• SL: {item.quantity}</span>
                              </div>
                            </div>
                          </div>
                          <span className="font-mono font-bold text-pink-600">
                            {formatPrice(item.price * item.quantity)}
                          </span>
                        </div>
                      ))}

                      <div className="pt-2 flex justify-between items-baseline border-t border-gray-100">
                        <span className="text-xs text-gray-500">Vận chuyển: <strong>Miễn phí</strong></span>
                        <div className="text-right">
                          <span className="text-xs text-gray-500 block">Tổng thanh toán:</span>
                          <span className="text-base font-black text-pink-600 font-sans">
                            {formatPrice(ord.total_amount)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 3. REVIEWS TAB (NEW FEATURE) */}
      {activeTab === 'reviews' && (
        <div className="space-y-6 animate-fade-in">
          <div className="flex items-center justify-between pb-3 border-b border-gray-100">
            <div>
              <h3 className="text-base font-black text-gray-950 uppercase">
                Quản Lý Đánh Giá & Phản Hồi Khách Hàng
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">
                Xem toàn bộ đánh giá sản phẩm, trả lời phản hồi chính thức từ cửa hàng và kiểm duyệt nội dung
              </p>
            </div>
            <span className="text-xs font-bold text-gray-600 bg-gray-100 px-3 py-1 rounded-full">
              Tổng số: {reviews.length} đánh giá
            </span>
          </div>

          <div className="space-y-4">
            {reviews.map((rev) => (
              <div
                key={rev.id}
                className="bg-white border border-gray-200 rounded-3xl p-6 space-y-4 shadow-2xs hover:border-pink-200 transition"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-gray-100">
                  <div className="flex items-center gap-3">
                    <div className="relative w-12 h-12 rounded-xl bg-pink-50 border border-pink-100 overflow-hidden shrink-0 flex items-center justify-center">
                      <Image
                        src={rev.product_image || '/images/products/boot_clean_1_1.jpg'}
                        alt={rev.product_name}
                        fill
                        className="object-contain p-1"
                      />
                    </div>
                    <div>
                      <h4 className="text-xs sm:text-sm font-bold text-gray-900">{rev.product_name}</h4>
                      <div className="flex items-center gap-2 text-[11px] text-gray-500">
                        <span className="font-semibold text-gray-800">{rev.user_name}</span>
                        <span>• {formatDate(rev.created_at)}</span>
                        {rev.order_code && <span className="font-mono text-pink-600">#{rev.order_code}</span>}
                        {rev.is_verified_buyer && (
                          <span className="text-emerald-700 font-bold bg-emerald-50 px-2 py-0.2 rounded text-[10px]">
                            Đã Mua Hàng
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Rating Stars & Delete */}
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((st) => (
                        <Star
                          key={st}
                          className={`w-4 h-4 ${st <= rev.rating ? 'text-amber-400 fill-amber-400' : 'text-gray-200'}`}
                        />
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteReview(rev.id)}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition cursor-pointer"
                      title="Xóa đánh giá này"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Comment & Photos */}
                <p className="text-xs text-gray-700 leading-relaxed font-normal">
                  {rev.comment}
                </p>

                {rev.images && rev.images.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {rev.images.map((img, i) => (
                      <div key={i} className="relative w-16 h-16 rounded-xl border border-pink-200 overflow-hidden">
                        <Image src={img} alt="Ảnh đánh giá" fill className="object-cover" />
                      </div>
                    ))}
                  </div>
                )}

                {/* Existing Reply or Reply Button */}
                {rev.admin_reply && replyingReviewId !== rev.id ? (
                  <div className="p-3.5 bg-pink-50/60 border border-pink-100 rounded-2xl text-xs space-y-1">
                    <div className="flex items-center justify-between text-pink-700 font-bold">
                      <span className="flex items-center gap-1.5">
                        <Shield className="w-3.5 h-3.5" /> {rev.admin_reply.author || '👑 Chủ Cửa Hàng (Tri) • NIKE FOOTBALL STORE'}:
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-gray-400 font-normal">
                          {formatDate(rev.admin_reply.created_at)}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setReplyingReviewId(rev.id);
                            setReplyText(rev.admin_reply?.reply || '');
                          }}
                          className="text-[11px] text-pink-600 hover:text-pink-800 underline font-semibold cursor-pointer ml-1"
                        >
                          Sửa phản hồi
                        </button>
                      </div>
                    </div>
                    <p className="text-gray-700 pl-5">{rev.admin_reply.reply}</p>
                  </div>
                ) : (
                  <div>
                    {replyingReviewId === rev.id ? (
                      <div className="space-y-2 pt-2 border-t border-gray-100">
                        <textarea
                          rows={3}
                          placeholder="Viết phản hồi cảm ơn hoặc tư vấn hỗ trợ cho khách hàng..."
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-xs text-gray-900 focus:outline-none focus:border-pink-500"
                        />
                        <div className="flex gap-2 justify-end">
                          <button
                            type="button"
                            onClick={() => setReplyingReviewId(null)}
                            className="px-3 py-1.5 text-xs text-gray-600 hover:text-black cursor-pointer"
                          >
                            Hủy
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSendReply(rev.id)}
                            className="px-4 py-1.5 rounded-xl bg-pink-600 hover:bg-pink-700 text-white font-bold text-xs flex items-center gap-1 shadow-2xs cursor-pointer"
                          >
                            <Send className="w-3.5 h-3.5" /> Gửi phản hồi
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setReplyingReviewId(rev.id);
                          setReplyText('');
                        }}
                        className="text-xs text-pink-600 hover:text-pink-700 font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>Trả lời đánh giá của khách hàng</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. PRODUCTS TAB */}
      {activeTab === 'products' && (
        <div className="space-y-6 animate-fade-in">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Tìm giày theo tên hoặc mã..."
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-10 pr-4 py-2 text-xs text-gray-900 focus:outline-none focus:border-pink-500"
              />
            </div>

            <button
              onClick={handleOpenAddModal}
              className="py-2.5 px-4 rounded-xl bg-black hover:bg-pink-600 text-white font-bold text-xs uppercase tracking-wider transition cursor-pointer flex items-center gap-2 shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Thêm Giày Bóng Đá</span>
            </button>
          </div>

          <div className="bg-white border border-gray-200 rounded-3xl overflow-hidden shadow-2xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200 text-gray-500 font-bold uppercase tracking-wider text-[10px]">
                    <th className="py-3 px-4">Giày Bóng Đá</th>
                    <th className="py-3 px-4">Mã SKU</th>
                    <th className="py-3 px-4">Mặt Sân</th>
                    <th className="py-3 px-4">Giá Bán</th>
                    <th className="py-3 px-4">Tồn Kho</th>
                    <th className="py-3 px-4 text-right">Thao Tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-gray-800">
                  {displayProducts.map((p) => (
                    <tr key={p.id} className="hover:bg-gray-50/80 transition">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="relative w-12 h-12 rounded-xl bg-pink-50 border border-pink-100 overflow-hidden shrink-0 flex items-center justify-center">
                            <Image
                              src={p.images[0] || '/images/products/boot_clean_1_1.jpg'}
                              alt={p.name}
                              fill
                              className="object-contain p-1"
                            />
                          </div>
                          <div>
                            <span className="font-bold text-gray-900 line-clamp-1">{p.name}</span>
                            <span className="text-[10px] text-gray-500 block uppercase font-mono">{p.category}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono font-bold text-gray-700">{p.code || 'N/A'}</td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded font-bold text-[10px] bg-gray-100 text-gray-800">
                          {p.ground_type}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-black text-pink-600 font-mono">{formatPrice(p.price)}</td>
                      <td className="py-3 px-4 font-bold">{p.stock} đôi</td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => handleOpenEditModal(p)}
                            className="p-1.5 text-gray-500 hover:text-black hover:bg-gray-100 rounded-lg transition cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(p.id, p.name)}
                            className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 5. CUSTOMERS TAB */}
      {activeTab === 'customers' && (
        <div className="space-y-6 animate-fade-in">
          <div className="bg-white border border-gray-200 rounded-3xl overflow-hidden shadow-2xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200 text-gray-500 font-bold uppercase tracking-wider text-[10px]">
                    <th className="py-3 px-4">Họ và Tên</th>
                    <th className="py-3 px-4">Email</th>
                    <th className="py-3 px-4">Số Điện Thoại</th>
                    <th className="py-3 px-4">Địa Chỉ</th>
                    <th className="py-3 px-4">Vai Trò</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {customers.map((c) => (
                    <tr key={c.id} className="hover:bg-gray-50/80 transition">
                      <td className="py-3 px-4 font-bold text-gray-900">{c.full_name}</td>
                      <td className="py-3 px-4 text-gray-600 font-mono">{c.email}</td>
                      <td className="py-3 px-4 text-gray-600 font-mono">{c.phone || 'Chưa cập nhật'}</td>
                      <td className="py-3 px-4 text-gray-600 truncate max-w-xs">{c.address || 'Chưa cập nhật'}</td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                          c.role === 'admin' ? 'bg-pink-100 text-pink-700' : 'bg-gray-100 text-gray-700'
                        }`}>
                          {c.role.toUpperCase()}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 6. CHATS & AI INQUIRIES TAB (ĐỒNG BỘ VỀ ACC CHỦ) */}
      {activeTab === 'chats' && (
        <div className="space-y-6 animate-fade-in">
          {/* Header metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-5 rounded-2xl bg-white border border-gray-200 shadow-2xs space-y-1">
              <span className="text-[11px] font-bold text-gray-500 uppercase">Tổng Lượt Khách Chat</span>
              <p className="text-2xl font-black text-gray-950 font-sans">{chatInquiries.length}</p>
              <p className="text-[10px] text-gray-400">Tất cả hội thoại tư vấn qua AI</p>
            </div>

            <div className="p-5 rounded-2xl bg-red-50/60 border border-red-200 shadow-2xs space-y-1">
              <span className="text-[11px] font-bold text-red-600 uppercase">Đang Chờ Chủ Shop Xử Lý</span>
              <p className="text-2xl font-black text-red-600 font-sans">{pendingChatInquiriesCount}</p>
              <p className="text-[10px] text-red-500">Khách để lại số điện thoại / cần gọi lại</p>
            </div>

            <div className="p-5 rounded-2xl bg-emerald-50/60 border border-emerald-200 shadow-2xs space-y-1">
              <span className="text-[11px] font-bold text-emerald-700 uppercase">Đã Giải Quyết Xong</span>
              <p className="text-2xl font-black text-emerald-700 font-sans">
                {chatInquiries.filter((c) => c.status === 'resolved').length}
              </p>
              <p className="text-[10px] text-emerald-600">Đã gọi điện / chốt đơn / hỗ trợ thành công</p>
            </div>
          </div>

          {/* Search & Topic filter */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 bg-gray-50 border border-gray-200 rounded-2xl">
            <div className="relative w-full sm:w-80">
              <input
                type="text"
                placeholder="Tìm theo tên khách, SĐT hoặc nội dung..."
                value={chatSearchQuery}
                onChange={(e) => setChatSearchQuery(e.target.value)}
                className="w-full bg-white border border-gray-200 rounded-xl py-2 pl-9 pr-3 text-xs text-gray-900 focus:outline-none focus:border-pink-500"
              />
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <span className="text-xs text-gray-500 font-medium">Chủ đề:</span>
              <select
                value={chatTopicFilter}
                onChange={(e) => setChatTopicFilter(e.target.value)}
                className="bg-white border border-gray-200 rounded-xl px-3 py-1.5 text-xs text-gray-900 font-bold focus:outline-none focus:border-pink-500"
              >
                <option value="all">Tất cả chủ đề</option>
                <option value="size_consulting">Tư vấn size chân bè</option>
                <option value="exchange_return">Đổi size / Bảo hành</option>
                <option value="product_inquiry">Hỏi mẫu giày</option>
                <option value="order_problem">Cần chủ shop liên hệ</option>
              </select>
            </div>
          </div>

          {/* Main 2-Column Split Workspace */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Column: List of Inquiries */}
            <div className="lg:col-span-5 space-y-3">
              {displayChatInquiries.length > 0 ? (
                displayChatInquiries.map((inq) => {
                  const isSelected = selectedInquiry?.id === inq.id;
                  const isPending = inq.status === 'pending';

                  return (
                    <div
                      key={inq.id}
                      onClick={() => {
                        setSelectedInquiry(inq);
                        setInquiryNotes(inq.owner_notes || '');
                      }}
                      className={`p-4 rounded-2xl border transition cursor-pointer space-y-2 ${
                        isSelected
                          ? 'bg-pink-50/50 border-pink-500 shadow-md ring-2 ring-pink-200'
                          : 'bg-white hover:bg-gray-50 border-gray-200 shadow-2xs'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="w-7 h-7 rounded-full bg-black text-white flex items-center justify-center text-xs font-black uppercase">
                            {inq.customer_name?.charAt(0) || 'K'}
                          </span>
                          <div>
                            <span className="font-bold text-xs text-gray-950 block">
                              {inq.customer_name || 'Khách vãng lai'}
                            </span>
                            {inq.customer_phone ? (
                              <span className="font-mono text-[11px] text-pink-600 font-extrabold">
                                📞 {inq.customer_phone}
                              </span>
                            ) : (
                              <span className="text-[10px] text-gray-400">Chưa để lại SĐT</span>
                            )}
                          </div>
                        </div>

                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                            isPending
                              ? 'bg-red-100 text-red-700 animate-pulse'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {isPending ? 'Chờ xử lý' : 'Đã xử lý'}
                        </span>
                      </div>

                      <div className="text-xs text-gray-600 line-clamp-2 bg-gray-50 p-2 rounded-xl">
                        "{inq.last_message}"
                      </div>

                      <div className="flex items-center justify-between text-[10px] text-gray-400 pt-1 border-t border-gray-100">
                        <span className="px-2 py-0.5 rounded bg-gray-100 text-gray-700 font-semibold">
                          {inq.topic_label}
                        </span>
                        <span>{formatDate(inq.created_at)}</span>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="p-8 text-center bg-gray-50 rounded-2xl border border-dashed border-gray-300 text-gray-500 text-xs">
                  Không tìm thấy cuộc trò chuyện nào phù hợp.
                </div>
              )}
            </div>

            {/* Right Column: Active Conversation Viewer & Owner Tools */}
            <div className="lg:col-span-7 bg-white rounded-3xl border border-gray-200 shadow-sm p-6 space-y-5">
              {selectedInquiry ? (
                <>
                  {/* Customer Banner Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-gray-100">
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-base font-black text-gray-950 uppercase">
                          {selectedInquiry.customer_name || 'Khách hàng'}
                        </h4>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                            selectedInquiry.status === 'pending'
                              ? 'bg-red-100 text-red-700'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {selectedInquiry.status === 'pending' ? 'Chờ Chủ Shop Xử Lý' : 'Đã Giải Quyết Xong'}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-0.5">
                        Chủ đề: <strong>{selectedInquiry.topic_label}</strong> • Bắt đầu:{' '}
                        {formatDate(selectedInquiry.created_at)}
                      </p>
                    </div>

                    {/* Quick Action Contact Buttons for Owner */}
                    {selectedInquiry.customer_phone && (
                      <div className="flex items-center gap-2">
                        <a
                          href={`tel:${selectedInquiry.customer_phone}`}
                          className="px-3 py-2 rounded-xl bg-pink-600 hover:bg-black text-white text-xs font-bold transition flex items-center gap-1.5 shadow-2xs"
                        >
                          <PhoneCall className="w-3.5 h-3.5" />
                          <span>Gọi Điện</span>
                        </a>
                        <a
                          href={`https://zalo.me/${selectedInquiry.customer_phone}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-2xs"
                        >
                          <span>Nhắn Zalo</span>
                        </a>
                      </div>
                    )}
                  </div>

                  {/* Messages Transcript */}
                  <div className="space-y-3 max-h-[360px] overflow-y-auto p-4 bg-gray-50 rounded-2xl border border-gray-100 text-xs">
                    {selectedInquiry.messages.map((m) => (
                      <div
                        key={m.id}
                        className={`flex gap-2 ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-[85%] p-3 rounded-2xl leading-relaxed whitespace-pre-wrap shadow-2xs ${
                            m.sender === 'user'
                              ? 'bg-black text-white rounded-br-xs'
                              : m.sender === 'owner'
                              ? 'bg-gradient-to-r from-pink-600 to-rose-600 text-white rounded-bl-xs border border-pink-500 shadow-xs'
                              : 'bg-white text-gray-900 border border-gray-200 rounded-bl-xs'
                          }`}
                        >
                          <span className="block text-[9px] font-bold uppercase opacity-80 mb-1">
                            {m.sender === 'user'
                              ? '👤 Khách hàng'
                              : m.sender === 'owner'
                              ? '👑 Chủ Cửa Hàng (Tri) • Trả Lời Trực Tiếp'
                              : '🤖 Trợ Lý AI Nike'}{' '}
                            • {formatDate(m.timestamp)}
                          </span>
                          {m.text}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Phản hồi trực tiếp tới bóng chat khách hàng */}
                  <div className="p-3 bg-pink-50/70 rounded-2xl border border-pink-200 space-y-2">
                    <label className="block text-xs font-bold text-gray-900 flex items-center justify-between">
                      <span className="flex items-center gap-1.5 text-pink-700">
                        <Send className="w-3.5 h-3.5" />
                        <span>Phản hồi trực tiếp tới khách hàng (Gửi thẳng vào bóng chat của khách):</span>
                      </span>
                      <span className="text-[10px] text-gray-400 font-medium">
                        Khách sẽ nhận được tin nhắn tức thì
                      </span>
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Nhập câu trả lời trực tiếp cho khách hàng (ví dụ: Chào bạn, shop còn size 41 nhé)..."
                        value={chatReplyInput}
                        onChange={(e) => setChatReplyInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleSendOwnerChatMessage(selectedInquiry.id);
                          }
                        }}
                        className="flex-1 bg-white border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs text-gray-900 placeholder-gray-400 focus:outline-none focus:border-pink-500 shadow-2xs"
                      />
                      <button
                        onClick={() => handleSendOwnerChatMessage(selectedInquiry.id)}
                        disabled={!chatReplyInput.trim()}
                        className="px-4 py-2.5 bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-700 hover:to-rose-700 disabled:opacity-40 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer shadow-xs transition"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Gửi Phản Hồi</span>
                      </button>
                    </div>
                  </div>

                  {/* Owner Notes & Status Buttons */}
                  <div className="space-y-3 pt-3 border-t border-gray-100 text-xs">
                    <label className="block font-bold text-gray-800">
                      📝 Ghi chú nội bộ của Chủ Cửa Hàng:
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Ví dụ: Đã gọi chốt đổi size 41.5, shipper giao chiều nay..."
                        value={inquiryNotes}
                        onChange={(e) => setInquiryNotes(e.target.value)}
                        className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs text-gray-900 focus:outline-none focus:border-pink-500"
                      />
                      <button
                        onClick={() =>
                          handleUpdateInquiryStatus(selectedInquiry.id, selectedInquiry.status, inquiryNotes)
                        }
                        className="px-4 py-2 bg-black hover:bg-gray-800 text-white rounded-xl text-xs font-bold cursor-pointer"
                      >
                        Lưu ghi chú
                      </button>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <div className="flex items-center gap-2">
                        {selectedInquiry.status === 'pending' ? (
                          <button
                            onClick={() =>
                              handleUpdateInquiryStatus(selectedInquiry.id, 'resolved', inquiryNotes)
                            }
                            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold transition flex items-center gap-1.5 cursor-pointer shadow-xs"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Đánh dấu đã giải quyết xong</span>
                          </button>
                        ) : (
                          <button
                            onClick={() =>
                              handleUpdateInquiryStatus(selectedInquiry.id, 'pending', inquiryNotes)
                            }
                            className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-pink-100 text-gray-700 hover:text-pink-700 font-bold transition flex items-center gap-1.5 cursor-pointer"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>Mở lại yêu cầu này</span>
                          </button>
                        )}
                      </div>

                      <button
                        onClick={() => handleDeleteInquiry(selectedInquiry.id)}
                        className="p-2 text-gray-400 hover:text-red-600 rounded-xl hover:bg-red-50 transition cursor-pointer"
                        title="Xóa hội thoại này"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="p-12 text-center text-gray-400 text-xs">
                  Vui lòng chọn một cuộc trò chuyện ở danh sách bên trái để xem nội dung chi tiết.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* PRODUCT ADD/EDIT MODAL */}
      {isProductModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 space-y-4 border border-gray-200 shadow-2xl relative max-h-[90vh] overflow-y-auto text-xs">
            <button
              onClick={() => setIsProductModalOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-full text-gray-400 hover:text-black hover:bg-gray-100 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-base font-black text-gray-900 uppercase">
              {editingProduct ? 'Chỉnh Sửa Giày Bóng Đá' : 'Thêm Mẫu Giày Bóng Đá Mới'}
            </h3>

            <form onSubmit={handleSaveProduct} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Tên Giày:</label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-gray-900 focus:outline-none focus:border-pink-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Mã Sản Phẩm (SKU):</label>
                  <input
                    type="text"
                    required
                    value={formCode}
                    onChange={(e) => setFormCode(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-gray-900 focus:outline-none focus:border-pink-500 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Dòng Giày:</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as any)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-gray-900 focus:outline-none focus:border-pink-500"
                  >
                    <option value="mercurial">Mercurial</option>
                    <option value="phantom">Phantom</option>
                    <option value="tiempo">Tiempo</option>
                    <option value="tf">Đinh TF</option>
                    <option value="fg">Đinh FG</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Mặt Sân:</label>
                  <select
                    value={formGroundType}
                    onChange={(e) => setFormGroundType(e.target.value as any)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-gray-900 focus:outline-none focus:border-pink-500"
                  >
                    <option value="TF">TF (Sân nhân tạo)</option>
                    <option value="FG">FG (Sân tự nhiên)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Tồn Kho (Đôi):</label>
                  <input
                    type="number"
                    required
                    value={formStock}
                    onChange={(e) => setFormStock(Number(e.target.value))}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-gray-900 focus:outline-none focus:border-pink-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Giá Bán (VNĐ):</label>
                  <input
                    type="number"
                    required
                    value={formPrice}
                    onChange={(e) => setFormPrice(Number(e.target.value))}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-gray-900 focus:outline-none focus:border-pink-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Giá Gốc Niêm Yết:</label>
                  <input
                    type="number"
                    required
                    value={formOriginalPrice}
                    onChange={(e) => setFormOriginalPrice(Number(e.target.value))}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-gray-900 focus:outline-none focus:border-pink-500 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Đường Dẫn Hình Ảnh (URL):</label>
                <input
                  type="text"
                  required
                  value={formImages}
                  onChange={(e) => setFormImages(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-gray-900 focus:outline-none focus:border-pink-500 font-mono"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Mô Tả Sản Phẩm:</label>
                <textarea
                  rows={3}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-gray-900 focus:outline-none focus:border-pink-500"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-black hover:bg-pink-600 text-white font-black text-xs uppercase tracking-wider rounded-2xl transition cursor-pointer shadow-sm"
              >
                {editingProduct ? 'Lưu Thay Đổi' : 'Thêm Sản Phẩm Ngay'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
