import { createClient } from "@supabase/supabase-js";

// Cliente con SERVICE ROLE. Solo en el servidor (rutas /api).
// Salta RLS, así que NUNCA debe importarse en componentes de cliente.
export function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    {
      auth: { autoRefreshToken: false, persistSession: false },
    }
  );
}
