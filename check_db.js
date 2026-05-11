const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://oaeudkixnpryuufbyehm.supabase.co';
const supabaseKey = 'sb_publishable_Z6NlPonJdEa1dIfbfalhSA_kYDISgBz';
const supabase = createClient(supabaseUrl, supabaseKey);

async function checkTables() {
  const { data, error } = await supabase.from('mango_varieties').select('*').limit(1);
  if (error) {
    console.error('Error fetching from mango_varieties:', error.message);
  } else {
    console.log('mango_varieties table exists and is accessible. Rows found:', data.length);
  }
}

checkTables();
