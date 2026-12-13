import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

// Null until the two env vars exist; the public site then runs on src/content.ts alone.
export const supabase = url && key ? createClient(url, key) : null;
