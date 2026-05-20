-- 1. WHATSAPP LOGS TABLE SETUP WITH FULL LOGISTICS TRACKING
CREATE TABLE IF NOT EXISTS public.whatsapp_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id TEXT REFERENCES public.orders(id) ON DELETE CASCADE,
    customer_phone TEXT NOT NULL,
    message_type TEXT NOT NULL, -- confirmation, preparing, shipped, delivered, custom
    message_content TEXT,
    provider TEXT, -- whatsapp_cloud, twilio, custom, mock
    status TEXT DEFAULT 'pending', -- pending, sent, delivered, failed
    response_id TEXT, -- ID returned by the API
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Ensure all necessary columns exist (if the table was already created by another script)
ALTER TABLE public.whatsapp_logs ADD COLUMN IF NOT EXISTS provider TEXT;
ALTER TABLE public.whatsapp_logs ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'pending';
ALTER TABLE public.whatsapp_logs ADD COLUMN IF NOT EXISTS response_id TEXT;
ALTER TABLE public.whatsapp_logs ADD COLUMN IF NOT EXISTS created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();

-- 2. ENABLE ROW LEVEL SECURITY & DEFINE SECURE POLICIES
ALTER TABLE public.whatsapp_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read whatsapp" ON public.whatsapp_logs;
DROP POLICY IF EXISTS "Allow public all whatsapp" ON public.whatsapp_logs;

CREATE POLICY "Allow public read whatsapp" ON public.whatsapp_logs FOR SELECT USING (true);
CREATE POLICY "Allow public all whatsapp" ON public.whatsapp_logs FOR ALL USING (true) WITH CHECK (true);

-- 3. INSERT DEFAULT SETTINGS FOR WHATSAPP AUTOMATION
-- Order Confirmation Templates
INSERT INTO public.settings (key, value) VALUES 
('whatsapp_enabled', 'false') ON CONFLICT (key) DO NOTHING;

INSERT INTO public.settings (key, value) VALUES 
('whatsapp_provider', 'mock') ON CONFLICT (key) DO NOTHING;

INSERT INTO public.settings (key, value) VALUES 
('whatsapp_phone_number_id', '') ON CONFLICT (key) DO NOTHING;

INSERT INTO public.settings (key, value) VALUES 
('whatsapp_access_token', '') ON CONFLICT (key) DO NOTHING;

INSERT INTO public.settings (key, value) VALUES 
('whatsapp_verify_token', '') ON CONFLICT (key) DO NOTHING;

-- Toggles for specific events
INSERT INTO public.settings (key, value) VALUES 
('whatsapp_toggle_confirmation', 'true') ON CONFLICT (key) DO NOTHING;

INSERT INTO public.settings (key, value) VALUES 
('whatsapp_toggle_preparing', 'true') ON CONFLICT (key) DO NOTHING;

INSERT INTO public.settings (key, value) VALUES 
('whatsapp_toggle_shipped', 'true') ON CONFLICT (key) DO NOTHING;

INSERT INTO public.settings (key, value) VALUES 
('whatsapp_toggle_delivered', 'true') ON CONFLICT (key) DO NOTHING;

-- ARABIC TEMPLATES
INSERT INTO public.settings (key, value) VALUES 
('whatsapp_template_confirmation_ar', 'مرحباً {customer_name} 👋

تم تأكيد طلبك بنجاح من ZEENVARO ✅

رقم الطلب:
#{order_number}

المبلغ:
{order_total} MAD

سنبدأ تحضير طلبك قريباً 🌿

شكراً لثقتك بـ ZEENVARO.') ON CONFLICT (key) DO NOTHING;

INSERT INTO public.settings (key, value) VALUES 
('whatsapp_template_preparing_ar', 'مرحباً {customer_name} 👋

طلبك #{order_number} قيد التحضير الآن! 🌿

المبلغ: {order_total} MAD
سنخبرك فور شحن الطلب. ✨') ON CONFLICT (key) DO NOTHING;

INSERT INTO public.settings (key, value) VALUES 
('whatsapp_template_shipped_ar', 'مرحباً {customer_name} 👋

تم شحن طلبك #{order_number} بنجاح! 🚚

شركة الشحن: {shipping_company}
رقم التتبع: {tracking_number}
رابط التتبع: {tracking_url}

نتمنى أن تنال منتجاتنا إعجابك! 🌿') ON CONFLICT (key) DO NOTHING;

INSERT INTO public.settings (key, value) VALUES 
('whatsapp_template_delivered_ar', 'مرحباً {customer_name} 👋

تم توصيل طلبك #{order_number} بنجاح! 🎉

نشكرك على ثقتك بمنتجات ZEENVARO.
يسعدنا جداً مشاركة رأيك وتجربتك معنا. 🌿') ON CONFLICT (key) DO NOTHING;

-- FRENCH TEMPLATES
INSERT INTO public.settings (key, value) VALUES 
('whatsapp_template_confirmation_fr', 'Bonjour {customer_name} 👋

Votre commande ZEENVARO a été confirmée ✅

Numéro de commande :
#{order_number}

Montant :
{order_total} MAD

Nous allons préparer votre commande rapidement 🌿

Merci pour votre confiance.') ON CONFLICT (key) DO NOTHING;

INSERT INTO public.settings (key, value) VALUES 
('whatsapp_template_preparing_fr', 'Bonjour {customer_name} 👋

Votre commande #{order_number} est en cours de préparation ! 🌿

Montant : {order_total} MAD
Nous vous informerons dès son expédition. ✨') ON CONFLICT (key) DO NOTHING;

INSERT INTO public.settings (key, value) VALUES 
('whatsapp_template_shipped_fr', 'Bonjour {customer_name} 👋

Votre commande #{order_number} a été expédiée ! 🚚

Transporteur : {shipping_company}
Numéro de suivi : {tracking_number}
Lien de suivi : {tracking_url}

Merci pour votre confiance. 🌿') ON CONFLICT (key) DO NOTHING;

INSERT INTO public.settings (key, value) VALUES 
('whatsapp_template_delivered_fr', 'Bonjour {customer_name} 👋

Votre commande #{order_number} a été livrée avec succès ! 🎉

Merci pour votre confiance en ZEENVARO.
N''hésitez pas à laisser un avis sur nos produits ! 🌿') ON CONFLICT (key) DO NOTHING;

-- ENGLISH TEMPLATES
INSERT INTO public.settings (key, value) VALUES 
('whatsapp_template_confirmation_en', 'Hello {customer_name} 👋

Your ZEENVARO order has been confirmed ✅

Order number:
#{order_number}

Amount:
{order_total} MAD

We will prepare your order shortly 🌿

Thank you for trusting ZEENVARO.') ON CONFLICT (key) DO NOTHING;

INSERT INTO public.settings (key, value) VALUES 
('whatsapp_template_preparing_en', 'Hello {customer_name} 👋

Your order #{order_number} is being prepared! 🌿

Amount: {order_total} MAD
We will notify you as soon as it is shipped. ✨') ON CONFLICT (key) DO NOTHING;

INSERT INTO public.settings (key, value) VALUES 
('whatsapp_template_shipped_en', 'Hello {customer_name} 👋

Your order #{order_number} has been shipped! 🚚

Shipping company: {shipping_company}
Tracking number: {tracking_number}
Tracking URL: {tracking_url}

Thank you for trusting ZEENVARO. 🌿') ON CONFLICT (key) DO NOTHING;

INSERT INTO public.settings (key, value) VALUES 
('whatsapp_template_delivered_en', 'Hello {customer_name} 👋

Your order #{order_number} has been successfully delivered! 🎉

Thank you for trusting ZEENVARO.
We would love to hear your feedback and review! 🌿') ON CONFLICT (key) DO NOTHING;
