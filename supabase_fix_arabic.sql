-- ==========================================================
-- ZEENVARO DEDICATED SQL FIX FOR ARABIC TEXT MOJIBAKE
-- ==========================================================
-- Run this in your Supabase SQL Editor (https://supabase.com)
-- This instantly replaces the garbled/corrupted Arabic text (Mojibake)
-- in your products and bundles tables with the correct clean UTF-8 Arabic text.

-- 1. Update Products Arabic Names
UPDATE public.products SET name_ar = 'طقوس كالما' WHERE id = 'calma';
UPDATE public.products SET name_ar = 'طقوس إيمونو' WHERE id = 'immuno';
UPDATE public.products SET name_ar = 'طقوس ميتابو' WHERE id = 'metabo';

-- 2. Update Bundles Arabic Names, Descriptions, Benefits, and Why Bundle texts
UPDATE public.bundles 
SET 
  name_ar = 'باقة المبتدئين',
  description_ar = 'اختر أي مزيجين من الطقوس. مثالي لبدء رحلتك اليومية نحو العافية.',
  benefits_ar = ARRAY['تناسق للمبتدئين', 'توازن الصباح + المساء', 'أساس طبيعي'],
  why_bundle_ar = 'مصمم لأولئك الذين يبدأون رحلة طقوسهم. تغطي هذه الباقة أهم لحظتين في يومك: درع الصباح وملاذ المساء.'
WHERE id = 'starter';

UPDATE public.bundles 
SET 
  name_ar = 'باقة الروتين',
  description_ar = 'اختر أي 3 أمزجة طقوس. مجموعتنا الأكثر مبيعاً لتغطية يومية شاملة.',
  benefits_ar = ARRAY['هندسة يومية كاملة', 'طاقة وراحة مثالية', 'تناسق لا مثيل له'],
  why_bundle_ar = 'باقة الروتين هي تجربتنا المميزة. فهي توحد طاقتك الأيضية، ومرونتك المناعية، وهندسة نومك في نمط حياة واحد سلس.'
WHERE id = 'routine';
