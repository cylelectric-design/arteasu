"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const NAV = [
  { href: "/admin", label: "Resumen" },
  { href: "/admin/proyectos", label: "Proyectos" },
  { href: "/admin/catalogo", label: "Catálogo" },
  { href: "/admin/presupuestos", label: "Presupuestos" },
  { href: "/admin/clientes", label: "Clientes" },
];

export default function AdminShell({ children, title }) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();

  async function logout() {
    await supabase.auth.signOut();
    router.replace("/admin/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen grid md:grid-cols-[220px_1fr]">
      <aside className="border-r border-line p-6 flex flex-col">
        <Link href="/" className="font-display text-xl">
          Arteasu<span className="text-pigment">.</span>
        </Link>
        <p className="eyebrow mt-1">Administración</p>
        <nav className="mt-8 space-y-1 grow">
          {NAV.map((n) => {
            const active = pathname === n.href;
            return (
              <Link
                key={n.href}
                href={n.href}
                className={`block px-3 py-2 text-sm transition-colors ${
                  active ? "bg-ink text-paper" : "text-ink/80 hover:text-pigment"
                }`}
              >
                {n.label}
              </Link>
            );
          })}
        </nav>
        <button
          onClick={logout}
          className="mt-6 text-left text-xs font-mono uppercase tracking-wider text-stone hover:text-pigment"
        >
          Cerrar sesión →
        </button>
      </aside>

      <main className="p-6 md:p-10 max-w-4xl">
        {title && <h1 className="font-display text-4xl mb-8">{title}</h1>}
        {children}
      </main>
    </div>
  );
}
