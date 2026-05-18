-- ==========================================================
-- ZEENVARO COMPLETE E-COMMERCE DATABASE SCHEMA & POLICIES
-- ==========================================================
-- Run this in your Supabase SQL Editor (https://supabase.com)
-- This creates ALL necessary e-commerce tables, populates them with initial mock data,
-- and configures appropriate RLS policies for both the Storefront and Admin Dashboard.

-- 1. UUID Extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. PRODUCTS Table
CREATE TABLE IF NOT EXISTS public.products (
    id TEXT PRIMARY KEY,
    slug TEXT UNIQUE NOT NULL,
    name_en TEXT NOT NULL,
    name_ar TEXT,
    name_fr TEXT,
    price NUMERIC NOT NULL,
    compare_price NUMERIC,
    stock INTEGER DEFAULT 0,
    image TEXT,
    category TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. BUNDLES Table
CREATE TABLE IF NOT EXISTS public.bundles (
    id TEXT PRIMARY KEY,
    slug TEXT UNIQUE NOT NULL,
    name_en TEXT NOT NULL,
    name_ar TEXT,
    name_fr TEXT,
    price NUMERIC NOT NULL,
    compare_price NUMERIC,
    badge TEXT,
    image TEXT,
    description_en TEXT,
    description_fr TEXT,
    description_ar TEXT,
    benefits_en TEXT[],
    benefits_fr TEXT[],
    benefits_ar TEXT[],
    why_bundle_en TEXT,
    why_bundle_fr TEXT,
    why_bundle_ar TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. BUNDLE ITEMS Table
CREATE TABLE IF NOT EXISTS public.bundle_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    bundle_id TEXT REFERENCES public.bundles(id) ON DELETE CASCADE,
    product_id TEXT REFERENCES public.products(id) ON DELETE CASCADE,
    quantity INTEGER NOT NULL
);

-- 5. ORDERS Table
CREATE TABLE IF NOT EXISTS public.orders (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    customer_name TEXT NOT NULL,
    customer_email TEXT,
    customer_phone TEXT,
    city TEXT,
    address TEXT,
    total NUMERIC NOT NULL,
    shipping_fee NUMERIC DEFAULT 0,
    delivery_time TEXT,
    free_shipping_applied BOOLEAN DEFAULT FALSE,
    payment_method TEXT,
    status TEXT DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. ORDER ITEMS Table
CREATE TABLE IF NOT EXISTS public.order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id TEXT REFERENCES public.orders(id) ON DELETE CASCADE,
    product_id TEXT NOT NULL,
    quantity INTEGER NOT NULL,
    price NUMERIC NOT NULL
);

-- 7. SETTINGS Table
CREATE TABLE IF NOT EXISTS public.settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
);

-- 8. CONTENT Table
CREATE TABLE IF NOT EXISTS public.content (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
);

-- 9. SHIPPING ZONES Table
CREATE TABLE IF NOT EXISTS public.shipping_zones (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name_en TEXT UNIQUE NOT NULL,
    name_fr TEXT,
    name_ar TEXT,
    active BOOLEAN DEFAULT TRUE
);

-- 10. SHIPPING CITIES Table
CREATE TABLE IF NOT EXISTS public.shipping_cities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    zone_id UUID REFERENCES public.shipping_zones(id) ON DELETE CASCADE,
    name_en TEXT UNIQUE NOT NULL,
    name_fr TEXT,
    name_ar TEXT,
    delivery_fee NUMERIC DEFAULT 0,
    estimated_delivery_time TEXT,
    active BOOLEAN DEFAULT TRUE
);

-- 11. PAYMENT METHODS Table
CREATE TABLE IF NOT EXISTS public.payment_methods (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    key TEXT UNIQUE NOT NULL,
    name_en TEXT,
    name_fr TEXT,
    name_ar TEXT,
    active BOOLEAN DEFAULT TRUE
);

-- 12. PAYMENT SETTINGS Table
CREATE TABLE IF NOT EXISTS public.payment_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
);

-- 13. REVIEWS Table
CREATE TABLE IF NOT EXISTS public.reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id TEXT REFERENCES public.products(id) ON DELETE CASCADE,
    customer_name TEXT NOT NULL,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    status TEXT DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 14. BLOG POSTS Table
CREATE TABLE IF NOT EXISTS public.blog_posts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT UNIQUE NOT NULL,
    title_en TEXT NOT NULL,
    title_fr TEXT,
    title_ar TEXT,
    content_en TEXT,
    content_fr TEXT,
    content_ar TEXT,
    image TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 15. CUSTOMERS Table
CREATE TABLE IF NOT EXISTS public.customers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT,
    email TEXT,
    phone TEXT,
    city TEXT,
    total_orders INTEGER DEFAULT 0,
    total_spent NUMERIC DEFAULT 0,
    last_order_date TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 16. COUPONS Table
CREATE TABLE IF NOT EXISTS public.coupons (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code TEXT UNIQUE NOT NULL,
    times_used INTEGER DEFAULT 0
);


-- ==========================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==========================================================
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.content ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shipping_zones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shipping_cities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_methods ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bundles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bundle_items ENABLE ROW LEVEL SECURITY;

-- 1. Products policies
CREATE POLICY "Public read products" ON public.products FOR SELECT USING (true);
CREATE POLICY "Admin full products" ON public.products FOR ALL USING (true) WITH CHECK (true);

-- 2. Orders policies
CREATE POLICY "Public insert orders" ON public.orders FOR INSERT WITH CHECK (true);
CREATE POLICY "Public read orders" ON public.orders FOR SELECT USING (true);
CREATE POLICY "Admin full orders" ON public.orders FOR ALL USING (true) WITH CHECK (true);

-- 3. Order Items policies
CREATE POLICY "Public insert order_items" ON public.order_items FOR INSERT WITH CHECK (true);
CREATE POLICY "Public read order_items" ON public.order_items FOR SELECT USING (true);
CREATE POLICY "Admin full order_items" ON public.order_items FOR ALL USING (true) WITH CHECK (true);

-- 4. Settings policies
CREATE POLICY "Public read settings" ON public.settings FOR SELECT USING (true);
CREATE POLICY "Admin full settings" ON public.settings FOR ALL USING (true) WITH CHECK (true);

-- 5. Content policies
CREATE POLICY "Public read content" ON public.content FOR SELECT USING (true);
CREATE POLICY "Admin full content" ON public.content FOR ALL USING (true) WITH CHECK (true);

-- 6. Shipping Zones policies
CREATE POLICY "Public read shipping_zones" ON public.shipping_zones FOR SELECT USING (true);
CREATE POLICY "Admin full shipping_zones" ON public.shipping_zones FOR ALL USING (true) WITH CHECK (true);

-- 7. Shipping Cities policies
CREATE POLICY "Public read shipping_cities" ON public.shipping_cities FOR SELECT USING (true);
CREATE POLICY "Admin full shipping_cities" ON public.shipping_cities FOR ALL USING (true) WITH CHECK (true);

-- 8. Payment Methods policies
CREATE POLICY "Public read payment_methods" ON public.payment_methods FOR SELECT USING (true);
CREATE POLICY "Admin full payment_methods" ON public.payment_methods FOR ALL USING (true) WITH CHECK (true);

-- 9. Payment Settings policies
CREATE POLICY "Public read payment_settings" ON public.payment_settings FOR SELECT USING (true);
CREATE POLICY "Admin full payment_settings" ON public.payment_settings FOR ALL USING (true) WITH CHECK (true);

-- 10. Reviews policies
CREATE POLICY "Public read reviews" ON public.reviews FOR SELECT USING (true);
CREATE POLICY "Public insert reviews" ON public.reviews FOR INSERT WITH CHECK (true);
CREATE POLICY "Admin full reviews" ON public.reviews FOR ALL USING (true) WITH CHECK (true);

-- 11. Blog Posts policies
CREATE POLICY "Public read blog_posts" ON public.blog_posts FOR SELECT USING (true);
CREATE POLICY "Admin full blog_posts" ON public.blog_posts FOR ALL USING (true) WITH CHECK (true);

-- 12. Customers policies
CREATE POLICY "Public insert customers" ON public.customers FOR INSERT WITH CHECK (true);
CREATE POLICY "Public read customers" ON public.customers FOR SELECT USING (true);
CREATE POLICY "Admin full customers" ON public.customers FOR ALL USING (true) WITH CHECK (true);

-- 13. Coupons policies
CREATE POLICY "Public read coupons" ON public.coupons FOR SELECT USING (true);
CREATE POLICY "Public update coupons" ON public.coupons FOR UPDATE USING (true);
CREATE POLICY "Admin full coupons" ON public.coupons FOR ALL USING (true) WITH CHECK (true);

-- 14. Bundles policies
CREATE POLICY "Public read bundles" ON public.bundles FOR SELECT USING (true);
CREATE POLICY "Admin full bundles" ON public.bundles FOR ALL USING (true) WITH CHECK (true);

-- 15. Bundle Items policies
CREATE POLICY "Public read bundle_items" ON public.bundle_items FOR SELECT USING (true);
CREATE POLICY "Admin full bundle_items" ON public.bundle_items FOR ALL USING (true) WITH CHECK (true);


-- ==========================================================
-- POPULATE MOCK DATA (to get you started)
-- ==========================================================

-- Populate Products
INSERT INTO public.products (id, slug, name_en, name_ar, name_fr, price, compare_price, stock, image, category) VALUES
('calma', 'calma', 'CALMA Ritual', 'طقوس كالما', 'Rituel CALMA', 149, 189, 50, '/images/products/calma-jar-1.png', 'Wellness'),
('immuno', 'immuno', 'IMMUNO Ritual', 'طقوس إيمونو', 'Rituel IMMUNO', 149, 189, 30, '/images/products/immuno-jar.png', 'Wellness'),
('metabo', 'metabo', 'METABO Ritual', 'طقوس ميتابو', 'Rituel METABO', 159, 199, 15, '/images/products/metabo-jar.png', 'Energy')
ON CONFLICT (id) DO UPDATE SET
  slug = EXCLUDED.slug,
  name_en = EXCLUDED.name_en,
  name_ar = EXCLUDED.name_ar,
  name_fr = EXCLUDED.name_fr,
  price = EXCLUDED.price,
  compare_price = EXCLUDED.compare_price,
  stock = EXCLUDED.stock,
  image = EXCLUDED.image,
  category = EXCLUDED.category;

-- Populate Bundles
INSERT INTO public.bundles (id, slug, name_en, name_ar, name_fr, price, compare_price, badge, image, description_en, description_fr, description_ar, benefits_en, benefits_fr, benefits_ar, why_bundle_en, why_bundle_fr, why_bundle_ar) VALUES
('starter', 'starter', 'Starter Pack', 'باقة المبتدئين', 'Pack Débutant', 289, 338, NULL, '/images/bundles/starter-pack.png', 'Choose any 2 ritual blends. Perfect for starting your daily wellness journey.', 'Choisissez 2 rituels au choix. Parfait pour commencer votre voyage bien-être.', 'اختر أي مزيجين من الطقوس. مثالي لبدء رحلتك اليومية نحو العافية.', ARRAY['Entry-level consistency', 'Morning + Evening balance', 'Natural foundation'], ARRAY['Cohérence de base', 'Équilibre Matin + Soir', 'Fondation naturelle'], ARRAY['تناسق للمبتدئين', 'توازن الصباح + المساء', 'أساس طبيعي'], 'Designed for those starting their ritual journey. This pack covers your two most critical moments: the morning armor and the evening sanctuary.', 'Conçu pour ceux qui commencent leur voyage rituel. Ce pack couvre vos deux moments les plus critiques : l''armure du matin et le sanctuaire du soir.', 'مصمم لأولئك الذين يبدأون رحلة طقوسهم. تغطي هذه الباقة أهم لحظتين في يومك: درع الصباح وملاذ المساء.'),
('routine', 'routine', 'Routine Pack', 'باقة الروتين', 'Pack Routine', 399, 527, 'Most Popular', '/images/bundles/routine-pack.png', 'Choose any 3 ritual blends. Our most loved combination for complete coverage.', 'Choisissez 3 rituels au choix. Notre combinaison la plus appréciée pour une couverture complète.', 'اختر أي 3 أمزجة طقوس. مجموعتنا الأكثر مبيعاً لتغطية يومية شاملة.', ARRAY['Complete daily architecture', 'Optimized energy & rest', 'Unbeatable consistency'], ARRAY['Architecture quotidienne complète', 'Énergie et repos optimisés', 'Cohérence imbattable'], ARRAY['هندسة يومية كاملة', 'طاقة وراحة مثالية', 'تناسق لا ميل له'], 'The routine pack is our signature experience. It synchronizes your metabolic energy, your immune resilience, and your sleep architecture into one seamless lifestyle.', 'Le pack routine est notre expérience signature. Il synchronise votre énergie métabolique, votre résilience immunitaire et l''architecture de votre sommeil en un mode de vie fluide.', 'باقة الروتين هي تجربتنا المميزة. فهي توحد طاقتك الأيضية، ومرونتك المناعية، وهندسة نومك في نمط حياة واحد سلس.')
ON CONFLICT (id) DO UPDATE SET
  slug = EXCLUDED.slug,
  name_en = EXCLUDED.name_en,
  name_ar = EXCLUDED.name_ar,
  name_fr = EXCLUDED.name_fr,
  price = EXCLUDED.price,
  compare_price = EXCLUDED.compare_price,
  badge = EXCLUDED.badge,
  image = EXCLUDED.image,
  description_en = EXCLUDED.description_en,
  description_fr = EXCLUDED.description_fr,
  description_ar = EXCLUDED.description_ar,
  benefits_en = EXCLUDED.benefits_en,
  benefits_fr = EXCLUDED.benefits_fr,
  benefits_ar = EXCLUDED.benefits_ar,
  why_bundle_en = EXCLUDED.why_bundle_en,
  why_bundle_fr = EXCLUDED.why_bundle_fr,
  why_bundle_ar = EXCLUDED.why_bundle_ar;

-- Populate Bundle Items
INSERT INTO public.bundle_items (bundle_id, product_id, quantity) VALUES
('starter', 'calma', 1),
('starter', 'immuno', 1),
('routine', 'calma', 1),
('routine', 'immuno', 1),
('routine', 'metabo', 1)
ON CONFLICT DO NOTHING;
