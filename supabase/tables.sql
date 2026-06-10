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

