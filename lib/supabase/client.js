"use client";

import { createBrowserClient } from "@supabase/ssr";

// Cliente para componentes que corren en el navegador (Client Components).
// Usa la clave pública (anon). Nunca expongas aquí la service role.
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}
