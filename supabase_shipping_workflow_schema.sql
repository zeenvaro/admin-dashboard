-- ==========================================
-- ZEENVARO SHIPPING WORKFLOW SCHEMA
-- Run this in your Supabase SQL Editor
-- ==========================================

-- 1. shipping_companies table
CREATE TABLE IF NOT EXISTS public.shipping_companies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    tracking_url_template TEXT,
    active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Seed default companies
INSERT INTO public.shipping_companies (name, slug, tracking_url_template) VALUES
('Amana', 'amana', 'https://www.amana-colis.ma/suivi/{tracking_number}'),
('Jibli', 'jibli', 'https://www.jibli.ma/track/{tracking_number}'),
('CTM', 'ctm', 'https://ctm-messagerie.ma/suivi-en-ligne/?tracking={tracking_number}'),
('DHL', 'dhl', 'https://www.dhl.com/ma-en/home/tracking/tracking-express.html?submit=1&tracking-id={tracking_number}'),
('Chrono Diali', 'chrono_diali', 'https://chronodiali.ma/track/{tracking_number}'),
('Custom', 'custom', NULL)
ON CONFLICT (slug) DO NOTHING;

-- 2. Modify orders table
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS shipping_status TEXT DEFAULT 'preparing';
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS tracking_number TEXT;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS shipping_company TEXT;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS tracking_url TEXT;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS estimated_delivery_date DATE;

-- 3. shipping_tracking table
CREATE TABLE IF NOT EXISTS public.shipping_tracking (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id TEXT REFERENCES public.orders(id) ON DELETE CASCADE,
    shipping_company TEXT,
    tracking_number TEXT,
    tracking_url TEXT,
    shipping_status TEXT DEFAULT 'preparing',
    estimated_delivery_date DATE,
    internal_notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. shipping_status_history table
CREATE TABLE IF NOT EXISTS public.shipping_status_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id TEXT REFERENCES public.orders(id) ON DELETE CASCADE,
    previous_status TEXT,
    new_status TEXT NOT NULL,
    changed_by UUID, -- Can link to admin_profiles if needed
    note TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_shipping_tracking_order ON public.shipping_tracking(order_id);
CREATE INDEX IF NOT EXISTS idx_shipping_history_order ON public.shipping_status_history(order_id);
CREATE INDEX IF NOT EXISTS idx_orders_shipping_status ON public.orders(shipping_status);
CREATE INDEX IF NOT EXISTS idx_orders_tracking_number ON public.orders(tracking_number);

-- Enable RLS
ALTER TABLE public.shipping_companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shipping_tracking ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shipping_status_history ENABLE ROW LEVEL SECURITY;

-- Allow public read operations (Customer Tracking Page)
CREATE POLICY "Allow public read companies" ON public.shipping_companies FOR SELECT USING (true);
CREATE POLICY "Allow public read tracking" ON public.shipping_tracking FOR SELECT USING (true);
CREATE POLICY "Allow public read history" ON public.shipping_status_history FOR SELECT USING (true);

-- Allow all operations (Assuming admin bypasses via service key or simple auth)
CREATE POLICY "Allow all companies" ON public.shipping_companies FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all tracking" ON public.shipping_tracking FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all history" ON public.shipping_status_history FOR ALL USING (true) WITH CHECK (true);
