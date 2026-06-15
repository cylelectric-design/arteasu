"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

function emptyItem() {
  return { title: "", price: "", qty: 1 };
}

export default function QuoteForm() {
  const params = useSearchParams();
  const [form, setForm] = useState({ client: "", email: "", phone: "", message: "" });
  const [items, setItems] = useState([emptyItem()]);
  const [status, setStatus] = useState("idle"); // idle | sending | done | error
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  // Prerrellena la primera línea si llegan desde el catálogo (?item=...)
  useEffect(() => {
    const item = params.get("item");
    if (item) {
      setItems([{ title: item, price: "", qty: 1 }]);
    }
  }, [params]);

  const total = items.reduce(
    (sum, it) => sum + (Number(it.price) || 0) * (Number(it.qty) || 0),
    0
  );

  function updateItem(i, key, value) {
    setItems((prev) => prev.map((it, idx) => (idx === i ? { ...it, [key]: value } : it)));
  }
  function addItem() {
    setItems((prev) => [...prev, emptyItem()]);
  }
  function removeItem(i) {
    setItems((prev) => (prev.length > 1 ? prev.filter((_, idx) => idx !== i) : prev));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (!form.client.trim()) {
      setError("Indica tu nombre.");
      return;
    }
    setStatus("sending");
    try {
      const res = await fetch("/api/quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          items: items.filter((it) => it.title.trim()),
          total,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "No se pudo enviar.");
      setResult(data.quote);
      setStatus("done");
    } catch (err) {
      setError(err.message);
      setStatus("error");
    }
  }

  if (status === "done" && result) {
    return (
      <div className="border border-line p-8">
        <p className="eyebrow text-pigment">Presupuesto recibido</p>
        <h2 className="mt-3 font-display text-3xl">¡Gracias, {result.client}!</h2>
        <p className="mt-3 text-stone max-w-prose">
          Hemos registrado tu solicitud (ref.{" "}
          <span className="font-mono text-ink">{result.id.slice(0, 8)}</span>). Puedes
          descargar el PDF ahora y, si quieres reservar, abonar la señal.
        </p>
        <div className="mt-6 flex flex-wrap gap-4">
          <a
            href={`/api/quote-pdf?id=${result.id}`}
            className="bg-ink text-paper px-6 py-3 text-sm font-mono uppercase tracking-wider hover:bg-pigment transition-colors"
          >
            Descargar PDF
          </a>
          {total > 0 && (
            <button
              onClick={() => payNow(result.id)}
              className="border border-ink px-6 py-3 text-sm font-mono uppercase tracking-wider hover:border-pigment hover:text-pigment transition-colors"
            >
              Pagar señal (Stripe)
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-8 md:grid-cols-5">
      {/* Datos de contacto */}
      <div className="md:col-span-2 space-y-4">
        <Field label="Nombre*" value={form.client} onChange={(v) => setForm({ ...form, client: v })} />
        <Field label="Email" type="email" value={form.email} onChange={(v) => setForm({ ...form, email: v })} />
        <Field label="Teléfono" value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} />
        <label className="block">
          <span className="eyebrow">Cuéntanos tu proyecto</span>
          <textarea
            rows={5}
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            className="mt-2 w-full border border-line bg-transparent p-3 text-sm focus:border-pigment outline-none"
            placeholder="Estancia, medidas aproximadas, idea, plazos…"
          />
        </label>
      </div>

      {/* Líneas del presupuesto */}
      <div className="md:col-span-3 space-y-4">
        <div className="eyebrow">Trabajos solicitados</div>
        <div className="space-y-3">
          {items.map((it, i) => (
            <div key={i} className="grid grid-cols-12 gap-2 items-center">
              <input
                value={it.title}
                onChange={(e) => updateItem(i, "title", e.target.value)}
                placeholder="Concepto"
                className="col-span-6 border border-line bg-transparent p-2 text-sm focus:border-pigment outline-none"
              />
              <input
                type="number"
                min="0"
                step="0.01"
                value={it.price}
                onChange={(e) => updateItem(i, "price", e.target.value)}
                placeholder="€ / ud."
                className="col-span-3 border border-line bg-transparent p-2 text-sm focus:border-pigment outline-none"
              />
              <input
                type="number"
                min="1"
                value={it.qty}
                onChange={(e) => updateItem(i, "qty", e.target.value)}
                className="col-span-2 border border-line bg-transparent p-2 text-sm focus:border-pigment outline-none"
              />
              <button
                type="button"
                onClick={() => removeItem(i)}
                aria-label="Quitar línea"
                className="col-span-1 text-stone hover:text-pigment"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={addItem}
          className="text-xs font-mono uppercase tracking-wider text-pigment hover:underline"
        >
          + Añadir línea
        </button>

        <div className="border-t border-line pt-4 flex items-center justify-between">
          <span className="eyebrow">Total estimado</span>
          <span className="font-display text-2xl">
            {total.toLocaleString("es-ES", { style: "currency", currency: "EUR" })}
          </span>
        </div>

        {error && <p className="text-sm text-pigment font-mono">{error}</p>}

        <button
          type="submit"
          disabled={status === "sending"}
          className="w-full bg-ink text-paper py-3 text-sm font-mono uppercase tracking-wider hover:bg-pigment transition-colors disabled:opacity-50"
        >
          {status === "sending" ? "Enviando…" : "Solicitar presupuesto"}
        </button>
      </div>
    </form>
  );
}

function Field({ label, value, onChange, type = "text" }) {
  return (
    <label className="block">
      <span className="eyebrow">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-2 w-full border border-line bg-transparent p-3 text-sm focus:border-pigment outline-none"
      />
    </label>
  );
}

async function payNow(quoteId) {
  try {
    const res = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ quoteId }),
    });
    const data = await res.json();
    if (data.url) {
      window.location.href = data.url;
    } else {
      alert(data.error || "No se pudo iniciar el pago.");
    }
  } catch {
    alert("Error de conexión con el pago.");
  }
}
