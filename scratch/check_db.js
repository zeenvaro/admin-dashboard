const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://iiztqlmblfnxhdxgfryk.supabase.co';
const supabaseKey = 'sb_publishable_FfgDimD-4ZpsNwRbwUw1Wg_wZtgRXOn';
const supabase = createClient(supabaseUrl, supabaseKey);

async function check() {
  console.log('Fetching admin_profiles...');
  const { data: admins, error: aError } = await supabase.from('admin_profiles').select('*');
  if (aError) console.error('Admin error:', aError);
  else console.log('Admins:', JSON.stringify(admins, null, 2));
}

check();
