export type ProductCategory = 'all' | 'mercurial' | 'phantom' | 'tiempo' | 'tf' | 'fg';

export interface Product {
  id: string;
  code: string; // Mã sản phẩm (SKU)
  name: string;
  slug: string;
  category: 'mercurial' | 'phantom' | 'tiempo' | 'tf' | 'fg';
  ground_type: 'TF' | 'FG'; // TF: Sân cỏ nhân tạo, FG: Sân cỏ tự nhiên
  price: number;
  original_price: number;
  discount: number;
  description: string;
  features: string[];
  images: string[];
  sizes: number[]; // e.g. [38, 38.5, 39, 40, 40.5, 41, 42, 42.5, 43, 44]
  out_of_stock_sizes?: number[]; // Size hết hàng
  stock: number;
  is_featured?: boolean;
  is_new?: boolean;
  is_bestseller?: boolean;
  rating: number;
  reviews_count: number;
  colorway?: string;
  created_at?: string;
}

export interface CartItem {
  id: string; // product_id + size + colorway
  product: Product;
  size: number;
  colorway?: string;
  quantity: number;
}

// 7 giai đoạn giao hàng theo đúng yêu cầu
export type OrderStatus =
  | 'placed'             // 1. Đơn hàng đã được đặt
  | 'confirmed'          // 2. Cửa hàng đã xác nhận đơn
  | 'preparing'          // 3. Đang chuẩn bị hàng
  | 'dispatched'         // 4. Đã bàn giao cho đơn vị vận chuyển
  | 'in_transit'         // 5. Đang vận chuyển
  | 'out_for_delivery'   // 6. Đang giao đến khách hàng
  | 'delivered'          // 7. Giao hàng thành công
  | 'cancelled';         // Đã hủy

export type PaymentMethod = 'COD' | 'BANKING';

export type PaymentStatus = 'pending' | 'paid' | 'failed';

export interface OrderTrackingStep {
  status: OrderStatus;
  title: string;
  description: string;
  updated_at: string;
  location?: string;
  note?: string;
}

export interface OrderItem {
  product_id: string;
  name: string;
  code?: string;
  price: number;
  size: number;
  colorway?: string;
  quantity: number;
  image: string;
}

export interface Order {
  id: string;
  code: string; // Mã đơn hàng dễ nhớ (e.g. NF26-8924)
  user_id?: string | null;
  customer_name: string;
  phone: string;
  address: string;
  note?: string;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  payment_verified_at?: string;
  payment_note?: string;
  shipping_fee: number;
  discount_amount?: number;
  total_amount: number;
  status: OrderStatus;
  carrier_name?: string; // Tên ĐVVC (GHN, Viettel Post, v.v.)
  tracking_code?: string; // Mã vận đơn
  status_history: OrderTrackingStep[];
  items: OrderItem[];
  created_at: string;
  updated_at?: string;
}

export interface Review {
  id: string;
  product_id: string;
  product_slug?: string;
  product_name: string;
  product_image?: string;
  order_id?: string;
  order_code?: string;
  user_id: string;
  user_name: string;
  user_email?: string;
  rating: number; // 1-5
  comment: string;
  images?: string[]; // Ảnh feedback thực tế
  size_purchased?: number;
  colorway_purchased?: string;
  is_verified_buyer: boolean; // "Đã mua hàng"
  is_approved: boolean;
  created_at: string;
  updated_at?: string;
  admin_reply?: {
    reply: string;
    created_at: string;
    author: string;
  };
}

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  phone?: string;
  address?: string;
  role: 'customer' | 'admin';
  created_at?: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai' | 'owner';
  text: string;
  timestamp: string;
  quick_actions?: { label: string; action: string }[];
}

export interface ChatInquiry {
  id: string;
  session_id: string;
  customer_name?: string;
  customer_phone?: string;
  customer_email?: string;
  topic: 'size_consulting' | 'order_problem' | 'product_inquiry' | 'exchange_return' | 'general';
  topic_label: string;
  last_message: string;
  messages: ChatMessage[];
  status: 'pending' | 'resolved' | 'owner_replied';
  created_at: string;
  updated_at: string;
  owner_notes?: string;
}

