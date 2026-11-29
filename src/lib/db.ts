import { Product, Order, UserProfile, OrderStatus, Review, PaymentStatus, ChatInquiry, ChatMessage } from '@/types';
import { INITIAL_PRODUCTS } from '@/data/products';
import { INITIAL_ORDERS, TRACKING_STEPS_META, buildTrackingHistory } from '@/data/orders';
import { INITIAL_REVIEWS } from '@/data/reviews';
import { supabase, isSupabaseConfigured } from './supabase';

const PRODUCTS_STORAGE_KEY = 'nike_football_store_boots_v9';
const ORDERS_STORAGE_KEY = 'nike_football_orders_v2';
const USERS_STORAGE_KEY = 'nike_store_users_v2';
const REVIEWS_STORAGE_KEY = 'nike_football_reviews_v2';
const CHAT_INQUIRIES_STORAGE_KEY = 'nike_football_chat_inquiries_v1';

// Seed initial users for local testing
const INITIAL_USERS: UserProfile[] = [
  {
    id: 'owner-tri',
    email: '0901849636@nikefootball.vn',
    full_name: 'Chủ Cửa Hàng (Tri)',
    phone: '0901849636',
    address: 'Vinhomes Grand Park, Quận 9, TP. Hồ Chí Minh',
    role: 'admin',
    created_at: new Date('2024-01-01').toISOString()
  },
  {
    id: 'owner-01',
    email: 'chushop@nikefootball.vn',
    full_name: 'Chủ Cửa Hàng (Admin)',
    phone: '0901849636',
    address: 'Vinhomes Grand Park, Quận 9, TP. Hồ Chí Minh',
    role: 'admin',
    created_at: new Date('2024-01-01').toISOString()
  },
  {
    id: 'admin-01',
    email: 'admin@nikefootball.vn',
    full_name: 'Quản Trị Viên Nike',
    phone: '0909123456',
    address: 'Trụ sở Nike Football Store, TP. Hồ Chí Minh',
    role: 'admin',
    created_at: new Date('2024-01-01').toISOString()
  },
  {
    id: 'user-01',
    email: 'khachhang@gmail.com',
    full_name: 'Trần Văn Hoàng',
    phone: '0988123456',
    address: '125 Lê Duẩn, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh',
    role: 'customer',
    created_at: new Date('2024-02-15').toISOString()
  }
];

// Seed initial chat inquiries for the owner
const INITIAL_CHAT_INQUIRIES: ChatInquiry[] = [
  {
    id: 'inq-01',
    session_id: 'session-demo-01',
    customer_name: 'Nguyễn Văn Minh',
    customer_phone: '0978123456',
    customer_email: 'minh.nguyen@gmail.com',
    topic: 'size_consulting',
    topic_label: 'Tư vấn chọn size chân bè',
    last_message: 'Chân tôi dài 25.5cm nhưng bè nhiều, nên đi Vapor 16 hay Phantom?',
    status: 'pending',
    created_at: new Date(Date.now() - 3600000 * 2).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 2).toISOString(),
    owner_notes: 'Cần gọi lại tư vấn mẫu Phantom GX 2 size 41',
    messages: [
      {
        id: 'msg-1',
        sender: 'user',
        text: 'Chào shop, chân tôi dài 25.5cm nhưng bè nhiều, nên đi Vapor 16 hay Phantom size nào vậy?',
        timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
      },
      {
        id: 'msg-2',
        sender: 'ai',
        text: 'Dạ chào anh Minh! Với chiều dài chân 25.5cm và mu bàn chân bè ngang, em khuyên anh nên chọn dòng Nike Phantom hoặc Tiempo size 41 (EU). Dòng Phantom và Tiempo có form thoải mái hơn, upper da êm ái không gây bó tức 2 bên cạnh chân như Vapor. Em đã lưu lại thông tin và số điện thoại của anh (0978123456), Chủ shop sẽ liên hệ hỗ trợ thêm cho anh ngay ạ!',
        timestamp: new Date(Date.now() - 3600000 * 2 + 1000).toISOString(),
      }
    ]
  },
  {
    id: 'inq-02',
    session_id: 'session-demo-02',
    customer_name: 'Lê Thành Đạt',
    customer_phone: '0912987654',
    topic: 'exchange_return',
    topic_label: 'Hỗ trợ đổi size 7 ngày',
    last_message: 'Đôi Tiempo Legend 10 vừa nhận hôm qua bị chật nửa size, shop hỗ trợ đổi với ạ.',
    status: 'pending',
    created_at: new Date(Date.now() - 3600000 * 5).toISOString(),
    updated_at: new Date(Date.now() - 3600000 * 5).toISOString(),
    owner_notes: 'Khách đổi từ size 40 lên 40.5',
    messages: [
      {
        id: 'msg-3',
        sender: 'user',
        text: 'Alo shop, đôi Tiempo Legend 10 mình vừa nhận hôm qua đi bị kích ngón chân, shop hỗ trợ đổi lên size 40.5 giúp mình được không?',
        timestamp: new Date(Date.now() - 3600000 * 5).toISOString(),
      },
      {
        id: 'msg-4',
        sender: 'ai',
        text: 'Dạ chào anh Đạt! Cửa hàng có chính sách đổi size miễn phí 7 ngày tận nhà cho khách hàng ạ. Đôi giày giữ nguyên đế sạch chưa thi đấu là được đổi mới 100%. Em đã chuyển yêu cầu đổi lên size 40.5 tới Chủ Cửa Hàng, shipper sẽ mang size mới tới tận nơi đổi cho anh ạ!',
        timestamp: new Date(Date.now() - 3600000 * 5 + 1000).toISOString(),
      }
    ]
  }
];

// Helper to access localStorage safely on client
const getLocalData = <T>(key: string, defaultValue: T): T => {
  if (typeof window === 'undefined') return defaultValue;
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch {
    return defaultValue;
  }
};

const setLocalData = <T>(key: string, value: T): void => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error('Lỗi khi lưu localStorage:', err);
  }
};

// ========================
// PRODUCT OPERATIONS
// ========================
export async function getProducts(): Promise<Product[]> {
  if (isSupabaseConfigured() && supabase) {
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && data && data.length > 0) {
        return data as Product[];
      }
    } catch (err) {
      console.warn('Supabase products fetch failed, using fallback:', err);
    }
  }

  // Clean up legacy keys
  if (typeof window !== 'undefined') {
    ['nike_store_products_v1', 'nike_store_products_v2', 'nike_store_products_v3', 'nike_football_store_boots_v4', 'nike_football_store_boots_v5', 'nike_football_store_boots_v6', 'nike_football_store_boots_v7', 'nike_football_store_boots_v8'].forEach((k) => {
      try { localStorage.removeItem(k); } catch {}
    });
  }

  // Local fallback
  const local = getLocalData<Product[]>(PRODUCTS_STORAGE_KEY, []);
  if (local.length > 0 && !local.some(p => p.images[0]?.includes('unsplash.com'))) {
    return local;
  }
  setLocalData(PRODUCTS_STORAGE_KEY, INITIAL_PRODUCTS);
  return INITIAL_PRODUCTS;
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const products = await getProducts();
  return products.find(p => p.slug === slug) || null;
}

export async function getProductById(id: string): Promise<Product | null> {
  const products = await getProducts();
  return products.find(p => p.id === id) || null;
}

export async function saveProduct(product: Product): Promise<Product> {
  if (isSupabaseConfigured() && supabase) {
    try {
      const { data, error } = await supabase
        .from('products')
        .upsert(product)
        .select()
        .single();
      if (!error && data) return data as Product;
    } catch (err) {
      console.error('Supabase save product error:', err);
    }
  }

  const products = await getProducts();
  const index = products.findIndex(p => p.id === product.id);
  let updatedList: Product[];
  if (index >= 0) {
    updatedList = [...products];
    updatedList[index] = product;
  } else {
    updatedList = [product, ...products];
  }
  setLocalData(PRODUCTS_STORAGE_KEY, updatedList);
  return product;
}

export async function deleteProduct(id: string): Promise<boolean> {
  if (isSupabaseConfigured() && supabase) {
    try {
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', id);
      if (!error) return true;
    } catch (err) {
      console.error('Supabase delete product error:', err);
    }
  }

  const products = await getProducts();
  const filtered = products.filter(p => p.id !== id);
  setLocalData(PRODUCTS_STORAGE_KEY, filtered);
  return true;
}

// ========================
// ORDER OPERATIONS
// ========================
export async function getOrders(): Promise<Order[]> {
  if (isSupabaseConfigured() && supabase) {
    try {
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && data && data.length > 0) {
        return data as Order[];
      }
    } catch (err) {
      console.warn('Supabase orders fetch failed:', err);
    }
  }

  const local = getLocalData<Order[]>(ORDERS_STORAGE_KEY, []);
  if (local.length > 0) {
    return local;
  }
  setLocalData(ORDERS_STORAGE_KEY, INITIAL_ORDERS);
  return INITIAL_ORDERS;
}

export async function getUserOrders(userIdOrPhone: string): Promise<Order[]> {
  const allOrders = await getOrders();
  const cleanKey = userIdOrPhone.trim().toLowerCase();
  return allOrders.filter(o => 
    (o.user_id && o.user_id.toLowerCase() === cleanKey) ||
    o.phone.replace(/\s+/g, '') === cleanKey.replace(/\s+/g, '')
  );
}

export async function getOrderByIdOrCode(query: string): Promise<Order | null> {
  const allOrders = await getOrders();
  const clean = query.trim().toUpperCase();
  return allOrders.find(o => o.id.toUpperCase() === clean || o.code.toUpperCase() === clean) || null;
}

export async function createOrder(orderData: {
  user_id?: string | null;
  customer_name: string;
  phone: string;
  address: string;
  note?: string;
  payment_method: 'COD' | 'BANKING';
  total_amount: number;
  items: Order['items'];
}): Promise<Order> {
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  const now = new Date();
  const orderCode = `NF26-${randomSuffix}`;
  const orderId = `ord-${Date.now().toString(36)}${Math.random().toString(36).substring(2, 6)}`;

  const initialStatus: OrderStatus = 'placed';
  const initialHistory = buildTrackingHistory(initialStatus, now);

  const newOrder: Order = {
    id: orderId,
    code: orderCode,
    user_id: orderData.user_id || null,
    customer_name: orderData.customer_name,
    phone: orderData.phone,
    address: orderData.address,
    note: orderData.note,
    payment_method: orderData.payment_method,
    payment_status: 'pending',
    payment_note: orderData.payment_method === 'BANKING' 
      ? 'Chờ khách hàng chuyển khoản & Admin đối soát sao kê' 
      : 'Thanh toán tiền mặt COD khi nhận hàng',
    shipping_fee: 0,
    total_amount: orderData.total_amount,
    status: initialStatus,
    carrier_name: 'Giao Hàng Nhanh (GHN Express)',
    tracking_code: `GHN${Date.now().toString().slice(-6)}VN`,
    status_history: initialHistory,
    items: orderData.items,
    created_at: now.toISOString(),
    updated_at: now.toISOString()
  };

  if (isSupabaseConfigured() && supabase) {
    try {
      const { data, error } = await supabase
        .from('orders')
        .insert(newOrder)
        .select()
        .single();
      if (!error && data) return data as Order;
    } catch (err) {
      console.error('Supabase create order error:', err);
    }
  }

  const orders = await getOrders();
  const updatedOrders = [newOrder, ...orders];
  setLocalData(ORDERS_STORAGE_KEY, updatedOrders);
  return newOrder;
}

export async function updateOrderStatusDetailed(
  orderId: string,
  newStatus: OrderStatus,
  note?: string,
  carrierName?: string,
  trackingCode?: string
): Promise<Order | null> {
  const orders = await getOrders();
  const targetIndex = orders.findIndex(o => o.id === orderId || o.code === orderId);
  if (targetIndex === -1) return null;

  const order = orders[targetIndex];
  const now = new Date().toISOString();

  // Find step metadata
  const meta = TRACKING_STEPS_META.find(s => s.status === newStatus);
  const title = meta?.title || (newStatus === 'cancelled' ? 'Đã hủy đơn hàng' : 'Cập nhật trạng thái');
  const description = note || meta?.defaultDesc || 'Đơn hàng đã được cập nhật tiến trình.';

  // Build new history item
  const newHistoryItem = {
    status: newStatus,
    title,
    description,
    updated_at: now,
    note
  };

  // Check if status is already in history to update or append
  const updatedHistory = [...order.status_history, newHistoryItem];

  const updatedOrder: Order = {
    ...order,
    status: newStatus,
    carrier_name: carrierName || order.carrier_name,
    tracking_code: trackingCode || order.tracking_code,
    status_history: updatedHistory,
    updated_at: now
  };

  // If delivered and payment was COD, also mark payment as paid if customer accepted
  if (newStatus === 'delivered' && order.payment_method === 'COD' && order.payment_status === 'pending') {
    updatedOrder.payment_status = 'paid';
    updatedOrder.payment_verified_at = now;
    updatedOrder.payment_note = 'Đã thu tiền mặt COD khi giao giày thành công';
  }

  if (isSupabaseConfigured() && supabase) {
    try {
      await supabase.from('orders').upsert(updatedOrder);
    } catch (err) {
      console.error('Supabase update status error:', err);
    }
  }

  orders[targetIndex] = updatedOrder;
  setLocalData(ORDERS_STORAGE_KEY, orders);
  return updatedOrder;
}

export async function updateOrderStatus(orderId: string, status: OrderStatus): Promise<boolean> {
  const res = await updateOrderStatusDetailed(orderId, status);
  return !!res;
}

export async function cancelOrder(orderId: string, reason?: string): Promise<Order | null> {
  const cancelNote = reason ? `Khách hàng hủy đơn - Lý do: ${reason}` : 'Khách hàng yêu cầu hủy đơn hàng.';
  return await updateOrderStatusDetailed(orderId, 'cancelled', cancelNote);
}

export async function updatePaymentStatus(
  orderId: string,
  paymentStatus: PaymentStatus,
  note?: string
): Promise<Order | null> {
  const orders = await getOrders();
  const targetIndex = orders.findIndex(o => o.id === orderId || o.code === orderId);
  if (targetIndex === -1) return null;

  const order = orders[targetIndex];
  const now = new Date().toISOString();

  const updatedOrder: Order = {
    ...order,
    payment_status: paymentStatus,
    payment_verified_at: paymentStatus === 'paid' ? now : order.payment_verified_at,
    payment_note: note || (paymentStatus === 'paid' ? 'Admin đã kiểm tra giao dịch và xác nhận thanh toán' : 'Giao dịch chuyển khoản thất bại/hủy'),
    updated_at: now
  };

  if (isSupabaseConfigured() && supabase) {
    try {
      await supabase.from('orders').upsert(updatedOrder);
    } catch (err) {
      console.error('Supabase update payment error:', err);
    }
  }

  orders[targetIndex] = updatedOrder;
  setLocalData(ORDERS_STORAGE_KEY, orders);
  return updatedOrder;
}

// ========================
// REVIEWS & RATING OPERATIONS
// ========================
export async function getReviews(productId?: string): Promise<Review[]> {
  if (isSupabaseConfigured() && supabase) {
    try {
      let query = supabase.from('reviews').select('*').order('created_at', { ascending: false });
      if (productId) query = query.eq('product_id', productId);
      const { data, error } = await query;
      if (!error && data && data.length > 0) return data as Review[];
    } catch (err) {
      console.warn('Supabase reviews fetch failed:', err);
    }
  }

  const local = getLocalData<Review[]>(REVIEWS_STORAGE_KEY, []);
  const allReviews = local.length > 0 ? local : INITIAL_REVIEWS;
  if (local.length === 0) {
    setLocalData(REVIEWS_STORAGE_KEY, INITIAL_REVIEWS);
  }

  if (productId) {
    return allReviews.filter(r => r.product_id === productId && r.is_approved);
  }
  return allReviews.filter(r => r.is_approved);
}

export async function getAllReviews(): Promise<Review[]> {
  const local = getLocalData<Review[]>(REVIEWS_STORAGE_KEY, []);
  if (local.length > 0) return local;
  setLocalData(REVIEWS_STORAGE_KEY, INITIAL_REVIEWS);
  return INITIAL_REVIEWS;
}

export async function saveReview(review: Omit<Review, 'id' | 'created_at'> & { id?: string }): Promise<Review> {
  const now = new Date().toISOString();
  const allReviews = await getAllReviews();

  let finalReview: Review;

  if (review.id) {
    const existingIndex = allReviews.findIndex(r => r.id === review.id);
    if (existingIndex > -1) {
      finalReview = {
        ...allReviews[existingIndex],
        ...review,
        id: review.id,
        updated_at: now
      };
      allReviews[existingIndex] = finalReview;
    } else {
      finalReview = {
        ...review,
        id: review.id,
        created_at: now
      };
      allReviews.unshift(finalReview);
    }
  } else {
    // Check if user already reviewed this product
    const existingIndex = allReviews.findIndex(
      r => r.product_id === review.product_id && (r.user_id === review.user_id || (review.order_id && r.order_id === review.order_id))
    );

    if (existingIndex > -1) {
      finalReview = {
        ...allReviews[existingIndex],
        ...review,
        id: allReviews[existingIndex].id,
        updated_at: now
      };
      allReviews[existingIndex] = finalReview;
    } else {
      finalReview = {
        ...review,
        id: `rev-${Date.now().toString(36)}${Math.random().toString(36).substring(2, 5)}`,
        created_at: now
      };
      allReviews.unshift(finalReview);
    }
  }

  if (isSupabaseConfigured() && supabase) {
    try {
      await supabase.from('reviews').upsert(finalReview);
    } catch (err) {
      console.error('Supabase review save error:', err);
    }
  }

  setLocalData(REVIEWS_STORAGE_KEY, allReviews);
  return finalReview;
}

export async function replyToReview(reviewId: string, replyText: string): Promise<boolean> {
  const allReviews = await getAllReviews();
  const target = allReviews.find(r => r.id === reviewId);
  if (!target) return false;

  target.admin_reply = {
    author: '👑 Chủ Cửa Hàng (Tri) • NIKE FOOTBALL STORE',
    reply: replyText.trim(),
    created_at: new Date().toISOString()
  };

  if (isSupabaseConfigured() && supabase) {
    try {
      await supabase.from('reviews').upsert(target);
    } catch (err) {
      console.error('Supabase review reply error:', err);
    }
  }

  setLocalData(REVIEWS_STORAGE_KEY, allReviews);
  return true;
}

export async function deleteReview(reviewId: string): Promise<boolean> {
  const allReviews = await getAllReviews();
  const filtered = allReviews.filter(r => r.id !== reviewId);
  setLocalData(REVIEWS_STORAGE_KEY, filtered);
  return true;
}

export async function canUserReviewProduct(
  userIdOrPhone: string,
  productId: string
): Promise<{ canReview: boolean; matchingOrder?: Order; existingReview?: Review }> {
  if (!userIdOrPhone) return { canReview: false };

  const [orders, reviews] = await Promise.all([getOrders(), getAllReviews()]);
  const cleanId = userIdOrPhone.trim().toLowerCase();

  // Find delivered order containing this product
  const matchingOrder = orders.find(o => 
    o.status === 'delivered' &&
    ((o.user_id && o.user_id.toLowerCase() === cleanId) || o.phone.replace(/\s+/g, '') === cleanId.replace(/\s+/g, '')) &&
    o.items.some(item => item.product_id === productId)
  );

  if (!matchingOrder) {
    return { canReview: false };
  }

  const existingReview = reviews.find(r => 
    r.product_id === productId && 
    (r.user_id === userIdOrPhone || (r.order_id && r.order_id === matchingOrder.id))
  );

  return { canReview: true, matchingOrder, existingReview };
}

// ========================
// CUSTOMER / USER PROFILES
// ========================
export async function getCustomers(): Promise<UserProfile[]> {
  if (isSupabaseConfigured() && supabase) {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error && data) return data as UserProfile[];
    } catch (err) {
      console.warn('Supabase profiles fetch failed:', err);
    }
  }

  const local = getLocalData<UserProfile[]>(USERS_STORAGE_KEY, []);
  if (local.length > 0) return local;
  setLocalData(USERS_STORAGE_KEY, INITIAL_USERS);
  return INITIAL_USERS;
}

export async function saveUserProfile(profile: UserProfile): Promise<void> {
  if (isSupabaseConfigured() && supabase) {
    try {
      await supabase.from('profiles').upsert(profile);
    } catch (err) {
      console.error('Supabase profile save error:', err);
    }
  }

  const users = await getCustomers();
  const index = users.findIndex(u => u.id === profile.id || u.email === profile.email);
  let updatedUsers: UserProfile[];
  if (index >= 0) {
    updatedUsers = [...users];
    updatedUsers[index] = { ...updatedUsers[index], ...profile };
  } else {
    updatedUsers = [profile, ...users];
  }
  setLocalData(USERS_STORAGE_KEY, updatedUsers);
}

// ========================
// AI CHAT & CUSTOMER INQUIRIES (ĐỒNG BỘ VỀ ACC CHỦ)
// ========================
export async function getChatInquiries(): Promise<ChatInquiry[]> {
  const local = getLocalData<ChatInquiry[]>(CHAT_INQUIRIES_STORAGE_KEY, []);
  if (local.length > 0) return local;
  setLocalData(CHAT_INQUIRIES_STORAGE_KEY, INITIAL_CHAT_INQUIRIES);
  return INITIAL_CHAT_INQUIRIES;
}

export async function saveChatInquiry(inquiry: ChatInquiry): Promise<void> {
  const all = await getChatInquiries();
  const index = all.findIndex((i) => i.id === inquiry.id || (i.session_id && i.session_id === inquiry.session_id));
  let updated: ChatInquiry[];
  if (index >= 0) {
    updated = [...all];
    updated[index] = {
      ...updated[index],
      ...inquiry,
      updated_at: new Date().toISOString(),
    };
  } else {
    updated = [inquiry, ...all];
  }
  setLocalData(CHAT_INQUIRIES_STORAGE_KEY, updated);
}

export async function updateInquiryStatus(
  inquiryId: string,
  status: 'pending' | 'resolved' | 'owner_replied',
  ownerNotes?: string
): Promise<boolean> {
  const all = await getChatInquiries();
  const index = all.findIndex((i) => i.id === inquiryId);
  if (index === -1) return false;

  const updated = [...all];
  updated[index] = {
    ...updated[index],
    status,
    owner_notes: ownerNotes !== undefined ? ownerNotes : updated[index].owner_notes,
    updated_at: new Date().toISOString(),
  };

  setLocalData(CHAT_INQUIRIES_STORAGE_KEY, updated);
  return true;
}

export async function deleteChatInquiry(inquiryId: string): Promise<boolean> {
  const all = await getChatInquiries();
  const filtered = all.filter((i) => i.id !== inquiryId);
  setLocalData(CHAT_INQUIRIES_STORAGE_KEY, filtered);
  return true;
}

