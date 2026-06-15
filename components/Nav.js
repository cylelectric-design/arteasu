import Link from "next/link";

const links = [
  { href: "/proyectos", label: "Proyectos" },
  { href: "/catalogo", label: "Catálogo" },
  { href: "/presupuesto", label: "Presupuesto" },
  { href: "/cliente", label: "Área cliente" },
];

export default function Nav() {
  return (
    <header className="border-b border-line bg-paper/80 backdrop-blur sticky top-0 z-40">
      <div className="mx-auto max-w-content px-6 h-16 flex items-center justify-between">
        <Link href="/" className="font-display text-2xl font-600 tracking-tight">
          Arteasu
          <span className="text-pigment">.</span>
        </Link>
        <nav className="hidden md:flex items-center gap-8">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="text-sm text-ink/80 hover:text-pigment transition-colors"
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <Link
          href="/presupuesto"
          className="md:hidden text-sm font-mono uppercase tracking-wider text-pigment"
        >
          Presupuesto
        </Link>
      </div>
    </header>
  );
}
