const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://iiztqlmblfnxhdxgfryk.supabase.co';
const supabaseKey = 'sb_publishable_FfgDimD-4ZpsNwRbwUw1Wg_wZtgRXOn';
const supabase = createClient(supabaseUrl, supabaseKey);

async function check() {
  console.log('Fetching products...');
  const { data: products, error: pError } = await supabase.from('products').select('id, name_en, name_ar');
  if (pError) console.error('Product error:', pError);
  else console.log('Products:', JSON.stringify(products, null, 2));

  console.log('Fetching bundles...');
  const { data: bundles, error: bError } = await supabase.from('bundles').select('id, name_en, name_ar, description_ar');
  if (bError) console.error('Bundle error:', bError);
  else console.log('Bundles:', JSON.stringify(bundles, null, 2));
}

check();
