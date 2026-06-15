"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

const BUCKET = process.env.NEXT_PUBLIC_SUPABASE_BUCKET || "projects-images";

// Sube uno o varios archivos al bucket público y devuelve sus URLs.
export default function ImageUploader({ onUploaded, multiple = false, label = "Subir imágenes" }) {
  const supabase = createClient();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleFiles(e) {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setBusy(true);
    setError("");
    const urls = [];
    try {
      for (const file of files) {
        const ext = file.name.split(".").pop();
        const path = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
        const { error: upErr } = await supabase.storage.from(BUCKET).upload(path, file);
        if (upErr) throw upErr;
        const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
        urls.push(data.publicUrl);
      }
      onUploaded(multiple ? urls : urls[0]);
    } catch (err) {
      setError(err.message || "Error al subir.");
    } finally {
      setBusy(false);
      e.target.value = "";
    }
  }

  return (
    <div>
      <label className="inline-flex items-center gap-2 cursor-pointer border border-line px-3 py-2 text-xs font-mono uppercase tracking-wider hover:border-pigment">
        {busy ? "Subiendo…" : label}
        <input
          type="file"
          accept="image/*"
          multiple={multiple}
          onChange={handleFiles}
          disabled={busy}
          className="hidden"
        />
      </label>
      {error && <p className="mt-1 text-xs text-pigment font-mono">{error}</p>}
    </div>
  );
}
