-- ========================================================
-- NIKE FOOTBALL STORE - HỆ THỐNG CƠ SỞ DỮ LIỆU SUPABASE SQL
-- ========================================================

-- 1. BẢNG SẢN PHẨM (PRODUCTS)
CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  category TEXT NOT NULL,
  ground_type TEXT NOT NULL,
  price NUMERIC NOT NULL,
  original_price NUMERIC NOT NULL,
  discount NUMERIC DEFAULT 0,
  description TEXT,
  features JSONB DEFAULT '[]'::jsonb,
  images JSONB DEFAULT '[]'::jsonb,
  sizes JSONB DEFAULT '[38, 38.5, 39, 40, 40.5, 41, 42, 42.5, 43, 44]'::jsonb,
  out_of_stock_sizes JSONB DEFAULT '[]'::jsonb,
  stock INT DEFAULT 20,
  colorway TEXT,
  is_featured BOOLEAN DEFAULT true,
  is_new BOOLEAN DEFAULT false,
  is_bestseller BOOLEAN DEFAULT false,
  rating NUMERIC DEFAULT 5.0,
  reviews_count INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. BẢNG ĐƠN HÀNG (ORDERS)
CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  user_id TEXT,
  customer_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  address TEXT NOT NULL,
  note TEXT,
  payment_method TEXT NOT NULL, -- 'COD' hoặc 'BANKING'
  payment_status TEXT DEFAULT 'pending', -- 'pending', 'paid', 'failed'
  payment_verified_at TIMESTAMPTZ,
  payment_note TEXT,
  shipping_fee NUMERIC DEFAULT 0,
  discount_amount NUMERIC DEFAULT 0,
  total_amount NUMERIC NOT NULL,
  status TEXT DEFAULT 'placed', -- 'placed', 'confirmed', 'preparing', 'dispatched', 'in_transit', 'out_for_delivery', 'delivered', 'cancelled'
  carrier_name TEXT DEFAULT 'Giao Hàng Nhanh (GHN Express)',
  tracking_code TEXT,
  status_history JSONB DEFAULT '[]'::jsonb,
  items JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. BẢNG ĐÁNH GIÁ SẢN PHẨM (REVIEWS)
CREATE TABLE IF NOT EXISTS reviews (
  id TEXT PRIMARY KEY,
  product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  product_slug TEXT,
  product_name TEXT NOT NULL,
  product_image TEXT,
  order_id TEXT,
  order_code TEXT,
  user_id TEXT NOT NULL,
  user_name TEXT NOT NULL,
  user_email TEXT,
  rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT NOT NULL,
  images JSONB DEFAULT '[]'::jsonb,
  size_purchased NUMERIC,
  colorway_purchased TEXT,
  is_verified_buyer BOOLEAN DEFAULT true,
  is_approved BOOLEAN DEFAULT true,
  admin_reply JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. BẢNG THÔNG TIN KHÁCH HÀNG & QUẢN TRỊ (PROFILES)
CREATE TABLE IF NOT EXISTS profiles (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  phone TEXT,
  address TEXT,
  role TEXT DEFAULT 'customer', -- 'customer' hoặc 'admin'
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- MẪU TÀI KHOẢN ADMIN MẶC ĐỊNH
INSERT INTO profiles (id, email, full_name, phone, address, role)
VALUES ('admin-01', 'admin@nikefootball.vn', 'Quản Trị Viên Nike', '0909123456', 'Trụ sở Nike Football Store, TP.HCM', 'admin')
ON CONFLICT (id) DO NOTHING;
