import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

export async function POST(request) {
  try {
    const { ref, email } = await request.json();
    if (!ref) {
      return NextResponse.json({ error: "Indica la referencia." }, { status: 400 });
    }

    const supabase = createAdminClient();
    // Busca por id completo o por los primeros 8 caracteres de la referencia.
    let query = supabase.from("quotes").select("*");
    if (ref.length >= 30) {
      query = query.eq("id", ref);
    } else {
      query = query.ilike("id", `${ref}%`);
    }
    const { data, error } = await query.limit(1).maybeSingle();

    if (error || !data) {
      return NextResponse.json({ error: "No encontramos ese presupuesto." }, { status: 404 });
    }

    // Verificación ligera: si guardamos email, debe coincidir.
    if (data.email && email && data.email.toLowerCase() !== email.toLowerCase()) {
      return NextResponse.json({ error: "El email no coincide con la referencia." }, { status: 403 });
    }

    return NextResponse.json({ quote: data });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
