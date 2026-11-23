-- ========================================================
-- NIKE FOOTBALL STORE - SUPABASE DATABASE SCHEMA
-- ========================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. PROFILES (Khách hàng & Quản trị viên)
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text not null,
  full_name text not null,
  phone text,
  address text,
  role text default 'customer' check (role in ('customer', 'admin')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS for profiles
alter table public.profiles enable row level security;

create policy "Public profiles are viewable by everyone." on public.profiles
  for select using (true);

create policy "Users can update own profile." on public.profiles
  for update using (auth.uid() = id);

create policy "Admins can update any profile." on public.profiles
  for all using (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid() and profiles.role = 'admin'
    )
  );

-- 2. PRODUCTS (Sản phẩm giày bóng đá)
create table if not exists public.products (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  slug text unique not null,
  category text not null check (category in ('mercurial', 'phantom', 'tiempo', 'air')),
  price numeric not null check (price >= 0),
  original_price numeric not null check (original_price >= price),
  discount integer default 0,
  description text not null,
  features text[] default '{}',
  images text[] not null,
  sizes integer[] not null default '{39, 40, 41, 42, 43, 44, 45}',
  stock integer default 50 check (stock >= 0),
  is_featured boolean default false,
  is_new boolean default false,
  is_bestseller boolean default false,
  rating numeric default 5.0,
  reviews_count integer default 12,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS for products
alter table public.products enable row level security;

create policy "Products are viewable by everyone." on public.products
  for select using (true);

create policy "Only admins can insert/update/delete products" on public.products
  for all using (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid() and profiles.role = 'admin'
    )
  );

-- 3. ORDERS (Đơn hàng)
create table if not exists public.orders (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete set null,
  customer_name text not null,
  phone text not null,
  address text not null,
  note text,
  payment_method text default 'COD' check (payment_method in ('COD', 'BANKING')),
  total_amount numeric not null check (total_amount >= 0),
  status text default 'pending' check (status in ('pending', 'processing', 'shipping', 'completed', 'cancelled')),
  items jsonb not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS for orders
alter table public.orders enable row level security;

create policy "Users can view their own orders" on public.orders
  for select using (auth.uid() = user_id or auth.uid() is null);

create policy "Anyone can insert an order" on public.orders
  for insert with check (true);

create policy "Admins can update and manage all orders" on public.orders
  for all using (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid() and profiles.role = 'admin'
    )
  );

-- Trigger to create profile when auth.user signs up
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    case 
      when new.email like 'admin%' or new.email = 'admin@nikefootball.vn' then 'admin'
      else 'customer'
    end
  );
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
