export function getSupabaseConfig() {
  // Referências diretas permitem que o Next.js inclua apenas os valores públicos no cliente.
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (
    !url ||
    !/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(url) ||
    new URL(url).hostname === "seu-projeto.supabase.co"
  ) {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL ausente ou inválida.");
  }

  if (
    !publishableKey ||
    !/^sb_publishable_[A-Za-z0-9_-]+$/.test(publishableKey) ||
    publishableKey === "sb_publishable_SUBSTITUA_PELA_CHAVE_PUBLICAVEL"
  ) {
    throw new Error("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ausente ou inválida.");
  }

  return { url, publishableKey };
}
