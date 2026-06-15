import { NextResponse } from "next/server";
import Stripe from "stripe";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

export async function POST(request) {
  try {
    if (!process.env.STRIPE_SECRET_KEY) {
      return NextResponse.json(
        { error: "Stripe no está configurado (falta STRIPE_SECRET_KEY)." },
        { status: 500 }
      );
    }

    const { quoteId } = await request.json();
    if (!quoteId) {
      return NextResponse.json({ error: "Falta quoteId." }, { status: 400 });
    }

    const supabase = createAdminClient();
    const { data: quote, error } = await supabase
      .from("quotes")
      .select("*")
      .eq("id", quoteId)
      .single();

    if (error || !quote) {
      return NextResponse.json({ error: "Presupuesto no encontrado." }, { status: 404 });
    }

    const total = Number(quote.total) || 0;
    if (total <= 0) {
      return NextResponse.json({ error: "El total debe ser mayor que 0." }, { status: 400 });
    }

    // Señal del 30% (ajústalo a tu gusto). Stripe trabaja en céntimos.
    const deposit = Math.round(total * 0.3 * 100);
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const site = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: [
        {
          price_data: {
            currency: "eur",
            product_data: {
              name: `Señal · Presupuesto ${String(quoteId).slice(0, 8)} (Arteasu)`,
            },
            unit_amount: deposit,
          },
          quantity: 1,
        },
      ],
      customer_email: quote.email || undefined,
      metadata: { quoteId },
      success_url: `${site}/cliente?pago=ok&ref=${quoteId}`,
      cancel_url: `${site}/presupuesto?pago=cancelado`,
    });

    return NextResponse.json({ url: session.url });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
