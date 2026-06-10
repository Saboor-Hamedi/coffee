import { createClient } from '@supabase/supabase-js';

// These will now pull directly from your .env.local file!
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

console.log("Supabase URL loaded:", supabaseUrl);
console.log("Supabase Key loaded:", supabaseKey.substring(0, 15) + "...");

if (!supabaseUrl || !supabaseKey) {
  console.warn("Supabase URL or Anon Key is missing. Check your .env.local file.");
}

export const supabase = createClient(supabaseUrl, supabaseKey);
