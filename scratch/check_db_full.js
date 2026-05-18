const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://iiztqlmblfnxhdxgfryk.supabase.co';
const supabaseKey = 'sb_publishable_FfgDimD-4ZpsNwRbwUw1Wg_wZtgRXOn';
const supabase = createClient(supabaseUrl, supabaseKey);

async function check() {
  console.log('--- Fetching ALL Products ---');
  const { data: products, error: pError } = await supabase.from('products').select('*');
  if (pError) {
    console.error('Product error:', pError);
  } else {
    console.log(`Found ${products.length} products:`);
    console.log(JSON.stringify(products, null, 2));
  }

  console.log('--- Fetching ALL Bundles ---');
  const { data: bundles, error: bError } = await supabase.from('bundles').select('*');
  if (bError) {
    console.error('Bundle error:', bError);
  } else {
    console.log(`Found ${bundles.length} bundles:`);
    console.log(JSON.stringify(bundles, null, 2));
  }
}

check();
