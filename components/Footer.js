import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-line mt-24">
      <div className="mx-auto max-w-content px-6 py-12 grid gap-8 md:grid-cols-3">
        <div>
          <div className="font-display text-xl">Arteasu<span className="text-pigment">.</span></div>
          <p className="mt-2 text-sm text-stone max-w-xs">
            Estudio de arte y acabados a medida. Murales, restauración y trabajo artesanal.
          </p>
        </div>
        <div className="text-sm">
          <div className="eyebrow mb-3">Navegación</div>
          <ul className="space-y-2 text-ink/80">
            <li><Link href="/proyectos" className="hover:text-pigment">Proyectos</Link></li>
            <li><Link href="/catalogo" className="hover:text-pigment">Catálogo</Link></li>
            <li><Link href="/presupuesto" className="hover:text-pigment">Pedir presupuesto</Link></li>
            <li><Link href="/cliente" className="hover:text-pigment">Área cliente</Link></li>
          </ul>
        </div>
        <div className="text-sm">
          <div className="eyebrow mb-3">Estudio</div>
          <ul className="space-y-2 text-stone">
            <li>hola@arteasu.eu</li>
            <li>arteasu.eu</li>
            <li><Link href="/admin" className="hover:text-pigment">Acceso administración</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="mx-auto max-w-content px-6 py-5 flex items-center justify-between text-xs text-stone font-mono">
          <span>© {new Date().getFullYear()} Arteasu</span>
          <span>Hecho con cuidado</span>
        </div>
      </div>
    </footer>
  );
}
