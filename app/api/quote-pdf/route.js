import { NextResponse } from "next/server";
import PDFDocument from "pdfkit";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

const eur = (n) =>
  Number(n || 0).toLocaleString("es-ES", { style: "currency", currency: "EUR" });

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Falta el id." }, { status: 400 });
  }

  const supabase = createAdminClient();
  const { data: quote, error } = await supabase
    .from("quotes")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !quote) {
    return NextResponse.json({ error: "Presupuesto no encontrado." }, { status: 404 });
  }

  const pdfBuffer = await buildPdf(quote);

  return new NextResponse(pdfBuffer, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="presupuesto-${id.slice(0, 8)}.pdf"`,
    },
  });
}

function buildPdf(quote) {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ size: "A4", margin: 56 });
      const chunks = [];
      doc.on("data", (c) => chunks.push(c));
      doc.on("end", () => resolve(Buffer.concat(chunks)));

      const ink = "#16150F";
      const pigment = "#1E3FB0";
      const stone = "#8B8676";

      // Cabecera
      doc.fillColor(ink).fontSize(28).font("Helvetica-Bold").text("Arteasu");
      doc.fillColor(pigment).fontSize(28).text(".", { continued: false });
      doc.moveUp();
      doc
        .fillColor(stone)
        .fontSize(9)
        .font("Helvetica")
        .text("Estudio de arte y acabados · arteasu.eu", { align: "right" });

      doc.moveDown(2);
      doc.fillColor(ink).fontSize(18).font("Helvetica-Bold").text("Presupuesto");
      doc
        .fillColor(stone)
        .fontSize(9)
        .font("Helvetica")
        .text(`Referencia: ${quote.id}`)
        .text(`Fecha: ${new Date(quote.created_at || Date.now()).toLocaleDateString("es-ES")}`);

      // Cliente
      doc.moveDown(1.2);
      doc.fillColor(ink).fontSize(11).font("Helvetica-Bold").text("Cliente");
      doc.fillColor(ink).fontSize(10).font("Helvetica").text(quote.client || "—");
      if (quote.email) doc.fillColor(stone).text(quote.email);
      if (quote.phone) doc.fillColor(stone).text(quote.phone);

      // Tabla de conceptos
      doc.moveDown(1.2);
      const top = doc.y;
      const x = { concept: 56, qty: 360, price: 420, sub: 490 };
      doc.fillColor(ink).fontSize(9).font("Helvetica-Bold");
      doc.text("CONCEPTO", x.concept, top);
      doc.text("UD.", x.qty, top);
      doc.text("PRECIO", x.price, top);
      doc.text("SUBTOTAL", x.sub, top);
      doc.moveTo(56, top + 14).lineTo(539, top + 14).strokeColor("#DAD6CB").stroke();

      let y = top + 22;
      const items = Array.isArray(quote.items) ? quote.items : [];
      doc.font("Helvetica").fontSize(10).fillColor(ink);
      if (items.length === 0) {
        doc.fillColor(stone).text("(A definir tras visita técnica)", x.concept, y);
        y += 18;
      } else {
        items.forEach((it) => {
          const qty = Number(it.qty) || 1;
          const price = Number(it.price) || 0;
          doc.fillColor(ink).text(it.title || "—", x.concept, y, { width: 290 });
          doc.text(String(qty), x.qty, y);
          doc.text(eur(price), x.price, y);
          doc.text(eur(price * qty), x.sub, y);
          y += 20;
        });
      }

      // Total
      doc.moveTo(56, y + 4).lineTo(539, y + 4).strokeColor("#DAD6CB").stroke();
      y += 14;
      doc.font("Helvetica-Bold").fontSize(12).fillColor(ink).text("TOTAL", x.price, y);
      doc.fillColor(pigment).text(eur(quote.total), x.sub, y);

      // Mensaje
      if (quote.message) {
        doc.moveDown(3);
        doc.fillColor(ink).fontSize(10).font("Helvetica-Bold").text("Notas del proyecto");
        doc.fillColor(stone).font("Helvetica").fontSize(10).text(quote.message, { width: 483 });
      }

      // Pie
      doc.fontSize(8).fillColor(stone);
      doc.text(
        "Presupuesto orientativo. Validez 30 días. Sujeto a visita técnica. IVA no incluido salvo indicación.",
        56,
        780,
        { width: 483, align: "center" }
      );

      doc.end();
    } catch (e) {
      reject(e);
    }
  });
}
