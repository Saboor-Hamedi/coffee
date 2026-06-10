-- Supabase Schema and Roles Setup
-- Run this in your Supabase SQL Editor once you have created a project.

-- 1. Create a Custom Enum for Roles
CREATE TYPE user_role AS ENUM ('admin', 'manager', 'customer');

-- 2. Create an Extended Users Table (Optional, if you want custom data linked to Supabase Auth)
CREATE TABLE public.user_profiles (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  full_name TEXT,
  phone_number TEXT,
  role user_role DEFAULT 'customer'::user_role,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS for user_profiles
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own profile."
  ON public.user_profiles FOR SELECT
  USING ( auth.uid() = id );

CREATE POLICY "Users can insert their own profile."
  ON public.user_profiles FOR INSERT
  WITH CHECK ( auth.uid() = id );

CREATE POLICY "Users can update their own profile."
  ON public.user_profiles FOR UPDATE
  USING ( auth.uid() = id );

-- Helper function to safely check role without triggering infinite recursion
CREATE OR REPLACE FUNCTION public.get_auth_role()
RETURNS text AS $$
  SELECT role::text FROM public.user_profiles WHERE id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER;

CREATE POLICY "Admins can view all profiles."
  ON public.user_profiles FOR SELECT
  USING ( public.get_auth_role() IN ('admin', 'manager') );

-- 3. Create Orders Table
CREATE TABLE public.orders (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id), -- nullable, in case of guest checkout
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  shipping_address TEXT NOT NULL,
  courier TEXT NOT NULL, -- e.g., 'JNE', 'Lion Parcel'
  total_amount NUMERIC NOT NULL,
  payment_method TEXT DEFAULT 'VA',
  payment_status TEXT DEFAULT 'Awaiting Payment', -- 'Awaiting Payment', 'Paid', 'Failed'
  order_status TEXT DEFAULT 'Pending', -- 'Pending', 'Processing', 'Shipped', 'Delivered'
  items JSONB NOT NULL, -- Stores array of cart items
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS for orders
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

-- Customers can view their own orders
CREATE POLICY "Users can view their own orders."
  ON public.orders FOR SELECT
  USING ( auth.uid() = user_id );

-- Admins and Managers can view all orders
CREATE POLICY "Admins and managers can view all orders."
  ON public.orders FOR SELECT
  USING ( 
    EXISTS (
      SELECT 1 FROM public.user_profiles WHERE id = auth.uid() AND role IN ('admin', 'manager')
    )
  );

-- Admins and Managers can update orders
CREATE POLICY "Admins and managers can update orders."
  ON public.orders FOR UPDATE
  USING ( 
    EXISTS (
      SELECT 1 FROM public.user_profiles WHERE id = auth.uid() AND role IN ('admin', 'manager')
    )
  );

-- Anyone can insert an order (Guest checkout or logged in)
CREATE POLICY "Anyone can insert orders."
  ON public.orders FOR INSERT
  WITH CHECK (true);
CREATE EXTENSION IF NOT EXISTS pg_cron;
-- 4. Automated Cleanup using pg_cron (Optional, must be run as superuser in Supabase SQL editor)
-- This deletes any orders that are 'Awaiting Payment' and older than 24 hours.
-- First, ensure pg_cron is enabled: CREATE EXTENSION IF NOT EXISTS pg_cron;
SELECT cron.schedule(
  'delete-expired-orders', -- job name
  '0 * * * *',             -- run every hour at minute 0
  $$
    DELETE FROM public.orders 
    WHERE payment_status = 'Awaiting Payment' 
      AND created_at < NOW() - INTERVAL '24 hours';
  $$
);


-- Create a secure function for guests to fetch their specific order by ID
CREATE OR REPLACE FUNCTION public.get_order_details(p_order_id UUID)
RETURNS SETOF public.orders AS $$
  SELECT * FROM public.orders WHERE id = p_order_id;
$$ LANGUAGE sql SECURITY DEFINER;

-- 5. RPC Function for Partial Order Search (Required for searching UUIDs)
CREATE OR REPLACE FUNCTION public.search_orders(search_term TEXT)
RETURNS SETOF public.orders AS $$
  SELECT *
  FROM public.orders
  WHERE 
    id::text ILIKE '%' || search_term || '%'
    OR customer_name ILIKE '%' || search_term || '%'
    OR customer_phone ILIKE '%' || search_term || '%';
$$ LANGUAGE sql SECURITY DEFINER;


-- =======================================================
-- 6. PRODUCTS TABLE (Dynamic Menu)
-- =======================================================
CREATE TABLE IF NOT EXISTS public.products (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    price TEXT NOT NULL,
    image_url TEXT,
    aos_delay TEXT DEFAULT '100',
    is_available BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

-- Product Policies
-- Anyone can view available products
CREATE POLICY "Products are viewable by everyone" ON public.products
    FOR SELECT USING (true);

-- Only admins and managers can modify products
CREATE POLICY "Admins and managers can insert products" ON public.products
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.user_profiles
            WHERE id = auth.uid() AND role IN ('admin', 'manager')
        )
    );

CREATE POLICY "Admins and managers can update products" ON public.products
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM public.user_profiles
            WHERE id = auth.uid() AND role IN ('admin', 'manager')
        )
    );

CREATE POLICY "Admins and managers can delete products" ON public.products
    FOR DELETE USING (
        EXISTS (
            SELECT 1 FROM public.user_profiles
            WHERE id = auth.uid() AND role IN ('admin', 'manager')
        )
    );

-- Insert initial static data into products table (so the storefront doesn't break)
INSERT INTO public.products (name, description, price, image_url, aos_delay)
VALUES
  ('Espresso', 'Bold, concentrated flavor with a smooth crema finish.', 'Rp 55.000', '/coffee2.png', '100'),
  ('Americano', 'Clean and balanced taste with a lighter, longer sip.', 'Rp 65.000', '/coffee-white.png', '300'),
  ('Cappuccino', 'Velvety milk foam layered over rich, aromatic espresso.', 'Rp 75.000', '/coffee2.png', '500')
ON CONFLICT DO NOTHING;



-- Create a public bucket for product images
INSERT INTO storage.buckets (id, name, public) 
VALUES ('products', 'products', true);

-- Allow public access to view the images
CREATE POLICY "Public Access" 
ON storage.objects FOR SELECT 
USING (bucket_id = 'products');

-- Allow authenticated admins to upload images
CREATE POLICY "Auth Insert" 
ON storage.objects FOR INSERT 
WITH CHECK (
    bucket_id = 'products' 
    AND auth.role() = 'authenticated'
);

-- =======================================================
-- 7. BLOGS TABLE (CMS)
-- =======================================================
CREATE TABLE IF NOT EXISTS public.blogs (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    excerpt TEXT NOT NULL,
    content TEXT NOT NULL,
    image_url TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE public.blogs ENABLE ROW LEVEL SECURITY;

-- Blog Policies
-- Anyone can view blogs
CREATE POLICY "Blogs are viewable by everyone" ON public.blogs
    FOR SELECT USING (true);

-- Only admins and managers can modify blogs
CREATE POLICY "Admins and managers can insert blogs" ON public.blogs
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.user_profiles
            WHERE id = auth.uid() AND role IN ('admin', 'manager')
        )
    );

CREATE POLICY "Admins and managers can update blogs" ON public.blogs
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM public.user_profiles
            WHERE id = auth.uid() AND role IN ('admin', 'manager')
        )
    );

CREATE POLICY "Admins and managers can delete blogs" ON public.blogs
    FOR DELETE USING (
        EXISTS (
            SELECT 1 FROM public.user_profiles
            WHERE id = auth.uid() AND role IN ('admin', 'manager')
        )
    );

-- Create a public bucket for blog images
INSERT INTO storage.buckets (id, name, public) 
VALUES ('blogs', 'blogs', true)
ON CONFLICT DO NOTHING;

-- Allow public access to view the blog images
CREATE POLICY "Public Access Blogs" 
ON storage.objects FOR SELECT 
USING (bucket_id = 'blogs');

-- Allow authenticated users to upload blog images
CREATE POLICY "Auth Insert Blogs" 
ON storage.objects FOR INSERT 
WITH CHECK (
    bucket_id = 'blogs' 
    AND auth.role() = 'authenticated'
);
