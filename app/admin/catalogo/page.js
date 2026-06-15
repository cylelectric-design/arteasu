"use client";

import { useEffect, useState } from "react";
import AdminShell from "@/components/admin/AdminShell";
import ImageUploader from "@/components/admin/ImageUploader";
import { createClient } from "@/lib/supabase/client";

function blank() {
  return { title: "", description: "", image: "", price: "", published: true };
}

export default function AdminCatalogo() {
  const supabase = createClient();
  const [rows, setRows] = useState([]);
  const [draft, setDraft] = useState(blank());
  const [msg, setMsg] = useState("");

  async function load() {
    const { data } = await supabase.from("catalog").select("*").order("created_at", { ascending: false });
    setRows(data || []);
  }
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function save() {
    if (!draft.title.trim()) { setMsg("Pon un título."); return; }
    const { error } = await supabase.from("catalog").insert({
      title: draft.title,
      description: draft.description,
      image: draft.image || null,
      price: Number(draft.price) || 0,
      published: draft.published,
    });
    if (error) { setMsg(error.message); return; }
    setDraft(blank()); setMsg("Guardado."); load();
  }
  async function remove(id) {
    if (!confirm("¿Borrar este artículo?")) return;
    await supabase.from("catalog").delete().eq("id", id);
    load();
  }

  const eur = (n) => Number(n || 0).toLocaleString("es-ES", { style: "currency", currency: "EUR" });

  return (
    <AdminShell title="Catálogo">
      <div className="border border-line p-6 space-y-4">
        <div className="eyebrow">Nuevo artículo / servicio</div>
        <input
          value={draft.title}
          onChange={(e) => setDraft({ ...draft, title: e.target.value })}
          placeholder="Título"
          className="w-full border border-line bg-transparent p-3 text-sm focus:border-pigment outline-none"
        />
        <textarea
          rows={3}
          value={draft.description}
          onChange={(e) => setDraft({ ...draft, description: e.target.value })}
          placeholder="Descripción"
          className="w-full border border-line bg-transparent p-3 text-sm focus:border-pigment outline-none"
        />
        <div className="flex flex-wrap items-center gap-4">
          <input
            type="number" min="0" step="0.01"
            value={draft.price}
            onChange={(e) => setDraft({ ...draft, price: e.target.value })}
            placeholder="Precio €"
            className="w-40 border border-line bg-transparent p-3 text-sm focus:border-pigment outline-none"
          />
          <ImageUploader label="Imagen" onUploaded={(url) => setDraft({ ...draft, image: url })} />
          {draft.image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={draft.image} alt="" className="h-12 w-12 object-cover border border-line" />
          )}
        </div>
        <div className="flex items-center gap-4">
          <button onClick={save} className="bg-ink text-paper px-6 py-3 text-sm font-mono uppercase tracking-wider hover:bg-pigment transition-colors">
            Guardar
          </button>
          {msg && <span className="text-sm font-mono text-pigment">{msg}</span>}
        </div>
      </div>

      <div className="mt-8 space-y-3">
        {rows.map((r) => (
          <div key={r.id} className="border border-line p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              {r.image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={r.image} alt="" className="h-12 w-12 object-cover border border-line" />
              )}
              <div>
                <div className="font-display text-lg">{r.title}</div>
                <div className="text-xs font-mono text-pigment">{eur(r.price)}</div>
              </div>
            </div>
            <button onClick={() => remove(r.id)} className="text-xs font-mono uppercase tracking-wider text-stone hover:text-pigment">
              Borrar
            </button>
          </div>
        ))}
        {rows.length === 0 && <p className="text-sm text-stone">Catálogo vacío.</p>}
      </div>
    </AdminShell>
  );
}
