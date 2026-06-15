"use client";

import { useEffect, useState } from "react";
import AdminShell from "@/components/admin/AdminShell";
import { createClient } from "@/lib/supabase/client";

const STATUSES = ["pending", "sent", "paid", "rejected"];
const eur = (n) => Number(n || 0).toLocaleString("es-ES", { style: "currency", currency: "EUR" });

export default function AdminPresupuestos() {
  const supabase = createClient();
  const [rows, setRows] = useState([]);

  async function load() {
    const { data } = await supabase.from("quotes").select("*").order("created_at", { ascending: false });
    setRows(data || []);
  }
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function setStatus(id, status) {
    await supabase.from("quotes").update({ status }).eq("id", id);
    load();
  }
  async function remove(id) {
    if (!confirm("¿Borrar este presupuesto?")) return;
    await supabase.from("quotes").delete().eq("id", id);
    load();
  }

  return (
    <AdminShell title="Presupuestos">
      <div className="space-y-4">
        {rows.map((r) => (
          <div key={r.id} className="border border-line p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="font-display text-xl">{r.client}</div>
                <div className="text-xs font-mono text-stone">
                  {r.email || "sin email"} · {r.phone || "sin tel."} · ref {r.id.slice(0, 8)}
                </div>
              </div>
              <div className="text-right">
                <div className="font-display text-xl">{eur(r.total)}</div>
                <div className="text-xs font-mono text-stone">
                  {new Date(r.created_at).toLocaleDateString("es-ES")}
                </div>
              </div>
            </div>

            {Array.isArray(r.items) && r.items.length > 0 && (
              <ul className="mt-3 text-sm text-ink/80">
                {r.items.map((it, i) => (
                  <li key={i} className="flex justify-between border-b border-line py-1">
                    <span>{it.title} × {it.qty || 1}</span>
                    <span className="font-mono">{eur((Number(it.price) || 0) * (Number(it.qty) || 1))}</span>
                  </li>
                ))}
              </ul>
            )}
            {r.message && <p className="mt-2 text-sm text-stone">{r.message}</p>}

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="eyebrow mr-2">Estado</span>
              {STATUSES.map((s) => (
                <button
                  key={s}
                  onClick={() => setStatus(r.id, s)}
                  className={`px-3 py-1 text-xs font-mono uppercase tracking-wider border ${
                    r.status === s ? "bg-ink text-paper border-ink" : "border-line hover:border-pigment"
                  }`}
                >
                  {s}
                </button>
              ))}
              <a
                href={`/api/quote-pdf?id=${r.id}`}
                target="_blank"
                rel="noreferrer"
                className="ml-auto text-xs font-mono uppercase tracking-wider hover:text-pigment"
              >
                PDF ↗
              </a>
              <button onClick={() => remove(r.id)} className="text-xs font-mono uppercase tracking-wider text-stone hover:text-pigment">
                Borrar
              </button>
            </div>
          </div>
        ))}
        {rows.length === 0 && <p className="text-sm text-stone">No hay solicitudes todavía.</p>}
      </div>
    </AdminShell>
  );
}
