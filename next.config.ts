import type { NextConfig } from "next";

import { getSupabaseConfig } from "./src/lib/supabase/env";

// Rejeita configurações indevidas antes de gerar os arquivos públicos.
getSupabaseConfig();

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
