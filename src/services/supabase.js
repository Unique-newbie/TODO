import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

let supabase = null;

try {
    if (!supabaseUrl || !supabaseAnonKey) {
        throw new Error('Missing Supabase URL or Anon Key');
    }
    supabase = createClient(supabaseUrl, supabaseAnonKey);
} catch (error) {
    console.error('Supabase Initialization Failed:', error);
    // Alert is redundant if we have global error trap, but good for specific context
    // We export a dummy client or null to fail gracefully later, or let it crash but caught by global trap
}

export { supabase };
