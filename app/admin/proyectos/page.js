"use client";

import { useEffect, useState } from "react";
import AdminShell from "@/components/admin/AdminShell";
import ImageUploader from "@/components/admin/ImageUploader";
import { createClient } from "@/lib/supabase/client";

const PHASES = [
  { key: "before_images", label: "Antes" },
  { key: "during_images", label: "Durante" },
  { key: "after_images", label: "Después" },
];

function blank() {
  return { title: "", description: "", before_images: [], during_images: [], after_images: [], published: true };
}

export default function AdminProyectos() {
  const supabase = createClient();
  const [rows, setRows] = useState([]);
  const [draft, setDraft] = useState(blank());
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  async function load() {
    const { data } = await supabase.from("projects").select("*").order("created_at", { ascending: false });
    setRows(data || []);
  }
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  function addImages(phaseKey, urls) {
    setDraft((d) => ({ ...d, [phaseKey]: [...d[phaseKey], ...(Array.isArray(urls) ? urls : [urls])] }));
  }
  function removeImage(phaseKey, idx) {
    setDraft((d) => ({ ...d, [phaseKey]: d[phaseKey].filter((_, i) => i !== idx) }));
  }

  async function save() {
    if (!draft.title.trim()) { setMsg("Pon un título."); return; }
    setSaving(true); setMsg("");
    const { error } = await supabase.from("projects").insert(draft);
    setSaving(false);
    if (error) { setMsg(error.message); return; }
    setDraft(blank());
    setMsg("Proyecto guardado.");
    load();
  }

  async function togglePublish(row) {
    await supabase.from("projects").update({ published: !row.published }).eq("id", row.id);
    load();
  }
  async function remove(id) {
    if (!confirm("¿Borrar este proyecto?")) return;
    await supabase.from("projects").delete().eq("id", id);
    load();
  }

  return (
    <AdminShell title="Proyectos">
      {/* Alta */}
      <div className="border border-line p-6 space-y-4">
        <div className="eyebrow">Nuevo proyecto</div>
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
        <div className="grid gap-4 sm:grid-cols-3">
          {PHASES.map((p) => (
            <div key={p.key} className="border border-line p-3">
              <div className="eyebrow mb-2">{p.label}</div>
              <div className="flex flex-wrap gap-2 mb-2">
                {draft[p.key].map((url, i) => (
                  <div key={i} className="relative">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={url} alt="" className="h-14 w-14 object-cover border border-line" />
                    <button
                      onClick={() => removeImage(p.key, i)}
                      className="absolute -top-2 -right-2 bg-ink text-paper rounded-full w-5 h-5 text-xs"
                    >×</button>
                  </div>
                ))}
              </div>
              <ImageUploader multiple label="+ Imágenes" onUploaded={(urls) => addImages(p.key, urls)} />
            </div>
          ))}
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={save}
            disabled={saving}
            className="bg-ink text-paper px-6 py-3 text-sm font-mono uppercase tracking-wider hover:bg-pigment transition-colors disabled:opacity-50"
          >
            {saving ? "Guardando…" : "Guardar proyecto"}
          </button>
          {msg && <span className="text-sm font-mono text-pigment">{msg}</span>}
        </div>
      </div>

      {/* Listado */}
      <div className="mt-8 space-y-3">
        {rows.map((r) => (
          <div key={r.id} className="border border-line p-4 flex items-center justify-between">
            <div>
              <div className="font-display text-lg">{r.title}</div>
              <div className="text-xs font-mono text-stone">
                {(r.before_images?.length || 0) + (r.during_images?.length || 0) + (r.after_images?.length || 0)} imágenes ·{" "}
                {r.published ? "publicado" : "oculto"}
              </div>
            </div>
            <div className="flex gap-2 text-xs font-mono uppercase tracking-wider">
              <button onClick={() => togglePublish(r)} className="hover:text-pigment">
                {r.published ? "Ocultar" : "Publicar"}
              </button>
              <button onClick={() => remove(r.id)} className="text-stone hover:text-pigment">Borrar</button>
            </div>
          </div>
        ))}
        {rows.length === 0 && <p className="text-sm text-stone">Aún no hay proyectos.</p>}
      </div>
    </AdminShell>
  );
}
