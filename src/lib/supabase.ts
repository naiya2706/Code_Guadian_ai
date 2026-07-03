import { createClient } from '@supabase/supabase-js';

const supabaseUrl = (import.meta as any).env.VITE_SUPABASE_URL || 
  (import.meta as any).env.NEXT_PUBLIC_SUPABASE_URL || 
  'https://nhpyupphiwyypljcnirl.supabase.co';

const supabaseAnonKey = (import.meta as any).env.VITE_SUPABASE_ANON_KEY || 
  (import.meta as any).env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || 
  'sb_publishable_N3Nh1Qvp76blbDwSvpV8nA_Hi82Fl8C';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

// Log status on load for transparent debugging
if (isSupabaseConfigured) {
  console.log('[Supabase Service]: Real-time cloud database is configured and ready.');
} else {
  console.log('[Supabase Service]: Missing credentials. Falling back to local secure sandbox session engines.');
}

// Instantiate carefully to prevent crash when blank
export const supabase = isSupabaseConfigured 
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      }
    })
  : null;
