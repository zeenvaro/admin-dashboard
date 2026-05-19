-- ==========================================
-- ZEENVARO TRACKING & ABANDONED CART SCHEMA
-- Run this in your Supabase SQL Editor
-- ==========================================

-- 1. shipping_tracking
CREATE TABLE IF NOT EXISTS public.shipping_tracking (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id TEXT REFERENCES public.orders(id) ON DELETE CASCADE,
    shipping_company TEXT,
    tracking_number TEXT,
    shipping_status TEXT DEFAULT 'pending',
    estimated_delivery TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. order_timeline
CREATE TABLE IF NOT EXISTS public.order_timeline (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id TEXT REFERENCES public.orders(id) ON DELETE CASCADE,
    status TEXT NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. whatsapp_logs
CREATE TABLE IF NOT EXISTS public.whatsapp_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id TEXT REFERENCES public.orders(id) ON DELETE CASCADE,
    customer_phone TEXT,
    message_type TEXT,
    message_content TEXT,
    sent_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. email_logs
CREATE TABLE IF NOT EXISTS public.email_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id TEXT REFERENCES public.orders(id) ON DELETE CASCADE,
    customer_email TEXT,
    email_type TEXT,
    subject TEXT,
    sent_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. abandoned_carts
CREATE TABLE IF NOT EXISTS public.abandoned_carts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_name TEXT,
    customer_email TEXT,
    customer_phone TEXT,
    cart_items JSONB NOT NULL DEFAULT '[]'::jsonb,
    total NUMERIC DEFAULT 0,
    status TEXT DEFAULT 'pending', -- pending, recovered, contacted
    recovery_token TEXT UNIQUE DEFAULT gen_random_uuid()::text,
    last_activity TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    recovered_at TIMESTAMP WITH TIME ZONE
);

-- Enable RLS for all
ALTER TABLE public.shipping_tracking ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_timeline ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.whatsapp_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.abandoned_carts ENABLE ROW LEVEL SECURITY;

-- Allow public operations for ease of integration (can restrict later if needed)
CREATE POLICY "Allow public read tracking" ON public.shipping_tracking FOR SELECT USING (true);
CREATE POLICY "Allow public all tracking" ON public.shipping_tracking FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Allow public read timeline" ON public.order_timeline FOR SELECT USING (true);
CREATE POLICY "Allow public all timeline" ON public.order_timeline FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Allow public read whatsapp" ON public.whatsapp_logs FOR SELECT USING (true);
CREATE POLICY "Allow public all whatsapp" ON public.whatsapp_logs FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Allow public read email" ON public.email_logs FOR SELECT USING (true);
CREATE POLICY "Allow public all email" ON public.email_logs FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Allow public read abandoned" ON public.abandoned_carts FOR SELECT USING (true);
CREATE POLICY "Allow public all abandoned" ON public.abandoned_carts FOR ALL USING (true) WITH CHECK (true);

