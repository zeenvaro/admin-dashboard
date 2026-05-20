-- ==========================================
-- ZEENVARO TRAFFIC SOURCES SCHEMA
-- Run this in your Supabase SQL Editor
-- ==========================================

-- 1. store_traffic table
CREATE TABLE IF NOT EXISTS public.store_traffic (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id TEXT NOT NULL,
    visitor_id TEXT NOT NULL,
    utm_source TEXT,
    utm_medium TEXT,
    utm_campaign TEXT,
    utm_content TEXT,
    utm_term TEXT,
    referrer TEXT,
    landing_page TEXT,
    current_page TEXT,
    device TEXT,
    browser TEXT,
    country TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for faster joins with orders
CREATE INDEX IF NOT EXISTS idx_store_traffic_session ON public.store_traffic(session_id);

-- 2. Modify orders table
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS session_id TEXT;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS visitor_id TEXT;

-- 3. RLS Policies
ALTER TABLE public.store_traffic ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public insert traffic" ON public.store_traffic FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public read traffic" ON public.store_traffic FOR SELECT USING (true);
CREATE POLICY "Allow public all traffic" ON public.store_traffic FOR ALL USING (true) WITH CHECK (true);
