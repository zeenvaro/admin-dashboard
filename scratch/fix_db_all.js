const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://iiztqlmblfnxhdxgfryk.supabase.co';
const supabaseKey = 'sb_publishable_FfgDimD-4ZpsNwRbwUw1Wg_wZtgRXOn';
const supabase = createClient(supabaseUrl, supabaseKey);

async function fixDB() {
  console.log('--- FIXING PRODUCTS & BUNDLES ENCODING IN SUPABASE ---');

  // Fix Products
  const productsToUpdate = [
    { id: 'calma', name_en: 'CALMA Ritual', name_ar: 'طقوس كالما', name_fr: 'Rituel CALMA' },
    { id: 'immuno', name_en: 'IMMUNO Ritual', name_ar: 'طقوس إيمونو', name_fr: 'Rituel IMMUNO' },
    { id: 'metabo', name_en: 'METABO Ritual', name_ar: 'طقوس ميتابو', name_fr: 'Rituel METABO' }
  ];

  for (const p of productsToUpdate) {
    const { error } = await supabase.from('products').update({
      name_en: p.name_en,
      name_ar: p.name_ar,
      name_fr: p.name_fr
    }).eq('id', p.id);
    if (error) console.error(`Error updating product ${p.id}:`, error);
    else console.log(`Successfully updated product: ${p.id}`);
  }

  // Fix Bundles
  const bundlesToUpdate = [
    { 
      id: 'starter', 
      name_en: 'Starter Pack', 
      name_ar: 'باقة المبتدئين', 
      name_fr: 'Pack Débutant', 
      description_en: 'Choose any 2 ritual blends. Perfect for starting your daily wellness journey.',
      description_fr: 'Choisissez 2 rituels au choix. Parfait pour commencer votre voyage bien-être.',
      description_ar: 'اختر أي مزيجين من الطقوس. مثالي لبدء رحلتك اليومية نحو العافية.',
      benefits_en: ['Entry-level consistency', 'Morning + Evening balance', 'Natural foundation'],
      benefits_fr: ['Cohérence de base', 'Équilibre Matin + Soir', 'Fondation naturelle'],
      benefits_ar: ['تناسق للمبتدئين', 'توازن الصباح + المساء', 'أساس طبيعي'],
      why_bundle_en: 'Designed for those starting their ritual journey. This pack covers your two most critical moments: the morning armor and the evening sanctuary.',
      why_bundle_fr: 'Conçu pour ceux qui commencent leur voyage rituel. Ce pack couvre vos deux moments les plus critiques : l\'armure du matin et le sanctuaire du soir.',
      why_bundle_ar: 'مصمم لأولئك الذين يبدأون رحلة طقوسهم. تغطي هذه الباقة أهم لحظتين في يومك: درع الصباح وملاذ المساء.',
    },
    { 
      id: 'routine', 
      name_en: 'Routine Pack', 
      name_ar: 'باقة الروتين', 
      name_fr: 'Pack Routine', 
      description_en: 'Choose any 3 ritual blends. Our most loved combination for complete coverage.',
      description_fr: 'Choisissez 3 rituels au choix. Notre combinaison la plus appréciée pour une couverture complète.',
      description_ar: 'اختر أي 3 أمزجة طقوس. مجموعتنا الأكثر مبيعاً لتغطية يومية شاملة.',
      benefits_en: ['Complete daily architecture', 'Optimized energy & rest', 'Unbeatable consistency'],
      benefits_fr: ['Architecture quotidienne complète', 'Énergie et repos optimisés', 'Cohérence imbattable'],
      benefits_ar: ['هندسة يومية كاملة', 'طاقة وراحة مثالية', 'تناسق لا مثيل له'],
      why_bundle_en: 'The routine pack is our signature experience. It synchronizes your metabolic energy, your immune resilience, and your sleep architecture into one seamless lifestyle.',
      why_bundle_fr: 'Le pack routine est notre expérience signature. Il synchronise votre énergie métabolique, votre résilience immunitaire et l\'architecture de votre sommeil en un mode de vie fluide.',
      why_bundle_ar: 'باقة الروتين هي تجربتنا المميزة. فهي توحد طاقتك الأيضية، ومرونتك المناعية، وهندسة نومك في نمط حياة واحد سلس.',
    }
  ];

  for (const b of bundlesToUpdate) {
    const { error } = await supabase.from('bundles').update({
      name_en: b.name_en,
      name_ar: b.name_ar,
      name_fr: b.name_fr,
      description_en: b.description_en,
      description_fr: b.description_fr,
      description_ar: b.description_ar,
      benefits_en: b.benefits_en,
      benefits_fr: b.benefits_fr,
      benefits_ar: b.benefits_ar,
      why_bundle_en: b.why_bundle_en,
      why_bundle_fr: b.why_bundle_fr,
      why_bundle_ar: b.why_bundle_ar
    }).eq('id', b.id);
    if (error) console.error(`Error updating bundle ${b.id}:`, error);
    else console.log(`Successfully updated bundle: ${b.id}`);
  }

  console.log('--- DONE ---');
}

fixDB();
