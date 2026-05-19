-- ==========================================
-- ZEENVARO DATABASE HARDENED RLS POLICIES
-- Run this in your Supabase SQL Editor to secure the entire database
-- ==========================================

-- 1. Helper function to check if a user is a super admin
-- Uses SECURITY DEFINER to bypass RLS policies on admin_profiles to prevent recursion
CREATE OR REPLACE FUNCTION public.is_super_admin(user_id uuid)
RETURNS boolean SECURITY DEFINER AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.admin_profiles
    WHERE auth_user_id = user_id 
      AND (role = 'super_admin' OR role = 'Super Admin') 
      AND status = 'active'
  );
END;
$$ LANGUAGE plpgsql;

-- 2. Helper function to check if a user is an active admin (manager, content_editor, support_agent, super_admin)
-- Uses SECURITY DEFINER to bypass RLS policies to prevent recursion
CREATE OR REPLACE FUNCTION public.is_admin(user_id uuid)
RETURNS boolean SECURITY DEFINER AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.admin_profiles
    WHERE auth_user_id = user_id AND status = 'active'
  );
END;
$$ LANGUAGE plpgsql;

-- ==========================================
-- A. ADMIN TABLES POLICIES
-- ==========================================

-- Drop existing weak policies on admin_profiles
DROP POLICY IF EXISTS "Allow read for active auth users" ON public.admin_profiles;
DROP POLICY IF EXISTS "Allow insert during initial admin creation" ON public.admin_profiles;
DROP POLICY IF EXISTS "Allow update for matching admin profiles" ON public.admin_profiles;
DROP POLICY IF EXISTS "Allow deletes for admin profiles" ON public.admin_profiles;
DROP POLICY IF EXISTS "Allow read for authenticated users" ON public.admin_profiles;
DROP POLICY IF EXISTS "Allow insert for bootstrap or super admins" ON public.admin_profiles;
DROP POLICY IF EXISTS "Allow update for self or super admins" ON public.admin_profiles;
DROP POLICY IF EXISTS "Allow deletes for super admins only" ON public.admin_profiles;
DROP POLICY IF EXISTS "Allow read for authenticated users or invited admins" ON public.admin_profiles;

-- Create hardened policies on admin_profiles
CREATE POLICY "Allow read for authenticated users or invited admins" 
ON public.admin_profiles FOR SELECT 
USING (
  auth.role() = 'authenticated'
  OR auth_user_id IS NULL
);

CREATE POLICY "Allow insert for bootstrap or super admins" 
ON public.admin_profiles FOR INSERT 
WITH CHECK (
  (NOT EXISTS (SELECT 1 FROM public.admin_profiles)) 
  OR public.is_super_admin(auth.uid())
);

CREATE POLICY "Allow update for self or super admins" 
ON public.admin_profiles FOR UPDATE 
USING (
  (auth_user_id::text = auth.uid()::text) 
  OR (auth_user_id IS NULL AND email = auth.jwt()->>'email')
  OR public.is_super_admin(auth.uid())
)
WITH CHECK (
  (auth_user_id::text = auth.uid()::text) 
  OR public.is_super_admin(auth.uid())
);

CREATE POLICY "Allow deletes for super admins only" 
ON public.admin_profiles FOR DELETE 
USING (public.is_super_admin(auth.uid()));


-- Drop existing weak policies on admin_permissions
DROP POLICY IF EXISTS "Allow reading permissions to authenticated users" ON public.admin_permissions;
DROP POLICY IF EXISTS "Allow writing permissions" ON public.admin_permissions;
DROP POLICY IF EXISTS "Allow read permissions for authenticated users" ON public.admin_permissions;
DROP POLICY IF EXISTS "Allow write permissions for super admins only" ON public.admin_permissions;

-- Create hardened policies on admin_permissions
CREATE POLICY "Allow read permissions for authenticated users" 
ON public.admin_permissions FOR SELECT 
USING (auth.role() = 'authenticated');

CREATE POLICY "Allow write permissions for super admins only" 
ON public.admin_permissions FOR ALL 
USING (public.is_super_admin(auth.uid()))
WITH CHECK (public.is_super_admin(auth.uid()));


-- Drop existing policies on admin_activity_logs
DROP POLICY IF EXISTS "Allow writing activity logs" ON public.admin_activity_logs;
DROP POLICY IF EXISTS "Allow reading activity logs" ON public.admin_activity_logs;
DROP POLICY IF EXISTS "Allow read activity logs for super admins only" ON public.admin_activity_logs;
DROP POLICY IF EXISTS "Allow insert activity logs for authenticated users" ON public.admin_activity_logs;

-- Create hardened policies on admin_activity_logs
CREATE POLICY "Allow read activity logs for super admins only" 
ON public.admin_activity_logs FOR SELECT 
USING (public.is_super_admin(auth.uid()));

CREATE POLICY "Allow insert activity logs for authenticated users" 
ON public.admin_activity_logs FOR INSERT 
WITH CHECK (auth.role() = 'authenticated');


-- ==========================================
-- B. STOREFRONT E-COMMERCE TABLES POLICIES
-- ==========================================

-- Drop existing loose storefront policies
DROP POLICY IF EXISTS "Admin full products" ON public.products;
DROP POLICY IF EXISTS "Admin full orders" ON public.orders;
DROP POLICY IF EXISTS "Admin full order_items" ON public.order_items;
DROP POLICY IF EXISTS "Admin full settings" ON public.settings;
DROP POLICY IF EXISTS "Admin full content" ON public.content;
DROP POLICY IF EXISTS "Admin full shipping_zones" ON public.shipping_zones;
DROP POLICY IF EXISTS "Admin full shipping_cities" ON public.shipping_cities;
DROP POLICY IF EXISTS "Admin full payment_methods" ON public.payment_methods;
DROP POLICY IF EXISTS "Admin full payment_settings" ON public.payment_settings;
DROP POLICY IF EXISTS "Admin full reviews" ON public.reviews;
DROP POLICY IF EXISTS "Admin full blog_posts" ON public.blog_posts;
DROP POLICY IF EXISTS "Admin full customers" ON public.customers;
DROP POLICY IF EXISTS "Admin full coupons" ON public.coupons;
DROP POLICY IF EXISTS "Admin full bundles" ON public.bundles;
DROP POLICY IF EXISTS "Admin full bundle_items" ON public.bundle_items;

DROP POLICY IF EXISTS "Public read orders" ON public.orders;
DROP POLICY IF EXISTS "Public read order_items" ON public.order_items;
DROP POLICY IF EXISTS "Public read customers" ON public.customers;

-- Create hardened storefront policies using the is_admin(auth.uid()) verification
-- 1. Products
CREATE POLICY "Admin full products" ON public.products FOR ALL USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));

-- 2. Orders
CREATE POLICY "Admin full orders" ON public.orders FOR ALL USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));
CREATE POLICY "Admin read orders" ON public.orders FOR SELECT USING (public.is_admin(auth.uid()));

-- 3. Order Items
CREATE POLICY "Admin full order_items" ON public.order_items FOR ALL USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));
CREATE POLICY "Admin read order_items" ON public.order_items FOR SELECT USING (public.is_admin(auth.uid()));

-- 4. Settings
CREATE POLICY "Admin full settings" ON public.settings FOR ALL USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));

-- 5. Content
CREATE POLICY "Admin full content" ON public.content FOR ALL USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));

-- 6. Shipping Zones
CREATE POLICY "Admin full shipping_zones" ON public.shipping_zones FOR ALL USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));

-- 7. Shipping Cities
CREATE POLICY "Admin full shipping_cities" ON public.shipping_cities FOR ALL USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));

-- 8. Payment Methods
CREATE POLICY "Admin full payment_methods" ON public.payment_methods FOR ALL USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));

-- 9. Payment Settings
CREATE POLICY "Admin full payment_settings" ON public.payment_settings FOR ALL USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));

-- 10. Reviews
CREATE POLICY "Admin full reviews" ON public.reviews FOR ALL USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));

-- 11. Blog Posts
CREATE POLICY "Admin full blog_posts" ON public.blog_posts FOR ALL USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));

-- 12. Customers
CREATE POLICY "Admin full customers" ON public.customers FOR ALL USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));
CREATE POLICY "Admin read customers" ON public.customers FOR SELECT USING (public.is_admin(auth.uid()));

-- 13. Coupons
CREATE POLICY "Admin full coupons" ON public.coupons FOR ALL USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));

-- 14. Bundles
CREATE POLICY "Admin full bundles" ON public.bundles FOR ALL USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));

-- 15. Bundle Items
CREATE POLICY "Admin full bundle_items" ON public.bundle_items FOR ALL USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));
