const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://iiztqlmblfnxhdxgfryk.supabase.co';
const supabaseAnonKey = 'sb_publishable_FfgDimD-4ZpsNwRbwUw1Wg_wZtgRXOn';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function test() {
  console.log("Checking Supabase tables...");
  try {
    const { data: profiles, error: pError } = await supabase
      .from('admin_profiles')
      .select('*');
    
    if (pError) {
      console.error("Error fetching admin_profiles:", pError);
    } else {
      console.log(`Found ${profiles.length} admin profiles:`);
      profiles.forEach(p => {
        console.log(`- ID: ${p.id}, Email: ${p.email}, Role: ${p.role}, Status: ${p.status}`);
      });
    }

    const { data: logs, error: lError } = await supabase
      .from('admin_activity_logs')
      .select('*')
      .limit(5);
    
    if (lError) {
      console.error("Error fetching admin_activity_logs:", lError);
    } else {
      console.log(`Found ${logs.length} activity logs.`);
    }

  } catch (err) {
    console.error("Unexpected error:", err);
  }
}

test();
