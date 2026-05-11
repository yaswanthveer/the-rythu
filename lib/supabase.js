import { createClient } from '@supabase/supabase-js';

// We check if the environment variables are available. If not, we provide dummy values 
// just to prevent crashing during build/dev if they aren't set yet.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
