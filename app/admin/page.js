"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import AdminShell from "@/components/admin/AdminShell";
import { createClient } from "@/lib/supabase/client";

export default function AdminHome() {
  const supabase = createClient();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    (async () => {
      const counts = {};
      for (const t of ["projects", "catalog", "quotes", "clients"]) {
        const { count } = await supabase.from(t).select("*", { count: "exact", head: true });
        counts[t] = count ?? 0;
      }
      const { count: pending } = await supabase
        .from("quotes")
        .select("*", { count: "exact", head: true })
        .eq("status", "pending");
      counts.pending = pending ?? 0;
      setStats(counts);
    })();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const cards = [
    { label: "Proyectos", value: stats?.projects, href: "/admin/proyectos" },
    { label: "Catálogo", value: stats?.catalog, href: "/admin/catalogo" },
    { label: "Presupuestos", value: stats?.quotes, href: "/admin/presupuestos", note: `${stats?.pending ?? 0} pendientes` },
    { label: "Clientes", value: stats?.clients, href: "/admin/clientes" },
  ];

  return (
    <AdminShell title="Resumen">
      <div className="grid gap-4 sm:grid-cols-2">
        {cards.map((c) => (
          <Link key={c.label} href={c.href} className="border border-line p-6 hover:border-pigment transition-colors">
            <div className="eyebrow">{c.label}</div>
            <div className="font-display text-5xl mt-2">{c.value ?? "—"}</div>
            {c.note && <div className="mt-1 text-xs font-mono text-pigment">{c.note}</div>}
          </Link>
        ))}
      </div>
      <p className="mt-8 text-sm text-stone">
        Gestiona tu estudio desde aquí: publica proyectos con sus fases, actualiza el
        catálogo, revisa solicitudes y lleva tus clientes.
      </p>
    </AdminShell>
  );
}
