import { createClient } from "@supabase/supabase-js";

export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://iiztqlmblfnxhdxgfryk.supabase.co";
export const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "sb_publishable_FfgDimD-4ZpsNwRbwUw1Wg_wZtgRXOn";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

