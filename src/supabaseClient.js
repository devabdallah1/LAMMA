import { createClient } from '@supabase/supabase-js';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL || 'https://htesgeeyrsfxadqruygt.supabase.co').trim();
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable__ZtTWyhgxmoGzZ7FWcrs-g_jDJAP3vA').trim();

export const supabase = createClient(supabaseUrl, supabaseAnonKey);