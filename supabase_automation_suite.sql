-- ==========================================
-- ZEENVARO AUTOMATION SUITE SCHEMA
-- Run this in your Supabase SQL Editor
-- ==========================================

-- 1. Modify orders table to support payment_status and locale
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS payment_status TEXT DEFAULT 'pending';
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS locale TEXT DEFAULT 'ar';

-- 2. automation_rules table
CREATE TABLE IF NOT EXISTS public.automation_rules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    type TEXT NOT NULL, -- 'whatsapp', 'email', 'status', 'segmentation'
    name TEXT NOT NULL,
    trigger_event TEXT NOT NULL, -- 'order_created', 'payment_confirmed', 'shipping_shipped', 'shipping_delivered', 'cart_abandoned'
    conditions JSONB DEFAULT '{}'::jsonb,
    action JSONB DEFAULT '{}'::jsonb,
    enabled BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. whatsapp_templates table
CREATE TABLE IF NOT EXISTS public.whatsapp_templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    type TEXT UNIQUE NOT NULL, -- 'confirmation', 'reminder', 'shipped', 'delivered', 'recovery'
    title TEXT NOT NULL,
    content_ar TEXT,
    content_fr TEXT,
    content_en TEXT,
    enabled BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. email_templates table
CREATE TABLE IF NOT EXISTS public.email_templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    type TEXT UNIQUE NOT NULL, -- 'confirmation', 'payment_confirmed', 'shipped', 'delivered', 'recovery', 'admin_new_order'
    title TEXT NOT NULL,
    subject_ar TEXT,
    subject_fr TEXT,
    subject_en TEXT,
    content_ar TEXT,
    content_fr TEXT,
    content_en TEXT,
    enabled BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. automation_logs table
CREATE TABLE IF NOT EXISTS public.automation_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    type TEXT NOT NULL, -- 'whatsapp', 'email', 'status', 'segmentation'
    order_id TEXT,
    customer_id UUID,
    status TEXT NOT NULL, -- 'success', 'failed', 'skipped'
    message TEXT,
    error TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. customer_segments table
CREATE TABLE IF NOT EXISTS public.customer_segments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID REFERENCES public.customers(id) ON DELETE CASCADE,
    segment TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(customer_id, segment)
);

-- 7. order_status_history table
CREATE TABLE IF NOT EXISTS public.order_status_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id TEXT REFERENCES public.orders(id) ON DELETE CASCADE,
    previous_status TEXT,
    new_status TEXT NOT NULL,
    changed_by TEXT, -- Admin user name/email or 'system'
    note TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_customer_segments_customer ON public.customer_segments(customer_id);
CREATE INDEX IF NOT EXISTS idx_order_status_history_order ON public.order_status_history(order_id);
CREATE INDEX IF NOT EXISTS idx_automation_logs_order ON public.automation_logs(order_id);
CREATE INDEX IF NOT EXISTS idx_automation_rules_event ON public.automation_rules(trigger_event);

-- RLS Enablement
ALTER TABLE public.automation_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.whatsapp_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.automation_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customer_segments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_status_history ENABLE ROW LEVEL SECURITY;

-- Allow public read operations for client dashboard pages if needed
CREATE POLICY "Allow public read rules" ON public.automation_rules FOR SELECT USING (true);
CREATE POLICY "Allow public read wa_templates" ON public.whatsapp_templates FOR SELECT USING (true);
CREATE POLICY "Allow public read em_templates" ON public.email_templates FOR SELECT USING (true);
CREATE POLICY "Allow public read auto_logs" ON public.automation_logs FOR SELECT USING (true);
CREATE POLICY "Allow public read segments" ON public.customer_segments FOR SELECT USING (true);
CREATE POLICY "Allow public read status_history" ON public.order_status_history FOR SELECT USING (true);

-- Allow all operations for admin bypass
CREATE POLICY "Allow all rules" ON public.automation_rules FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all wa_templates" ON public.whatsapp_templates FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all em_templates" ON public.email_templates FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all auto_logs" ON public.automation_logs FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all segments" ON public.customer_segments FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all status_history" ON public.order_status_history FOR ALL USING (true) WITH CHECK (true);

-- ==========================================
-- SEED DEFAULT SETTINGS & DATA
-- ==========================================

-- Email configuration settings defaults
INSERT INTO public.settings (key, value) VALUES 
('email_enabled', 'false'),
('email_provider', 'mock'), -- 'resend', 'brevo', 'mock'
('email_from', 'noreply@zeenvaro.com'),
('resend_api_key', ''),
('brevo_api_key', '')
ON CONFLICT (key) DO NOTHING;

-- Seed WhatsApp Templates
INSERT INTO public.whatsapp_templates (type, title, content_ar, content_fr, content_en) VALUES
(
  'confirmation', 
  'Order Confirmation',
  'مرحباً {customer_name} 👋\n\nتم تأكيد طلبك بنجاح من ZEENVARO ✅\n\nرقم الطلب:\n#{order_number}\n\nالمبلغ:\n{order_total} MAD\n\nسنبدأ تحضير طلبك قريباً 🌿\n\nشكراً لثقتك بـ ZEENVARO.',
  'Bonjour {customer_name} 👋\n\nVotre commande ZEENVARO a été confirmée ✅\n\nNuméro de commande :\n#{order_number}\n\nMontant :\n{order_total} MAD\n\nNous allons préparer votre commande rapidement 🌿\n\nMerci pour votre confiance.',
  'Hello {customer_name} 👋\n\nYour ZEENVARO order has been confirmed ✅\n\nOrder number:\n#{order_number}\n\nAmount:\n{order_total} MAD\n\nWe will prepare your order shortly 🌿\n\nThank you for trusting ZEENVARO.'
),
(
  'reminder', 
  'Payment Reminder',
  'مرحباً {customer_name} 👋\n\nنود تذكيرك بأن دفعة طلبك #{order_number} بقيمة {order_total} MAD ما زالت قيد الانتظار. يرجى تأكيد الدفع لإرسال طلبيتك. 🌿',
  'Bonjour {customer_name} 👋\n\nNous vous rappelons que le paiement de votre commande #{order_number} ({order_total} MAD) est toujours en attente. Veuillez finaliser votre règlement pour expédier votre colis. 🌿',
  'Hello {customer_name} 👋\n\nThis is a friendly reminder that the payment for order #{order_number} ({order_total} MAD) is still pending. Please finalize your payment to proceed with shipping. 🌿'
),
(
  'shipped', 
  'Shipping Update',
  'مرحباً {customer_name} 👋\n\nتم شحن طلبك #{order_number} بنجاح! 🚚\n\nشركة الشحن: {shipping_company}\nرقم التتبع: {tracking_number}\nرابط التتبع: {tracking_url}\n\nنتمنى أن تنال منتجاتنا إعجابك! 🌿',
  'Bonjour {customer_name} 👋\n\nVotre commande #{order_number} a été expédiée ! 🚚\n\nTransporteur : {shipping_company}\nNuméro de suivi : {tracking_number}\nLien de suivi : {tracking_url}\n\nMerci pour votre confiance. 🌿',
  'Hello {customer_name} 👋\n\nYour order #{order_number} has been shipped! 🚚\n\nShipping company: {shipping_company}\nTracking number: {tracking_number}\nTracking URL: {tracking_url}\n\nThank you for trusting ZEENVARO. 🌿'
),
(
  'delivered', 
  'Delivered Follow-up',
  'مرحباً {customer_name} 👋\n\nتم توصيل طلبك #{order_number} بنجاح! 🎉\n\nنشكرك على ثقتك بمنتجات ZEENVARO.\nيسعدنا جداً مشاركة رأيك وتجربتك معنا. 🌿',
  'Bonjour {customer_name} 👋\n\nVotre commande #{order_number} a été livrée avec succès ! 🎉\n\nMerci pour votre confiance en ZEENVARO.\nN\'hésitez pas à laisser un avis sur nos produits ! 🌿',
  'Hello {customer_name} 👋\n\nYour order #{order_number} has been successfully delivered! 🎉\n\nThank you for trusting ZEENVARO.\nWe would love to hear your feedback and review! 🌿'
),
(
  'recovery', 
  'Abandoned Cart Recovery',
  'مرحباً {customer_name} 👋\n\nلقد تركت بعض المنتجات الرائعة في سلتك بـ ZEENVARO 🌿\n\nلا تفوت فرصة الاستمتاع بطقوسك الصحية الفاخرة! أكمل طلبك الآن عبر هذا الرابط:\n{recovery_url}',
  'Bonjour {customer_name} 👋\n\nVous avez laissé de superbes articles dans votre panier chez ZEENVARO 🌿\n\nNe manquez pas votre rituel bien-être ! Finalisez votre commande dès maintenant via ce lien :\n{recovery_url}',
  'Hello {customer_name} 👋\n\nYou left some wonderful items in your ZEENVARO cart 🌿\n\nDo not miss out on your wellness ritual! Complete your order now using this link:\n{recovery_url}'
)
ON CONFLICT (type) DO UPDATE SET
  content_ar = EXCLUDED.content_ar,
  content_fr = EXCLUDED.content_fr,
  content_en = EXCLUDED.content_en;

-- Seed Email Templates
INSERT INTO public.email_templates (type, title, subject_ar, subject_fr, subject_en, content_ar, content_fr, content_en) VALUES
(
  'confirmation',
  'Order Confirmation Email',
  'تأكيد طلبك من ZEENVARO 🌿',
  'Confirmation de votre commande ZEENVARO 🌿',
  'Your ZEENVARO Order Confirmation 🌿',
  '<h1>مرحباً {customer_name}</h1><p>تم تأكيد طلبك #{order_number} بقيمة {order_total} MAD بنجاح. سنبدأ تحضيره قريباً!</p>',
  '<h1>Bonjour {customer_name}</h1><p>Votre commande #{order_number} de {order_total} MAD a bien été confirmée. Nous préparons votre colis !</p>',
  '<h1>Hello {customer_name}</h1><p>Your order #{order_number} for {order_total} MAD has been confirmed. We are preparing your wellness package!</p>'
),
(
  'payment_confirmed',
  'Payment Confirmation Email',
  'تأكيد استلام الدفع - ZEENVARO 💳',
  'Paiement reçu avec succès - ZEENVARO 💳',
  'Payment Confirmed - ZEENVARO 💳',
  '<h1>شكراً لك {customer_name}</h1><p>لقد استلمنا دفعتك لطلبك #{order_number} بنجاح. طلبك قيد التحضير الآن.</p>',
  '<h1>Merci {customer_name}</h1><p>Nous avons bien reçu votre paiement pour la commande #{order_number}. Votre commande est en cours de préparation.</p>',
  '<h1>Thank you {customer_name}</h1><p>We have successfully received your payment for order #{order_number}. Your package is in preparation.</p>'
),
(
  'shipped',
  'Shipping Confirmation Email',
  'طلبك #{order_number} في الطريق إليك! 🚚',
  'Votre commande #{order_number} a été expédiée ! 🚚',
  'Your order #{order_number} is on the way! 🚚',
  '<h1>خبر سار!</h1><p>تم شحن طلبك #{order_number}. شركة الشحن: {shipping_company}. رقم التتبع: {tracking_number}.</p>',
  '<h1>Bonne nouvelle !</h1><p>Votre commande #{order_number} a été expédiée. Transporteur : {shipping_company}. Suivi : {tracking_number}.</p>',
  '<h1>Good news!</h1><p>Your order #{order_number} has been shipped. Carrier: {shipping_company}. Tracking: {tracking_number}.</p>'
),
(
  'delivered',
  'Delivery Confirmation Email',
  'تم توصيل طلبك بنجاح 🎉',
  'Votre commande a bien été livrée 🎉',
  'Order Delivered Successfully 🎉',
  '<h1>تم التوصيل!</h1><p>مرحباً {customer_name}، تم توصيل طلبك #{order_number} بنجاح. شاركنا رأيك وتجربتك!</p>',
  '<h1>Livraison confirmée !</h1><p>Bonjour {customer_name}, votre commande #{order_number} a bien été livrée. Donnez-nous votre avis !</p>',
  '<h1>Delivered!</h1><p>Hello {customer_name}, your order #{order_number} was successfully delivered. We would love to hear your feedback!</p>'
),
(
  'recovery',
  'Abandoned Cart Recovery Email',
  'سلتك في انتظارك بـ ZEENVARO 🌿',
  'Votre panier vous attend chez ZEENVARO 🌿',
  'You left items in your ZEENVARO cart 🌿',
  '<h1>لا تنسى منتجاتك!</h1><p>مرحباً {customer_name}، تركت منتجات في سلتك. أكمل طلبك الآن: <a href="{recovery_url}">رابط السلة</a></p>',
  '<h1>N\'oubliez pas vos articles !</h1><p>Bonjour {customer_name}, des articles vous attendent dans votre panier. Finalisez votre commande ici : <a href="{recovery_url}">Mon Panier</a></p>',
  '<h1>Don\'t forget your items!</h1><p>Hello {customer_name}, you left items in your cart. Complete your purchase here: <a href="{recovery_url}">Complete Checkout</a></p>'
),
(
  'admin_new_order',
  'Admin New Order Alert',
  'طلب جديد وارد! 🚨',
  'Nouvelle commande reçue ! 🚨',
  'New Order Received! 🚨',
  '<h1>طلب جديد</h1><p>تم استلام طلب جديد #{order_number} بقيمة {order_total} MAD للزبون {customer_name}.</p>',
  '<h1>Nouvelle Commande</h1><p>Commande #{order_number} reçue de {customer_name} pour un montant de {order_total} MAD.</p>',
  '<h1>New Order</h1><p>Order #{order_number} received from {customer_name} for {order_total} MAD.</p>'
)
ON CONFLICT (type) DO UPDATE SET
  content_ar = EXCLUDED.content_ar,
  content_fr = EXCLUDED.content_fr,
  content_en = EXCLUDED.content_en,
  subject_ar = EXCLUDED.subject_ar,
  subject_fr = EXCLUDED.subject_fr,
  subject_en = EXCLUDED.subject_en;


-- ==========================================
-- SEGMENTATION SYNC FUNCTION & TRIGGER
-- ==========================================

CREATE OR REPLACE FUNCTION public.sync_customer_segments()
RETURNS TRIGGER AS $$
DECLARE
    avg_order_val NUMERIC := 0;
    has_cod BOOLEAN := false;
    has_prepaid BOOLEAN := false;
BEGIN
    -- Remove existing segments for this customer
    DELETE FROM public.customer_segments WHERE customer_id = NEW.id;

    -- 1. New Customer vs Returning Customer
    IF NEW.total_orders = 1 THEN
        INSERT INTO public.customer_segments (customer_id, segment) VALUES (NEW.id, 'New Customer');
    ELSIF NEW.total_orders > 1 THEN
        INSERT INTO public.customer_segments (customer_id, segment) VALUES (NEW.id, 'Returning Customer');
    END IF;

    -- 2. VIP Customer
    IF NEW.total_spent >= 1000 OR NEW.total_orders >= 4 THEN
        INSERT INTO public.customer_segments (customer_id, segment) VALUES (NEW.id, 'VIP Customer');
    END IF;

    -- 3. High Value Customer
    IF NEW.total_orders > 0 THEN
        avg_order_val := NEW.total_spent / NEW.total_orders;
        IF avg_order_val >= 300 THEN
            INSERT INTO public.customer_segments (customer_id, segment) VALUES (NEW.id, 'High Value Customer');
        END IF;
    END IF;

    -- 4. At Risk vs Inactive
    IF NEW.last_order_date IS NOT NULL THEN
        IF NEW.last_order_date < NOW() - INTERVAL '90 days' THEN
            INSERT INTO public.customer_segments (customer_id, segment) VALUES (NEW.id, 'Inactive Customer');
        ELSIF NEW.last_order_date < NOW() - INTERVAL '60 days' THEN
            INSERT INTO public.customer_segments (customer_id, segment) VALUES (NEW.id, 'At Risk Customer');
        END IF;
    END IF;

    -- 5. COD vs Prepaid Customer
    -- Search in orders by phone or email
    SELECT EXISTS (
        SELECT 1 FROM public.orders 
        WHERE (customer_phone = NEW.phone OR customer_email = NEW.email) 
          AND (UPPER(payment_method) IN ('COD', 'CASH_ON_DELIVERY', 'CASH'))
    ) INTO has_cod;

    SELECT EXISTS (
        SELECT 1 FROM public.orders 
        WHERE (customer_phone = NEW.phone OR customer_email = NEW.email) 
          AND (UPPER(payment_method) IN ('PAYPAL', 'CARD', 'BANK_TRANSFER', 'STRIPE', 'PREPAID'))
    ) INTO has_prepaid;

    IF has_cod THEN
        INSERT INTO public.customer_segments (customer_id, segment) VALUES (NEW.id, 'COD Customer');
    END IF;

    IF has_prepaid THEN
        INSERT INTO public.customer_segments (customer_id, segment) VALUES (NEW.id, 'Prepaid Customer');
    END IF;

    -- 6. City-Based Segment
    IF NEW.city IS NOT NULL AND TRIM(NEW.city) <> '' THEN
        INSERT INTO public.customer_segments (customer_id, segment) VALUES (NEW.id, NEW.city || ' Client');
    END IF;

    -- 7. Abandoned Cart Customer
    IF NEW.total_orders = 0 AND EXISTS (
        SELECT 1 FROM public.abandoned_carts 
        WHERE customer_email = NEW.email OR customer_phone = NEW.phone
    ) THEN
        INSERT INTO public.customer_segments (customer_id, segment) VALUES (NEW.id, 'Abandoned Cart Customer');
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger creation
DROP TRIGGER IF EXISTS trigger_sync_customer_segments ON public.customers;
CREATE TRIGGER trigger_sync_customer_segments
AFTER INSERT OR UPDATE ON public.customers
FOR EACH ROW
EXECUTE FUNCTION public.sync_customer_segments();

-- Trigger synchronization for existing customers
DO $$
DECLARE
    r RECORD;
BEGIN
    FOR r IN SELECT * FROM public.customers LOOP
        UPDATE public.customers SET id = id WHERE id = r.id;
    END LOOP;
END;
$$;
