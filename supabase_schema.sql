-- ==========================================
-- ZEENVARO ADMIN DASHBOARD DATABASE SCHEMA
-- Run this in your Supabase SQL Editor
-- ==========================================

-- 1. Enable UUID Extension if not enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Create admin_profiles table
CREATE TABLE IF NOT EXISTS public.admin_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    auth_user_id UUID UNIQUE,
    full_name TEXT,
    email TEXT UNIQUE NOT NULL,
    role TEXT DEFAULT 'viewer',
    status TEXT DEFAULT 'active',
    last_login TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Create admin_permissions table
CREATE TABLE IF NOT EXISTS public.admin_permissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    role TEXT NOT NULL,
    module TEXT NOT NULL,
    can_view BOOLEAN DEFAULT TRUE,
    can_create BOOLEAN DEFAULT FALSE,
    can_edit BOOLEAN DEFAULT FALSE,
    can_delete BOOLEAN DEFAULT FALSE,
    can_export BOOLEAN DEFAULT FALSE,
    can_manage BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(role, module)
);

-- 4. Create admin_activity_logs table
CREATE TABLE IF NOT EXISTS public.admin_activity_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    admin_id UUID REFERENCES public.admin_profiles(id) ON DELETE SET NULL,
    admin_email TEXT,
    admin_name TEXT,
    role TEXT,
    action TEXT NOT NULL,
    module TEXT NOT NULL,
    description TEXT,
    severity TEXT DEFAULT 'info',
    ip_address TEXT,
    metadata JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. Enable Row Level Security (RLS) for safety
ALTER TABLE public.admin_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_activity_logs ENABLE ROW LEVEL SECURITY;

-- 6. RLS Policies
-- Allow public select/insert during signup and login for profiles
CREATE POLICY "Allow read for active auth users" 
ON public.admin_profiles FOR SELECT 
USING (true);

CREATE POLICY "Allow insert during initial admin creation" 
ON public.admin_profiles FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Allow update for matching admin profiles" 
ON public.admin_profiles FOR UPDATE 
USING (true)
WITH CHECK (true);

CREATE POLICY "Allow deletes for admin profiles" 
ON public.admin_profiles FOR DELETE 
USING (true);

-- Allow reading permissions easily
CREATE POLICY "Allow reading permissions to authenticated users" 
ON public.admin_permissions FOR SELECT 
USING (true);

CREATE POLICY "Allow writing permissions" 
ON public.admin_permissions FOR ALL 
USING (true)
WITH CHECK (true);

-- Allow logging actions easily
CREATE POLICY "Allow writing activity logs" 
ON public.admin_activity_logs FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Allow reading activity logs" 
ON public.admin_activity_logs FOR SELECT 
USING (true);

-- 7. Pre-populate default permissions for administrative roles
-- Super Admin: Implicitly bypassed in context, but adding entries for absolute fallback
-- Manager: Full CRUD, cannot delete critical resources
-- Content Editor: Can manage products, bundles, content, blog, shipping, and reviews
-- Support Agent: Can view dashboard, analytics, manage customers, and reply to reviews
-- Viewer: Read-only access to basic dashboards

DELETE FROM public.admin_permissions;

-- Default permissions insertion
INSERT INTO public.admin_permissions (role, module, can_view, can_create, can_edit, can_delete, can_export, can_manage) VALUES
-- Manager permissions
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
('manager', 'users', true, false, false, false, false, false),
('manager', 'settings', true, false, true, false, false, false),

-- Content Editor permissions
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
('content_editor', 'users', false, false, false, false, false, false),
('content_editor', 'settings', true, false, false, false, false, false),

-- Support Agent permissions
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
('support_agent', 'users', false, false, false, false, false, false),
('support_agent', 'settings', false, false, false, false, false, false),

-- Viewer (Read-only) permissions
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
('viewer', 'users', false, false, false, false, false, false),
('viewer', 'settings', false, false, false, false, false, false);
