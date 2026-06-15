"use client";

import { useState } from "react";

const STATUS_LABEL = {
  pending: { t: "Pendiente de revisión", c: "text-stone" },
  sent: { t: "Presupuesto enviado", c: "text-pigment" },
  paid: { t: "Señal pagada", c: "text-pigment" },
  rejected: { t: "Cerrado", c: "text-stone" },
};

const eur = (n) =>
  Number(n || 0).toLocaleString("es-ES", { style: "currency", currency: "EUR" });

export default function ClientLookup() {
  const [ref, setRef] = useState("");
  const [email, setEmail] = useState("");
  const [quote, setQuote] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function lookup(e) {
    e.preventDefault();
    setError("");
    setQuote(null);
    setLoading(true);
    try {
      const res = await fetch("/api/quote-lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ref: ref.trim(), email: email.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "No encontrado.");
      setQuote(data.quote);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function payNow(quoteId) {
    const res = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ quoteId }),
    });
    const data = await res.json();
    if (data.url) window.location.href = data.url;
    else alert(data.error || "No se pudo iniciar el pago.");
  }

  return (
    <div className="grid gap-10 md:grid-cols-2">
      <form onSubmit={lookup} className="space-y-4">
        <label className="block">
          <span className="eyebrow">Referencia del presupuesto</span>
          <input
            value={ref}
            onChange={(e) => setRef(e.target.value)}
            placeholder="p. ej. a1b2c3d4"
            className="mt-2 w-full border border-line bg-transparent p-3 text-sm focus:border-pigment outline-none"
          />
        </label>
        <label className="block">
          <span className="eyebrow">Email (el que usaste)</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-2 w-full border border-line bg-transparent p-3 text-sm focus:border-pigment outline-none"
          />
        </label>
        <button
          type="submit"
          disabled={loading}
          className="bg-ink text-paper px-6 py-3 text-sm font-mono uppercase tracking-wider hover:bg-pigment transition-colors disabled:opacity-50"
        >
          {loading ? "Buscando…" : "Ver mi presupuesto"}
        </button>
        {error && <p className="text-sm text-pigment font-mono">{error}</p>}
      </form>

      <div>
        {quote ? (
          <div className="border border-line p-6">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs text-stone">
                Ref. {quote.id.slice(0, 8)}
              </span>
              <span className={`font-mono text-xs uppercase tracking-wider ${STATUS_LABEL[quote.status]?.c || "text-stone"}`}>
                {STATUS_LABEL[quote.status]?.t || quote.status}
              </span>
            </div>
            <h3 className="mt-3 font-display text-2xl">{quote.client}</h3>

            <ul className="mt-4 space-y-2 text-sm">
              {(quote.items || []).map((it, i) => (
                <li key={i} className="flex justify-between border-b border-line pb-2">
                  <span>
                    {it.title} <span className="text-stone">× {it.qty || 1}</span>
                  </span>
                  <span className="font-mono">{eur((Number(it.price) || 0) * (Number(it.qty) || 1))}</span>
                </li>
              ))}
            </ul>

            <div className="mt-4 flex items-center justify-between">
              <span className="eyebrow">Total</span>
              <span className="font-display text-xl">{eur(quote.total)}</span>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={`/api/quote-pdf?id=${quote.id}`}
                className="border border-ink px-4 py-2 text-xs font-mono uppercase tracking-wider hover:border-pigment hover:text-pigment transition-colors"
              >
                Descargar PDF
              </a>
              {quote.status !== "paid" && Number(quote.total) > 0 && (
                <button
                  onClick={() => payNow(quote.id)}
                  className="bg-pigment text-paper px-4 py-2 text-xs font-mono uppercase tracking-wider hover:bg-ink transition-colors"
                >
                  Pagar señal
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="border border-dashed border-line p-8 text-sm text-stone">
            Introduce tu referencia para ver el estado de tu proyecto, descargar el
            PDF y, si quieres, abonar la señal.
          </div>
        )}
      </div>
    </div>
  );
}
