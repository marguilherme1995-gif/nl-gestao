import "server-only";

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getSupabaseConfig } from "./env";

// Cliente por requisição para leitura em Server Components. O Proxy persiste renovações.
export async function createClient() {
  const { url, publishableKey } = getSupabaseConfig();
  const store = await cookies();

  return createServerClient(url, publishableKey, {
    cookies: {
      getAll: () => store.getAll(),
    },
  });
}
