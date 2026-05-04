const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

const envFile = fs.readFileSync('.env.local', 'utf8');
const env = {};
envFile.split('\n').forEach(line => {
  const [key, ...values] = line.split('=');
  if (key && values.length > 0) {
    env[key] = values.join('=').trim().replace(/['"]/g, '');
  }
});

const supabase = createClient(env['NEXT_PUBLIC_SUPABASE_URL'], env['SUPABASE_SERVICE_ROLE_KEY'] || env['NEXT_PUBLIC_SUPABASE_ANON_KEY']);

async function updateAdmin() {
  const email = 'shivamkakaal@gmail.com';
  
  // Find user by email
  const { data: users, error: userError } = await supabase.from('users').select('*').eq('email', email).single();
  
  if (userError || !users) {
    console.error('Error fetching user:', userError);
    return;
  }
  
  const userId = users.id;
  
  // Update user_roles table
  const { data, error } = await supabase
    .from('user_roles')
    .update({ role: 'admin' })
    .eq('user_id', userId)
    .select();
    
  if (error) {
     console.error("Failed to update to admin:", error);
  } else {
     console.log("SUCCESS! Role updated to admin:", data);
  }
}

updateAdmin();
