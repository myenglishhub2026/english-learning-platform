import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = "https://ppfgvpgwqvrachjlbclj.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_amOGK1twrnfkAul7tQYNTg_1ey5AX8p";

const supabaseClient = createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);
window.supabaseClient = supabaseClient;