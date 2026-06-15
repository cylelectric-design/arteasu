"use client";

import { useEffect, useState } from "react";
import AdminShell from "@/components/admin/AdminShell";
import { createClient } from "@/lib/supabase/client";

const STATUSES = ["lead", "active", "inactive"];
function blank() {
  return { name: "", email: "", phone: "", status: "lead", notes: "" };
}

export default function AdminClientes() {
  const supabase = createClient();
  const [rows, setRows] = useState([]);
  const [draft, setDraft] = useState(blank());
  const [msg, setMsg] = useState("");

  async function load() {
    const { data } = await supabase.from("clients").select("*").order("created_at", { ascending: false });
    setRows(data || []);
  }
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function save() {
    if (!draft.name.trim()) { setMsg("Pon un nombre."); return; }
    const { error } = await supabase.from("clients").insert(draft);
    if (error) { setMsg(error.message); return; }
    setDraft(blank()); setMsg("Cliente añadido."); load();
  }
  async function setStatus(id, status) {
    await supabase.from("clients").update({ status }).eq("id", id);
    load();
  }
  async function remove(id) {
    if (!confirm("¿Borrar este cliente?")) return;
    await supabase.from("clients").delete().eq("id", id);
    load();
  }

  return (
    <AdminShell title="Clientes">
      <div className="border border-line p-6 grid gap-3 sm:grid-cols-2">
        <input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="Nombre" className="border border-line bg-transparent p-3 text-sm focus:border-pigment outline-none" />
        <input value={draft.email} onChange={(e) => setDraft({ ...draft, email: e.target.value })} placeholder="Email" className="border border-line bg-transparent p-3 text-sm focus:border-pigment outline-none" />
        <input value={draft.phone} onChange={(e) => setDraft({ ...draft, phone: e.target.value })} placeholder="Teléfono" className="border border-line bg-transparent p-3 text-sm focus:border-pigment outline-none" />
        <select value={draft.status} onChange={(e) => setDraft({ ...draft, status: e.target.value })} className="border border-line bg-transparent p-3 text-sm focus:border-pigment outline-none">
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <textarea value={draft.notes} onChange={(e) => setDraft({ ...draft, notes: e.target.value })} placeholder="Notas" className="sm:col-span-2 border border-line bg-transparent p-3 text-sm focus:border-pigment outline-none" rows={2} />
        <div className="sm:col-span-2 flex items-center gap-4">
          <button onClick={save} className="bg-ink text-paper px-6 py-3 text-sm font-mono uppercase tracking-wider hover:bg-pigment transition-colors">Añadir cliente</button>
          {msg && <span className="text-sm font-mono text-pigment">{msg}</span>}
        </div>
      </div>

      <div className="mt-8 space-y-3">
        {rows.map((r) => (
          <div key={r.id} className="border border-line p-4">
            <div className="flex items-start justify-between">
              <div>
                <div className="font-display text-lg">{r.name}</div>
                <div className="text-xs font-mono text-stone">{r.email || "—"} · {r.phone || "—"}</div>
                {r.notes && <p className="mt-1 text-sm text-stone">{r.notes}</p>}
              </div>
              <button onClick={() => remove(r.id)} className="text-xs font-mono uppercase tracking-wider text-stone hover:text-pigment">Borrar</button>
            </div>
            <div className="mt-3 flex gap-2">
              {STATUSES.map((s) => (
                <button key={s} onClick={() => setStatus(r.id, s)} className={`px-3 py-1 text-xs font-mono uppercase tracking-wider border ${r.status === s ? "bg-ink text-paper border-ink" : "border-line hover:border-pigment"}`}>{s}</button>
              ))}
            </div>
          </div>
        ))}
        {rows.length === 0 && <p className="text-sm text-stone">Sin clientes todavía.</p>}
      </div>
    </AdminShell>
  );
}
