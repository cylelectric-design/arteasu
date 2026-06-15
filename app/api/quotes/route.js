import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

export async function POST(request) {
  try {
    const body = await request.json();
    const client = (body.client || "").trim();
    if (!client) {
      return NextResponse.json({ error: "Falta el nombre." }, { status: 400 });
    }

    const items = Array.isArray(body.items) ? body.items : [];
    const total =
      Number(body.total) ||
      items.reduce((s, it) => s + (Number(it.price) || 0) * (Number(it.qty) || 0), 0);

    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("quotes")
      .insert({
        client,
        email: body.email || null,
        phone: body.phone || null,
        message: body.message || null,
        items,
        total,
        status: "pending",
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ quote: data });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
