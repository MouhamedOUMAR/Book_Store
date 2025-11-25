-- ========================================
-- 🔐 SUPABASE AUTH INTEGRATION SETUP
-- ========================================
-- This script integrates your existing database with Supabase Authentication

-- ========================================
-- 👥 UPDATE EXISTING USERS TABLE
-- ========================================

-- Add auth_user_id column to link with Supabase auth.users
ALTER TABLE public.users 
ADD COLUMN IF NOT EXISTS auth_user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;

-- Create unique index on auth_user_id
CREATE UNIQUE INDEX IF NOT EXISTS idx_users_auth_user_id ON public.users(auth_user_id);

-- Add role column to users table for basic role management
ALTER TABLE public.users 
ADD COLUMN IF NOT EXISTS role TEXT DEFAULT 'user' CHECK (role IN ('user', 'admin'));

-- ========================================
-- 🛡️ ROW LEVEL SECURITY SETUP
-- ========================================

-- Enable RLS on existing tables
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.books ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

-- ========================================
-- 📋 RLS POLICIES FOR USERS TABLE
-- ========================================

-- Users can view and update their own profile
DROP POLICY IF EXISTS "Users can view own profile" ON public.users;
CREATE POLICY "Users can view own profile" ON public.users
  FOR SELECT USING (auth.uid() = auth_user_id);

DROP POLICY IF EXISTS "Users can update own profile" ON public.users;
CREATE POLICY "Users can update own profile" ON public.users
  FOR UPDATE USING (auth.uid() = auth_user_id);

-- Admins can view all users
DROP POLICY IF EXISTS "Admins can view all users" ON public.users;
CREATE POLICY "Admins can view all users" ON public.users
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.users u
      JOIN public.admin_users au ON u.id = au.user_id
      WHERE u.auth_user_id = auth.uid() AND au.is_active = true
    )
  );

-- ========================================
-- 📚 RLS POLICIES FOR BOOKS
-- ========================================

-- Public read access for books
DROP POLICY IF EXISTS "Anyone can view books" ON public.books;
CREATE POLICY "Anyone can view books" ON public.books
  FOR SELECT USING (true);

-- Only admins can modify books
DROP POLICY IF EXISTS "Admins can manage books" ON public.books;
CREATE POLICY "Admins can manage books" ON public.books
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.users u
      JOIN public.admin_users au ON u.id = au.user_id
      WHERE u.auth_user_id = auth.uid() AND au.is_active = true
    )
  );

-- ========================================
-- 📂 RLS POLICIES FOR CATEGORIES
-- ========================================

-- Public read access for categories
DROP POLICY IF EXISTS "Anyone can view categories" ON public.categories;
CREATE POLICY "Anyone can view categories" ON public.categories
  FOR SELECT USING (true);

-- Only admins can modify categories
DROP POLICY IF EXISTS "Admins can manage categories" ON public.categories;
CREATE POLICY "Admins can manage categories" ON public.categories
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.users u
      JOIN public.admin_users au ON u.id = au.user_id
      WHERE u.auth_user_id = auth.uid() AND au.is_active = true
    )
  );

-- ========================================
-- 🛒 RLS POLICIES FOR ORDERS
-- ========================================

-- Users can view their own orders
DROP POLICY IF EXISTS "Users can view own orders" ON public.orders;
CREATE POLICY "Users can view own orders" ON public.orders
  FOR SELECT USING (
    user_id IN (
      SELECT id FROM public.users WHERE auth_user_id = auth.uid()
    )
  );

-- Users can create orders
DROP POLICY IF EXISTS "Users can create orders" ON public.orders;
CREATE POLICY "Users can create orders" ON public.orders
  FOR INSERT WITH CHECK (
    user_id IN (
      SELECT id FROM public.users WHERE auth_user_id = auth.uid()
    )
  );

-- Admins can view all orders
DROP POLICY IF EXISTS "Admins can view all orders" ON public.orders;
CREATE POLICY "Admins can view all orders" ON public.orders
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.users u
      JOIN public.admin_users au ON u.id = au.user_id
      WHERE u.auth_user_id = auth.uid() AND au.is_active = true
    )
  );

-- Admins can update orders
DROP POLICY IF EXISTS "Admins can update orders" ON public.orders;
CREATE POLICY "Admins can update orders" ON public.orders
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.users u
      JOIN public.admin_users au ON u.id = au.user_id
      WHERE u.auth_user_id = auth.uid() AND au.is_active = true
    )
  );

-- ========================================
-- 📦 RLS POLICIES FOR ORDER ITEMS
-- ========================================

-- Users can view items from their own orders
DROP POLICY IF EXISTS "Users can view own order items" ON public.order_items;
CREATE POLICY "Users can view own order items" ON public.order_items
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.orders o
      JOIN public.users u ON o.user_id = u.id
      WHERE o.id = order_id AND u.auth_user_id = auth.uid()
    )
  );

-- Admins can view all order items
DROP POLICY IF EXISTS "Admins can view all order items" ON public.order_items;
CREATE POLICY "Admins can view all order items" ON public.order_items
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.users u
      JOIN public.admin_users au ON u.id = au.user_id
      WHERE u.auth_user_id = auth.uid() AND au.is_active = true
    )
  );

-- ========================================
-- ⭐ RLS POLICIES FOR REVIEWS
-- ========================================

-- Anyone can view reviews
DROP POLICY IF EXISTS "Anyone can view reviews" ON public.reviews;
CREATE POLICY "Anyone can view reviews" ON public.reviews
  FOR SELECT USING (true);

-- Users can create reviews
DROP POLICY IF EXISTS "Users can create reviews" ON public.reviews;
CREATE POLICY "Users can create reviews" ON public.reviews
  FOR INSERT WITH CHECK (
    user_id IN (
      SELECT id FROM public.users WHERE auth_user_id = auth.uid()
    )
  );

-- Users can update their own reviews
DROP POLICY IF EXISTS "Users can update own reviews" ON public.reviews;
CREATE POLICY "Users can update own reviews" ON public.reviews
  FOR UPDATE USING (
    user_id IN (
      SELECT id FROM public.users WHERE auth_user_id = auth.uid()
    )
  );

-- ========================================
-- 👑 RLS POLICIES FOR ADMIN USERS
-- ========================================

-- Only admins can view admin_users table
DROP POLICY IF EXISTS "Admins can view admin users" ON public.admin_users;
CREATE POLICY "Admins can view admin users" ON public.admin_users
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.users u
      JOIN public.admin_users au ON u.id = au.user_id
      WHERE u.auth_user_id = auth.uid() AND au.is_active = true
    )
  );

-- ========================================
-- 🔧 AUTHENTICATION FUNCTIONS
-- ========================================

-- Function to automatically create user profile when auth user is created
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  user_role TEXT := 'user';
BEGIN
  -- Check if this should be an admin user
  IF NEW.email LIKE '%admin%' OR 
     NEW.raw_user_meta_data->>'role' = 'admin' THEN
    user_role := 'admin';
  END IF;

  -- Insert into users table
  INSERT INTO public.users (auth_user_id, email, name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(
      NEW.raw_user_meta_data->>'name', 
      NEW.raw_user_meta_data->>'full_name',
      split_part(NEW.email, '@', 1)
    ),
    user_role
  );

  -- If admin, also add to admin_users table
  IF user_role = 'admin' THEN
    INSERT INTO public.admin_users (user_id, role, is_active)
    SELECT id, 'admin', true 
    FROM public.users 
    WHERE auth_user_id = NEW.id;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create user profile on signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ========================================
-- 🔍 HELPER FUNCTIONS
-- ========================================

-- Function to check if current user is admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.users u
    JOIN public.admin_users au ON u.id = au.user_id
    WHERE u.auth_user_id = auth.uid() AND au.is_active = true
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get current user profile
CREATE OR REPLACE FUNCTION public.get_current_user()
RETURNS TABLE(
  id UUID,
  email VARCHAR,
  name VARCHAR,
  phone VARCHAR,
  role TEXT,
  is_admin BOOLEAN
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    u.id,
    u.email,
    u.name,
    u.phone,
    u.role,
    EXISTS(
      SELECT 1 FROM public.admin_users au 
      WHERE au.user_id = u.id AND au.is_active = true
    ) as is_admin
  FROM public.users u
  WHERE u.auth_user_id = auth.uid();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ========================================
-- ✅ SETUP COMPLETE
-- ========================================

COMMENT ON FUNCTION public.handle_new_user() IS 'Automatically creates user profile when Supabase auth user is created';
COMMENT ON FUNCTION public.is_admin() IS 'Checks if current authenticated user is an admin';
COMMENT ON FUNCTION public.get_current_user() IS 'Returns current user profile with admin status';
