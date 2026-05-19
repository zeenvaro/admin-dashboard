-- Create database schema for ZEENVARO admin system
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Table: admin_profiles
CREATE TABLE IF NOT EXISTS public.admin_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    auth_user_id UUID UNIQUE NOT NULL,
    full_name TEXT,
    email TEXT UNIQUE NOT NULL,
    role TEXT DEFAULT 'super_admin',
    status TEXT DEFAULT 'active',
    avatar_url TEXT,
    last_login TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table: admin_permissions
CREATE TABLE IF NOT EXISTS public.admin_permissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    role TEXT NOT NULL,
    module TEXT NOT NULL,
    can_view BOOLEAN DEFAULT FALSE,
    can_create BOOLEAN DEFAULT FALSE,
    can_edit BOOLEAN DEFAULT FALSE,
    can_delete BOOLEAN DEFAULT FALSE,
    can_export BOOLEAN DEFAULT FALSE,
    can_manage BOOLEAN DEFAULT FALSE,
    UNIQUE(role, module)
);

-- Table: admin_activity_logs
CREATE TABLE IF NOT EXISTS public.admin_activity_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    admin_id UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
    action TEXT,
    module TEXT,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_admin_profiles_auth_user_id ON public.admin_profiles(auth_user_id);
CREATE INDEX IF NOT EXISTS idx_admin_profiles_email ON public.admin_profiles(email);
CREATE INDEX IF NOT EXISTS idx_admin_permissions_role ON public.admin_permissions(role);
CREATE INDEX IF NOT EXISTS idx_admin_activity_logs_admin_id ON public.admin_activity_logs(admin_id);

-- Enable RLS
ALTER TABLE public.admin_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_activity_logs ENABLE ROW LEVEL SECURITY;

-- Helper function to check if user is a super admin without recursion
CREATE OR REPLACE FUNCTION public.is_super_admin(user_id uuid)
RETURNS boolean SECURITY DEFINER AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.admin_profiles
    WHERE auth_user_id = user_id 
      AND LOWER(role) = 'super_admin'
      AND status = 'active'
  );
END;
$$ LANGUAGE plpgsql;

-- Policies for admin_profiles
DROP POLICY IF EXISTS "Allow read for authenticated users or invited admins" ON public.admin_profiles;
CREATE POLICY "Allow read for authenticated users or invited admins" 
ON public.admin_profiles FOR SELECT 
USING (
  auth.role() = 'authenticated'
  OR auth_user_id IS NULL
);

DROP POLICY IF EXISTS "Allow insert for bootstrap or super admins" ON public.admin_profiles;
CREATE POLICY "Allow insert for bootstrap or super admins" 
ON public.admin_profiles FOR INSERT 
WITH CHECK (
  (NOT EXISTS (SELECT 1 FROM public.admin_profiles)) 
  OR public.is_super_admin(auth.uid())
);

DROP POLICY IF EXISTS "Allow update for self or super admins" ON public.admin_profiles;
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

DROP POLICY IF EXISTS "Allow deletes for super admins only" ON public.admin_profiles;
CREATE POLICY "Allow deletes for super admins only" 
ON public.admin_profiles FOR DELETE 
USING (public.is_super_admin(auth.uid()));

-- Policies for admin_permissions
DROP POLICY IF EXISTS "Allow read permissions for authenticated users" ON public.admin_permissions;
CREATE POLICY "Allow read permissions for authenticated users" 
ON public.admin_permissions FOR SELECT 
USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Allow write permissions for super admins only" ON public.admin_permissions;
CREATE POLICY "Allow write permissions for super admins only" 
ON public.admin_permissions FOR ALL 
USING (public.is_super_admin(auth.uid()))
WITH CHECK (public.is_super_admin(auth.uid()));

-- Policies for admin_activity_logs
DROP POLICY IF EXISTS "Allow insert activity logs for authenticated users" ON public.admin_activity_logs;
CREATE POLICY "Allow insert activity logs for authenticated users" 
ON public.admin_activity_logs FOR INSERT 
WITH CHECK (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Allow read activity logs for super admins only" ON public.admin_activity_logs;
CREATE POLICY "Allow read activity logs for super admins only" 
ON public.admin_activity_logs FOR SELECT 
USING (public.is_super_admin(auth.uid()));

-- Insert default permissions
DELETE FROM public.admin_permissions;

INSERT INTO public.admin_permissions (role, module, can_view, can_create, can_edit, can_delete, can_export, can_manage) VALUES
-- super_admin permissions (full access to all modules)
('super_admin', 'dashboard', true, true, true, true, true, true),
('super_admin', 'orders', true, true, true, true, true, true),
('super_admin', 'products', true, true, true, true, true, true),
('super_admin', 'bundles', true, true, true, true, true, true),
('super_admin', 'customers', true, true, true, true, true, true),
('super_admin', 'reviews', true, true, true, true, true, true),
('super_admin', 'blog', true, true, true, true, true, true),
('super_admin', 'shipping', true, true, true, true, true, true),
('super_admin', 'payments', true, true, true, true, true, true),
('super_admin', 'analytics', true, true, true, true, true, true),
('super_admin', 'content', true, true, true, true, true, true),
('super_admin', 'admin_users', true, true, true, true, true, true),
('super_admin', 'system_logs', true, true, true, true, true, true),
('super_admin', 'settings', true, true, true, true, true, true),

-- manager permissions
('manager', 'dashboard', true, false, false, false, false, false),
('manager', 'analytics', true, false, false, false, true, false),
('manager', 'orders', true, true, true, false, true, true),
('manager', 'products', true, true, true, false, true, true),
('manager', 'bundles', true, true, true, false, true, true),
('manager', 'customers', true, true, true, false, true, false),
('manager', 'reviews', true, false, true, false, false, false),
('manager', 'blog', true, true, true, false, false, false),
('manager', 'content', true, true, true, false, false, false),
('manager', 'shipping', true, true, true, false, false, false),
('manager', 'payments', true, false, true, false, false, false),
('manager', 'admin_users', true, false, false, false, false, false),
('manager', 'system_logs', true, false, false, false, false, false),
('manager', 'settings', true, false, true, false, false, false),

-- content_editor permissions
('content_editor', 'dashboard', true, false, false, false, false, false),
('content_editor', 'analytics', true, false, false, false, false, false),
('content_editor', 'orders', true, false, false, false, false, false),
('content_editor', 'products', true, true, true, true, false, false),
('content_editor', 'bundles', true, true, true, true, false, false),
('content_editor', 'customers', true, false, false, false, false, false),
('content_editor', 'reviews', true, false, true, false, false, false),
('content_editor', 'blog', true, true, true, true, false, false),
('content_editor', 'content', true, true, true, true, false, false),
('content_editor', 'shipping', true, false, false, false, false, false),
('content_editor', 'payments', true, false, false, false, false, false),
('content_editor', 'admin_users', false, false, false, false, false, false),
('content_editor', 'system_logs', false, false, false, false, false, false),
('content_editor', 'settings', true, false, false, false, false, false),

-- support_agent permissions
('support_agent', 'dashboard', true, false, false, false, false, false),
('support_agent', 'analytics', true, false, false, false, false, false),
('support_agent', 'orders', true, false, true, false, false, false),
('support_agent', 'products', true, false, false, false, false, false),
('support_agent', 'bundles', true, false, false, false, false, false),
('support_agent', 'customers', true, true, true, false, true, false),
('support_agent', 'reviews', true, false, true, false, false, false),
('support_agent', 'blog', true, false, false, false, false, false),
('support_agent', 'content', false, false, false, false, false, false),
('support_agent', 'shipping', true, false, true, false, false, false),
('support_agent', 'payments', false, false, false, false, false, false),
('support_agent', 'admin_users', false, false, false, false, false, false),
('support_agent', 'system_logs', false, false, false, false, false, false),
('support_agent', 'settings', false, false, false, false, false, false),

-- viewer permissions
('viewer', 'dashboard', true, false, false, false, false, false),
('viewer', 'analytics', true, false, false, false, false, false),
('viewer', 'orders', true, false, false, false, false, false),
('viewer', 'products', true, false, false, false, false, false),
('viewer', 'bundles', true, false, false, false, false, false),
('viewer', 'customers', true, false, false, false, false, false),
('viewer', 'reviews', true, false, false, false, false, false),
('viewer', 'blog', true, false, false, false, false, false),
('viewer', 'content', true, false, false, false, false, false),
('viewer', 'shipping', true, false, false, false, false, false),
('viewer', 'payments', true, false, false, false, false, false),
('viewer', 'admin_users', false, false, false, false, false, false),
('viewer', 'system_logs', false, false, false, false, false, false),
('viewer', 'settings', false, false, false, false, false, false);
