const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://iiztqlmblfnxhdxgfryk.supabase.co';
const supabaseKey = 'sb_publishable_FfgDimD-4ZpsNwRbwUw1Wg_wZtgRXOn';
const supabase = createClient(supabaseUrl, supabaseKey);

const TABLES = [
  'products',
  'bundles',
  'shipping_zones',
  'shipping_cities',
  'payment_methods',
  'coupons',
  'orders'
];

async function scan() {
  console.log('--- SCANNING SUPABASE DATABASE FOR MOJIBAKE ---');
  for (const table of TABLES) {
    console.log(`Scanning table: ${table}...`);
    try {
      const { data, error } = await supabase.from(table).select('*');
      if (error) {
        console.error(`Error scanning ${table}:`, error.message);
        continue;
      }
      if (!data || data.length === 0) {
        console.log(`Table ${table} is empty.`);
        continue;
      }

      let foundCount = 0;
      data.forEach(row => {
        const rowIssues = [];
        Object.entries(row).forEach(([col, val]) => {
          if (typeof val === 'string') {
            if (val.includes('Ø') || val.includes('Ù') || val.includes('†') || val.includes('â')) {
              rowIssues.push(`[${col}]: "${val}"`);
            }
          } else if (Array.isArray(val)) {
            val.forEach((item, idx) => {
              if (typeof item === 'string' && (item.includes('Ø') || item.includes('Ù') || item.includes('†') || item.includes('â'))) {
                rowIssues.push(`[${col}[${idx}]]: "${item}"`);
              }
            });
          }
        });
        if (rowIssues.length > 0) {
          foundCount++;
          console.log(`  Row ID: ${row.id || row.id_string || 'N/A'}`);
          rowIssues.forEach(issue => console.log(`    ${issue}`));
        }
      });
      if (foundCount === 0) {
        console.log(`Table ${table} has no Mojibake characters.`);
      } else {
        console.log(`Table ${table} had issues in ${foundCount} rows.`);
      }
    } catch (e) {
      console.error(`Exception scanning ${table}:`, e);
    }
  }
}

scan();
