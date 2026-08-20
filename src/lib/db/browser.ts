import { createBrowserClient } from "@supabase/ssr";
import { getSupabasePublicEnv } from "@/lib/db/public-env";
import type { Database } from "@/lib/db/database.types";

export function createBrowserSupabaseClient() {
  const { url, publishableKey } = getSupabasePublicEnv();

  return createBrowserClient<Database>(url, publishableKey);
}
