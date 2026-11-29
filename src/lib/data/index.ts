import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/database.types";
import type { DataProvider } from "./provider";
import { createSupabaseProvider } from "./supabase/supabase-provider";

const FALLBACK_SUPABASE_URL = "https://szxfrbrppkofeoojzewq.supabase.co";
const FALLBACK_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_j-dn9fd240khu7AC5LeASw_JRc8GzsN";

/**
 * Connects the application to the HTWMWA Supabase PostgreSQL backend.
 * Reads VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY (or VITE_SUPABASE_PUBLISHABLE_KEY)
 * from environment variables, with public project defaults so preview/edge builds work seamlessly.
 * All data access is protected server-side by Supabase Row Level Security (RLS).
 */
function initClient() {
  const env = import.meta.env;
  const url = (env["VITE_SUPABASE_URL"] as string | undefined)?.trim() || FALLBACK_SUPABASE_URL;
  const key =
    (
      (env["VITE_SUPABASE_ANON_KEY"] ?? env["VITE_SUPABASE_PUBLISHABLE_KEY"]) as string | undefined
    )?.trim() || FALLBACK_SUPABASE_PUBLISHABLE_KEY;
  const client = createClient<Database>(url, key, {
    auth: {
      persistSession: typeof window !== "undefined",
      autoRefreshToken: typeof window !== "undefined",
      detectSessionInUrl: typeof window !== "undefined",
    },
  });
  return { client, url, key };
}

const connection = initClient();
export const supabase = connection.client;
export const db: DataProvider = createSupabaseProvider(connection.url, connection.key, supabase);
export * from "./types";
